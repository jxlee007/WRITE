#!/usr/bin/env node
/**
 * Compiles Storypedia prose/screenplay units into clean publishable .md and .txt assets under /novels/.
 * Honors Locked Decisions:
 *   1. Clean .md and .txt outputs only (no .epub/.docx/.pdf).
 *   2. Short-films and speculative stories compile as Screenplay-First canonical assets.
 *
 * Usage:
 *   node scripts/compile-books.mjs
 *   node scripts/compile-books.mjs --story sword
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(__dirname, '../content');
const STORIES_DIR = path.join(CONTENT_DIR, 'stories');
const NOVELS_DIR = path.resolve(__dirname, '../../novels');

function parseCliArgs(argv) {
  let storyFilter = '';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--story' && argv[i + 1]) {
      storyFilter = argv[i + 1].toLowerCase();
      i += 1;
    }
  }
  return { storyFilter };
}

function unquote(val) {
  return val.trim().replace(/^["']|["']$/g, '');
}

function parseFrontmatter(raw) {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) return { data: {}, body: normalized };

  const data = {};
  for (const line of match[1].split('\n')) {
    const topMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.+)$/);
    if (topMatch) {
      data[topMatch[1]] = unquote(topMatch[2]);
    }
  }
  return { data, body: normalized.slice(match[0].length).trim() };
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function humanTitle(folderName) {
  return folderName.replace(/[-_]/g, ' ');
}

function readStoryMeta(category, storyName, storyDir, categoryDir) {
  const candidates = [
    path.join(storyDir, 'index.md'),
    path.join(categoryDir, `${storyName}.md`),
  ];
  let title = humanTitle(storyName);
  let premise = '';
  let genre = '';
  let format = '';

  for (const cand of candidates) {
    if (!fs.existsSync(cand)) continue;
    const { data, body } = parseFrontmatter(fs.readFileSync(cand, 'utf-8'));
    const h1 = body.match(/^#\s+(.+)$/m);
    if (h1) title = h1[1].trim();
    else if (data.title) title = data.title;

    const premiseMatch = body.match(/\*\*(?:Working Premise|Logline):\*\*\s*(.+)/i) || body.match(/>\s*\*\*Logline:\*\*\s*(.+)/i);
    if (premiseMatch) premise = premiseMatch[1].trim();

    const genreMatch = body.match(/\*\*Genre:\*\*\s*(.+)/i);
    if (genreMatch) genre = genreMatch[1].trim();

    const formatMatch = body.match(/\*\*Format:\*\*\s*(.+)/i);
    if (formatMatch) format = formatMatch[1].trim();
    break;
  }

  const isScreenplayFirst = category === 'short-films' || category === 'speculative';
  return {
    title,
    premise,
    genre,
    format,
    track: isScreenplayFirst ? 'Screenplay-First' : 'Novel / Novella Manuscript',
  };
}

function stripNoteCallouts(text) {
  const lines = text.split('\n');
  const out = [];
  let inNote = false;
  for (const line of lines) {
    if (/^>\s*\[!(NOTE|WARNING|TIP|IMPORTANT|CAUTION)\]/i.test(line)) {
      inNote = true;
      continue;
    }
    if (inNote) {
      if (line.startsWith('>')) continue;
      inNote = false;
    }
    out.push(line);
  }
  return out.join('\n');
}

function cleanUnitForPublication(raw, filename, isScreenplayFirst) {
  const { data, body } = parseFrontmatter(raw);
  let text = body;

  // Remove trailing Storytelling Framework Audit sections
  text = text.replace(/\n---\s*\n+##\s+📊[\s\S]*$/m, '');
  text = text.replace(/\n##\s+📊[\s\S]*$/m, '');
  text = stripNoteCallouts(text);

  // Extract chapter prose directly when using the Chapter Prose section pattern
  const proseSectionMatch = text.match(/##\s+📜\s+Chapter Prose\s*\n([\s\S]*)$/);
  const headingMatch = text.match(/^#\s+(.+)$/m);
  const unitHeading = headingMatch
    ? headingMatch[1].trim()
    : data.title || humanTitle(filename.replace(/\.md$/i, ''));

  if (proseSectionMatch) {
    text = `## ${unitHeading}\n\n${proseSectionMatch[1].trim()}`;
  } else if (!isScreenplayFirst || /^#\s+(?:Scene|Chapter)\s+/i.test(text)) {
    // Strip internal scaffold metadata block before first horizontal rule in scene drafts
    const lines = text.split('\n');
    const firstRuleIdx = lines.findIndex((l, idx) => idx > 0 && /^---+$/.test(l.trim()));
    if (firstRuleIdx !== -1 && firstRuleIdx <= 15) {
      const headerChunk = lines.slice(0, firstRuleIdx).join('\n');
      if (/\*\*(?:Location|Characters?|Purpose|Format|Structure|POV Character):\*\*/i.test(headerChunk)) {
        const remainder = lines.slice(firstRuleIdx + 1).join('\n').trim();
        text = `## ${unitHeading}\n\n${remainder}`;
      }
    }
  }

  // Collapse excess horizontal dividers left by stripped callouts
  text = text.replace(/\n---\n\s*\n---\n/g, '\n---\n');
  text = text.replace(/\n{3,}/g, '\n\n').trim();

  const words = text ? text.split(/\s+/).length : 0;
  return {
    title: unitHeading,
    status: (data.status || 'draft').toLowerCase(),
    text,
    words,
  };
}

