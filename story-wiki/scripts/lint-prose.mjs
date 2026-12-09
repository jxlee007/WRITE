#!/usr/bin/env node
/**
 * Storypedia Prose Linter & Automated PROSE-SYNC Checker
 * Usage:
 *   node scripts/lint-prose.mjs                 # Full workspace audit
 *   node scripts/lint-prose.mjs --story rift    # Filter by story name/slug
 *   node scripts/lint-prose.mjs --strict        # Exit 1 on errors, drift, or missing frontmatter
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(__dirname, '../content');
const STORIES_DIR = path.join(CONTENT_DIR, 'stories');
const NOVELS_DIR = path.resolve(__dirname, '../../novels');

const FILTER_WORD_RE = /\b(saw|felt|thought|noticed|seemed|wondered)\b/gi;
const PLACEHOLDER_RE = /\[OPEN\s+QUESTION|\bTODO\b|\bTBD\b/gi;
const SLOP_PHRASES = [
  'a testament to',
  'little did he know',
  'little did she know',
  'shivers down his spine',
  'shivers down her spine',
  'sent a chill down',
  'hung heavy in the air',
  'deafening silence',
  'tapestry of',
  'symphony of',
];

function parseCliArgs(argv) {
  let storyFilter = '';
  let strict = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--strict') strict = true;
    if (argv[i] === '--story' && argv[i + 1]) {
      storyFilter = argv[i + 1].toLowerCase();
      i += 1;
    }
  }
  return { storyFilter, strict };
}

function unquote(val) {
  return val.trim().replace(/^["']|["']$/g, '');
}

/**
 * Parses simple YAML frontmatter including one-level nested maps (e.g. infra-baseline).
 */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) {
    return { hasFrontmatter: false, data: {}, body: normalized };
  }

  const data = {};
  let currentMapKey = null;
  for (const line of match[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;

    if (/^\s+/.test(line) && currentMapKey) {
      const nestedMatch = line.match(/^\s+([^:]+):\s*(.*)$/);
      if (nestedMatch) {
        data[currentMapKey][unquote(nestedMatch[1])] = unquote(nestedMatch[2]);
      }
      continue;
    }

    const topMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!topMatch) continue;
    const key = topMatch[1];
    const value = topMatch[2].trim();
    if (value === '') {
      data[key] = {};
      currentMapKey = key;
    } else {
      data[key] = unquote(value);
      currentMapKey = null;
    }
  }

  const body = normalized.slice(match[0].length);
  return { hasFrontmatter: true, data, body };
}

function parseVersionTuple(v) {
  if (v === undefined || v === null) return null;
  const match = String(v).trim().match(/^(\d+)(?:\.(\d+))?/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2] ?? 0)];
}

function compareVersions(a, b) {
  const va = parseVersionTuple(a);
  const vb = parseVersionTuple(b);
  if (!va || !vb) return 0;
  if (va[0] !== vb[0]) return va[0] > vb[0] ? 1 : -1;
  if (va[1] !== vb[1]) return va[1] > vb[1] ? 1 : -1;
  return 0;
}