function markdownToPlainText(md) {
  let txt = md.replace(/\r\n/g, '\n');
  // Strip Markdown links while keeping label
  txt = txt.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  // Strip Obsidian wikilinks [[target|label]] or [[target]]
  txt = txt.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2');
  txt = txt.replace(/\[\[([^\]]+)\]\]/g, '$1');

  const lines = txt.split('\n').map(line => {
    const h1 = line.match(/^#\s+(.+)$/);
    if (h1) {
      const label = h1[1].trim().toUpperCase();
      return `${label}\n${'='.repeat(label.length)}`;
    }
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const label = h2[1].trim();
      return `${label}\n${'-'.repeat(label.length)}`;
    }
    const h3 = line.match(/^###+\s+(.+)$/);
    if (h3) {
      return h3[1].trim().toUpperCase();
    }
    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim())) {
      return '----------------------------------------';
    }
    // Strip bold/italic wrappers carefully
    return line
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*\n]+)\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1');
  });

  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

function collectProseUnits(storyDir) {
  const chaptersDir = path.join(storyDir, 'prose', 'chapters');
  const scenesDir = path.join(storyDir, 'prose', 'scenes');

  let sourceDir = null;
  if (fs.existsSync(chaptersDir)) {
    const files = fs.readdirSync(chaptersDir).filter(f => f.endsWith('.md')).sort();
    if (files.length > 0) sourceDir = { dir: chaptersDir, files };
  }
  if (!sourceDir && fs.existsSync(scenesDir)) {
    const files = fs.readdirSync(scenesDir).filter(f => f.endsWith('.md')).sort();
    if (files.length > 0) sourceDir = { dir: scenesDir, files };
  }
  return sourceDir;
}

function main() {
  const { storyFilter } = parseCliArgs(process.argv.slice(2));
  if (!fs.existsSync(NOVELS_DIR)) {
    fs.mkdirSync(NOVELS_DIR, { recursive: true });
  }

  const catalog = [];

  for (const catEntry of fs.readdirSync(STORIES_DIR, { withFileTypes: true })) {
    if (!catEntry.isDirectory()) continue;
    const category = catEntry.name;
    const categoryDir = path.join(STORIES_DIR, category);

    for (const storyEntry of fs.readdirSync(categoryDir, { withFileTypes: true })) {
      if (!storyEntry.isDirectory()) continue;
      const storyName = storyEntry.name;
      if (storyFilter && !storyName.toLowerCase().includes(storyFilter)) continue;

      const storyDir = path.join(categoryDir, storyName);
      const slug = slugify(storyName);
      const meta = readStoryMeta(category, storyName, storyDir, categoryDir);
      const isScreenplayFirst = category === 'short-films' || category === 'speculative';
      const unitBundle = collectProseUnits(storyDir);

      if (!unitBundle) {
        catalog.push({
          title: meta.title,
          slug,
          category,
          track: meta.track,
          units: 0,
          locked: 0,
          words: 0,
          status: 'Outline / Concept Only',
        });
        continue;
      }

      const cleanedUnits = unitBundle.files.map(file => {
        const raw = fs.readFileSync(path.join(unitBundle.dir, file), 'utf-8');
        return cleanUnitForPublication(raw, file, isScreenplayFirst);
      });

      const totalWords = cleanedUnits.reduce((sum, u) => sum + u.words, 0);
      const lockedCount = cleanedUnits.filter(u => u.status === 'locked').length;
      const statusLabel =
        lockedCount === cleanedUnits.length && cleanedUnits.length > 0
          ? 'Locked Manuscript'
          : 'Draft In Progress';

      const headerLines = [
        `# ${meta.title}`,
        '',
        `> **Asset Type:** ${meta.track}`,
        meta.genre ? `> **Genre:** ${meta.genre}` : null,
        meta.premise ? `> **Premise:** ${meta.premise}` : null,
        `> **Compiled Units:** ${cleanedUnits.length} (${lockedCount} locked) · ~${totalWords} words`,
        '',
        '---',
        '',
      ].filter(line => line !== null);

      const compiledMd = `${headerLines.join('\n')}\n${cleanedUnits.map(u => u.text).join('\n\n---\n\n')}\n`;
      const compiledTxt = markdownToPlainText(compiledMd);

      const outDir = path.join(NOVELS_DIR, slug);
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, `${slug}.md`), compiledMd, 'utf-8');
      fs.writeFileSync(path.join(outDir, `${slug}.txt`), compiledTxt, 'utf-8');

      catalog.push({
        title: meta.title,
        slug,
        category,
        track: meta.track,
        units: cleanedUnits.length,
        locked: lockedCount,
        words: totalWords,
        status: statusLabel,
      });
    }
  }

  catalog.sort((a, b) => b.words - a.words || a.title.localeCompare(b.title));

  const indexMdLines = [
    '# Publishable Books & Screenplays — Compiled Index',
    '',
    '> Auto-generated by `node scripts/compile-books.mjs` inside `story-wiki/`.',
    '> Outputs clean `.md` and `.txt` assets only; source canons remain in `story-wiki/content/`.',
    '',
    '| Title | Category | Format Track | Units | Locked | Words | Status | Files |',
    '|---|---|---|---:|---:|---:|---|---|',
    ...catalog.map(c => {
      const filesCell =
        c.units > 0
          ? `[.md](${c.slug}/${c.slug}.md) / [.txt](${c.slug}/${c.slug}.txt)`
          : '—';
      return `| ${c.title} | ${c.category} | ${c.track} | ${c.units} | ${c.locked} | ${c.words} | ${c.status} | ${filesCell} |`;
    }),
    '',
  ];

  const indexMd = indexMdLines.join('\n');
  fs.writeFileSync(path.join(NOVELS_DIR, 'INDEX.md'), indexMd, 'utf-8');
  fs.writeFileSync(path.join(NOVELS_DIR, 'INDEX.txt'), markdownToPlainText(indexMd), 'utf-8');

  const compiledCount = catalog.filter(c => c.units > 0).length;
  console.log(`✅ Compiled ${compiledCount} publishable asset bundles (.md + .txt) into novels/`);
}

main();