function stripFencesAndNotes(body) {
  let cleaned = body.replace(/```[\s\S]*?```/g, '');
  // Drop Storytelling Framework Audit scorecard tail so its meta descriptions don't trigger filter hits
  cleaned = cleaned.replace(/\n##\s+📊[\s\S]*$/, '');
  // Drop blockquote [!NOTE] callouts
  const lines = cleaned.split('\n');
  const kept = [];
  let inNote = false;
  for (const line of lines) {
    if (/^>\s*\[!NOTE\]/i.test(line)) {
      inNote = true;
      continue;
    }
    if (inNote) {
      if (line.startsWith('>')) continue;
      inNote = false;
    }
    kept.push(line);
  }
  return kept.join('\n');
}

function countH1OutsideCode(body) {
  const withoutCode = body.replace(/```[\s\S]*?```/g, '');
  const matches = withoutCode.match(/^#\s+.+$/gm);
  return matches ? matches.length : 0;
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

function detectCaseCollisions(dir, collisions = []) {
  if (!fs.existsSync(dir)) return collisions;
  const seen = new Map();
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const lower = entry.name.toLowerCase();
    if (seen.has(lower)) {
      collisions.push({ dir, a: seen.get(lower), b: entry.name });
    } else {
      seen.set(lower, entry.name);
    }
    if (entry.isDirectory()) {
      detectCaseCollisions(path.join(dir, entry.name), collisions);
    }
  }
  return collisions;
}

function resolveInfraTarget(storyDir, categoryDir, refKey) {
  const candidates = [
    path.join(storyDir, refKey),
    path.join(categoryDir, refKey),
    path.join(CONTENT_DIR, refKey),
    path.join(storyDir, 'characters', refKey),
    path.join(storyDir, 'ideas', refKey),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function getStoryFolders() {
  const folders = [];
  if (!fs.existsSync(STORIES_DIR)) return folders;
  for (const catEntry of fs.readdirSync(STORIES_DIR, { withFileTypes: true })) {
    if (!catEntry.isDirectory()) continue;
    const catDir = path.join(STORIES_DIR, catEntry.name);
    for (const storyEntry of fs.readdirSync(catDir, { withFileTypes: true })) {
      if (!storyEntry.isDirectory()) continue;
      folders.push({
        category: catEntry.name,
        name: storyEntry.name,
        categoryDir: catDir,
        storyDir: path.join(catDir, storyEntry.name),
      });
    }
  }
  return folders;
}

function auditProseFile(filePath, storyDir, categoryDir, infraCache) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const { hasFrontmatter, data, body } = parseFrontmatter(raw);
  const baseName = path.basename(filePath);
  const isProseUnit =
    filePath.includes(`${path.sep}prose${path.sep}scenes${path.sep}`) ||
    filePath.includes(`${path.sep}prose${path.sep}chapters${path.sep}`);
  const isControlFile = baseName === '_outline.md' || baseName === '_changes.md';

  const errors = [];
  const drift = [];
  const warnings = [];

  if (!hasFrontmatter) {
    errors.push('Missing YAML frontmatter');
  } else {
    if (!data.version) errors.push('Missing frontmatter `version`');
    if (!data['last-modified']) errors.push('Missing frontmatter `last-modified`');
    if (isProseUnit) {
      if (!data.status) errors.push('Missing frontmatter `status`');
      if (!data['infra-baseline'] || typeof data['infra-baseline'] !== 'object') {
        errors.push('Missing frontmatter `infra-baseline`');
      }
    }
  }

  if (!isControlFile) {
    const h1Count = countH1OutsideCode(body);
    if (h1Count !== 1) {
      warnings.push(`Expected 1 H1 heading, found ${h1Count}`);
    }
  }

  // PROSE-SYNC baseline check
  if (hasFrontmatter && data['infra-baseline'] && typeof data['infra-baseline'] === 'object') {
    for (const [refKey, baselineVer] of Object.entries(data['infra-baseline'])) {
      const targetPath = resolveInfraTarget(storyDir, categoryDir, refKey);
      if (!targetPath) {
        drift.push(`${refKey}: target file not found (baseline v${baselineVer})`);
        continue;
      }
      let targetMeta = infraCache.get(targetPath);
      if (!targetMeta) {
        const targetRaw = fs.readFileSync(targetPath, 'utf-8');
        targetMeta = parseFrontmatter(targetRaw).data;
        infraCache.set(targetPath, targetMeta);
      }
      if (!targetMeta.version) {
        drift.push(`${refKey}: target missing \`version\` (scene baseline v${baselineVer})`);
      } else if (compareVersions(targetMeta.version, baselineVer) > 0) {
        drift.push(`${refKey}: scene baseline v${baselineVer} | current v${targetMeta.version} -> review required`);
      }
    }
  }

  let filterHits = 0;
  let placeholderHits = 0;
  let slopHits = 0;
  let words = 0;

  if (isProseUnit) {
    const narrativeBody = stripFencesAndNotes(body);
    words = narrativeBody.trim() ? narrativeBody.trim().split(/\s+/).length : 0;

    const filterMatches = narrativeBody.match(FILTER_WORD_RE);
    filterHits = filterMatches ? filterMatches.length : 0;

    const lowerBody = narrativeBody.toLowerCase();
    for (const phrase of SLOP_PHRASES) {
      if (lowerBody.includes(phrase)) slopHits += 1;
    }

    const placeholderMatches = body.match(PLACEHOLDER_RE);
    placeholderHits = placeholderMatches ? placeholderMatches.length : 0;
  }

  return {
    filePath,
    errors,
    drift,
    warnings,
    filterHits,
    slopHits,
    placeholderHits,
    words,
  };
}

function main() {
  const { storyFilter, strict } = parseCliArgs(process.argv.slice(2));
  const collisions = [
    ...detectCaseCollisions(CONTENT_DIR),
    ...detectCaseCollisions(NOVELS_DIR),
  ];

  const infraCache = new Map();
  const stories = getStoryFolders().filter(s =>
    !storyFilter || s.name.toLowerCase().includes(storyFilter)
  );

  // Audit non-story top-level infra pages and flat story category files when no story filter is set
  const globalInfraIssues = [];
  if (!storyFilter) {
    for (const file of walkFiles(CONTENT_DIR)) {
      if (!file.endsWith('.md') || path.basename(file) === 'log.md') continue;
      if (file.startsWith(STORIES_DIR + path.sep)) {
        const relParts = path.relative(STORIES_DIR, file).split(path.sep);
        // Only check flat category-level files like short-films/8-Bit-Wedding.md; story folders are audited below
        if (relParts.length !== 2) continue;
      }
      const raw = fs.readFileSync(file, 'utf-8');
      const { hasFrontmatter, data, body } = parseFrontmatter(raw);
      const issues = [];
      if (!hasFrontmatter || !data.version || !data['last-modified']) {
        issues.push('missing version/last-modified');
      }
      if (countH1OutsideCode(body) !== 1) {
        issues.push(`H1 count=${countH1OutsideCode(body)}`);
      }
      if (issues.length) {
        globalInfraIssues.push({
          rel: path.relative(CONTENT_DIR, file),
          issues,
        });
      }
    }
  }

  let totalErrors = collisions.length + globalInfraIssues.length;
  let totalDrift = 0;
  const storyReports = [];

  for (const story of stories) {
    const allFiles = walkFiles(story.storyDir).filter(f => f.endsWith('.md'));
    const proseFiles = allFiles.filter(f => f.includes(`${path.sep}prose${path.sep}`));
    const infraFiles = allFiles.filter(f => !f.includes(`${path.sep}prose${path.sep}`));

    const infraIssues = [];
    for (const f of infraFiles) {
      const raw = fs.readFileSync(f, 'utf-8');
      const { hasFrontmatter, data, body } = parseFrontmatter(raw);
      const missing = [];
      if (!hasFrontmatter) missing.push('frontmatter');
      else {
        if (!data.version) missing.push('version');
        if (!data['last-modified']) missing.push('last-modified');
      }
      const h1 = countH1OutsideCode(body);
      if (h1 !== 1) missing.push(`H1=${h1}`);
      if (missing.length) {
        infraIssues.push({ rel: path.relative(story.storyDir, f), missing });
      }
    }

    const proseResults = proseFiles.map(f =>
      auditProseFile(f, story.storyDir, story.categoryDir, infraCache)
    );

    const hasOutline = fs.existsSync(path.join(story.storyDir, 'prose', '_outline.md'));
    const hasChanges = fs.existsSync(path.join(story.storyDir, 'prose', '_changes.md'));
    const unitResults = proseResults.filter(r =>
      r.filePath.includes(`${path.sep}scenes${path.sep}`) ||
      r.filePath.includes(`${path.sep}chapters${path.sep}`)
    );

    const storyErrors =
      infraIssues.length +
      proseResults.reduce((acc, r) => acc + r.errors.length, 0);
    const storyDrift = proseResults.reduce((acc, r) => acc + r.drift.length, 0);
    const filterTotal = unitResults.reduce((acc, r) => acc + r.filterHits, 0);
    const placeholderTotal = unitResults.reduce((acc, r) => acc + r.placeholderHits, 0);
    const wordsTotal = unitResults.reduce((acc, r) => acc + r.words, 0);

    totalErrors += storyErrors;
    totalDrift += storyDrift;

    storyReports.push({
      category: story.category,
      name: story.name,
      hasOutline,
      hasChanges,
      units: unitResults.length,
      wordsTotal,
      infraIssues,
      proseResults,
      storyErrors,
      storyDrift,
      filterTotal,
      placeholderTotal,
    });
  }

  // Output Report
  console.log('=== STORYPEDIA PROSE & PROSE-SYNC AUDIT ===\n');

  if (collisions.length > 0) {
    console.log('CASE COLLISIONS (Hard Rule Violation):');
    for (const c of collisions) {
      console.log(`  [ERROR] ${c.dir}: "${c.a}" vs "${c.b}"`);
    }
    console.log('');
  }

  console.log('Story'.padEnd(34) + 'Cat'.padEnd(14) + 'Out'.padEnd(5) + 'Chg'.padEnd(5) + 'Units'.padEnd(7) + 'Words'.padEnd(8) + 'Err'.padEnd(5) + 'Drift'.padEnd(7) + 'Filt'.padEnd(6) + 'OpenQ');
  console.log('-'.repeat(98));
  for (const r of storyReports) {
    console.log(
      r.name.padEnd(34) +
      r.category.padEnd(14) +
      (r.hasOutline ? 'Y' : '-').padEnd(5) +
      (r.hasChanges ? 'Y' : '-').padEnd(5) +
      String(r.units).padEnd(7) +
      String(r.wordsTotal).padEnd(8) +
      String(r.storyErrors).padEnd(5) +
      String(r.storyDrift).padEnd(7) +
      String(r.filterTotal).padEnd(6) +
      String(r.placeholderTotal)
    );
  }

  console.log('\n--- Detailed Diagnostics ---');
  for (const r of storyReports) {
    const hasDetails =
      r.infraIssues.length > 0 ||
      r.proseResults.some(p => p.errors.length || p.drift.length || p.filterHits || p.placeholderHits || p.slopHits);
    if (!hasDetails) continue;

    console.log(`\n[${r.category}/${r.name}]`);
    for (const inf of r.infraIssues) {
      console.log(`  INFRA ${inf.rel}: ${inf.missing.join(', ')}`);
    }
    for (const p of r.proseResults) {
      const rel = path.relative(STORIES_DIR, p.filePath);
      for (const e of p.errors) console.log(`  ERROR ${rel}: ${e}`);
      for (const d of p.drift) console.log(`  DRIFT ${rel} -> ${d}`);
      if (p.filterHits || p.placeholderHits || p.slopHits) {
        console.log(
          `  CRAFT ${rel}: filterWords=${p.filterHits}, slopPhrases=${p.slopHits}, openPlaceholders=${p.placeholderHits}`
        );
      }
    }
  }

  if (globalInfraIssues.length > 0) {
    console.log('\n[Non-Story Content Pages]');
    for (const g of globalInfraIssues) {
      console.log(`  INFRA ${g.rel}: ${g.issues.join(', ')}`);
    }
  }

  console.log(`\nSummary: ${storyReports.length} stories audited | frontmatter/infra errors=${totalErrors} | PROSE-SYNC drift=${totalDrift}`);

  if (collisions.length > 0 || (strict && (totalErrors > 0 || totalDrift > 0))) {
    process.exit(1);
  }
}

main();
