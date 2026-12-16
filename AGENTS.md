# agents.md — Entry Point for Agent Rules

This file is the entry point. It tells humans and AI agents which rules apply and where to find them.

## Rule Files

| File | Purpose | Read when |
|------|---------|-----------|
| [CRAFT-AGENTS.md](CRAFT-AGENTS.md) | Creative craft: structure, prose style, screenwriting, coaching | Drafting, revising, or giving feedback on story content |
| [PROSE-VERSIONING.md](PROSE-VERSIONING.md) | Versioning, drift tracking, infra and prose workflow | Editing any wiki page, scene, or character file |
| [CLAUDE.md](CLAUDE.md) | Wiki operations: INGEST, QUERY, LINT, page formats | Creating or maintaining wiki pages |

Precedence: `PROSE-VERSIONING.md` governs file structure and versioning. `CRAFT-AGENTS.md` governs writing quality. When they conflict on file handling, follow `PROSE-VERSIONING.md`.

## Hard Rules

- **Don't** edit an infra page without bumping its `version` and logging the change in `prose/_changes.md`.
- **Don't** write prose against an infra page without recording its version in `infra-baseline`.
- **Don't** commit a file that has no `version` or `last-modified` in its frontmatter.
- **Don't** edit files in `raw-sources/`. They are immutable.
- **Don't** create two files whose names differ only by case.

## Project Structure

/
├── agents.md ← this file (entry point)
├── CRAFT-AGENTS.md ← craft framework
├── PROSE-VERSIONING.md ← versioning and drift rules
├── CLAUDE.md ← wiki operations
├── assets/ ← images and reference art
├── raw-sources/ ← immutable raw notes (do not edit)
├── raw-res/ ← research and reference material
├── story-wiki/
│ ├── content/ ← wiki source (markdown)
│ │ ├── stories/ ← per-story folders
│ │ │ └── [category]/[Story]/
│ │ │ ├── index.md
│ │ │ ├── characters/
│ │ │ ├── ideas/
│ │ │ └── prose/
│ │ │ ├── _outline.md
│ │ │ ├── _changes.md
│ │ │ └── scenes/
│ │ ├── themes/ techniques/ world/ analyses/
│ │ ├── index.md ← wiki catalog
│ │ └── log.md ← operations log
│ ├── app/ ← web app (Node, npm)
│ └── scripts/
│ └── build-wiki.mjs ← regenerates wiki-generated.ts
└── .github/workflows/
└── deploy-storypedia.yml ← GitHub Pages deploy


## Build and Setup

Run from the repository root unless noted.

```bash
# Wiki data: regenerate app data from content/
cd story-wiki
node scripts/build-wiki.mjs

# Web app: install and build (from story-wiki/app)
cd story-wiki/app
npm ci
npm run build
```

Deployment runs automatically on push to `main` when `story-wiki/**` changes. The build output goes to `story-wiki/app/dist`, and `404.html` is a copy of `index.html`.

## Style and Grammar Lint

Apply these checks to all prose and wiki pages before commit.

**Prose (scene files):**
- Remove filter words: *saw, felt, thought, noticed, seemed, wondered*. See `CRAFT-AGENTS.md` §2.
- Use Deep POV. Show physical reactions, not labels such as "she was sad."
- Keep dialogue free of on-the-nose exposition.

**Wiki and infra pages:**
- Use `[[WikiLinks]]` or relative Markdown links. Do not use raw path strings.
- Use one H1 per page. The build script uses it as the title.
- Keep frontmatter valid YAML with `version` and `last-modified`.

**Recommended automated checks (not yet confirmed in this repo):**
- `markdownlint` for structure and heading rules.
- `vale` with a prose style rule set for filter words and passive voice.
- A grammar checker such as `LanguageTool` for spelling and grammar.

## Checks That Must Pass Before a Commit

1. `node scripts/build-wiki.mjs` runs without errors.
2. `npm run build` in `story-wiki/app` succeeds.
3. Every changed infra file has a bumped `version` and a new `last-modified` date.
4. Every infra change has an entry in the story's `prose/_changes.md`.
5. PROSE-SYNC has been run for any MAJOR infra bump. Flagged scenes are updated or marked `📋 Review`.
6. Every changed scene has `version`, `status`, and `infra-baseline` in frontmatter.
7. No `raw-sources/` files are modified.
8. No new files differ from an existing file only by case.

## How to Review a Single Change

1. **Identify the file type.** Infra, prose, or wiki page. Apply the matching rules above.
2. **Check versioning.**
   ```bash
   git diff --stat
   git diff -- <file>
   ```
   Confirm the `version` field changed and follows `MAJOR.MINOR` rules.
3. **Check the log.** Open `prose/_changes.md` and confirm an entry exists for the change.
4. **Check drift.** If the change is infra, list scenes whose `infra-baseline` points to the old version. Mark them for review.
5. **Check style.** Run the style checks on changed prose. Confirm no filter words or unlinked paths were added.
6. **Check build.** Run the build commands. A broken link or bad frontmatter usually fails here.
7. **Check meaning.** Confirm the change matches the character, world, or scene intent. Flag canon changes for a MAJOR bump.
8. **Record the verdict.** Approve, request changes, or mark the scene `📋 Review`.

---

## Dual-Agent Visual Pipeline (`ct/` -> Storypedia)

This section governs visual pre-vis, Three.js grey-box scenes, reference sheets, and video renders inside the isolated `ct/` workspace. It operates alongside (and does not override) the wiki and prose-versioning rules above.

### Environment Self-Detection

- **Google AI Studio (Director — Orchestrator & Architect):**
  - Audits `ct/`, `ct/manifest.json`, and `TASK.md` to track visual milestones.
  - Translates ideas into structured shot lists (`ct/shot_list.json`), modular single-file sub-tasks in `TASK.md`, and *HappyWan* visual/audio prompts in `ct/specs/prompts.md`.
  - Never writes monolithic scene scripts; specifies exact target paths, camera coordinates, and acceptance criteria.
- **Google Antigravity (Builder — Swarm Execution Worker):**
  - Primary workspace is `ct/` (Three.js, HyperFrames, Higgsfield MCP, FFmpeg).
  - Syncs first (`git pull --rebase origin main`), executes unchecked `[ ]` tasks in `TASK.md` with strict single-file isolation, and never modifies Storypedia UI files unless explicitly listed in `TASK.md`.
  - Updates `ct/manifest.json` after every new or updated scene (`ct/scenes/`), reference image (`ct/assets/`), or video render (`ct/renders/`) so Storypedia renders the output automatically.
  - Marks completed items `[x]` in `TASK.md` and commits with `swarm(ct): <brief summary>`.

### `ct/` Workspace & HyperFrames Production Contract

- **HyperFrames Engine Setup:** Install `npx skills add heygen-com/hyperframes` in the local workspace so Antigravity uses deterministic seekable timelines (`seek(timeSec)` / `hf-seek`), Three.js adapters, and FFmpeg 24fps export loops.
- **Semantic Color-Coding Standard:** Story animatics must use articulated multi-part silhouettes with high-contrast semantic colors (`Protagonist #00E5FF`, `Threat/Drones #FF2E4C`, `Ally #FACC15`, `Hero Props #F59E0B`, `Crowd #64748B`, `Architecture #1E2532`) instead of uniform grey blocks so HappyWan reliably interprets each entity across camera cuts.
- **Visual Verification Gate:** Before marking a Three.js scene `[x]` in `TASK.md`, the Builder must run `npm run verify:frames -- --scene <id>` to generate a Start/Mid/End keyframe contact sheet (`ct/renders/<id>_contact_sheet.png`) and register it in `ct/manifest.json` for Director framing critique.
- **Core Files:**
  - `TASK.md` (repo root): Single source of truth for current pipeline stage (1–5), Builder task checklist, and Director review notes.
  - `ct/manifest.json`: Live index consumed by Storypedia Studio (`/studio`) and story wiki embeds (`/wiki/:slug` via optional `storySlug`).
  - `ct/shot_list.json`: Beat-by-beat camera coordinates, timestamps (`startSec`/`endSec`), FOV, durations, and blocking notes.
  - `ct/specs/prompts.md`: *HappyWan* visual and audio prompt specifications keyed by `promptId`.
  - `ct/scenes/*.js`: Deterministic Three.js animatic modules exporting `buildScene(THREE, context)` with `seek(timeSec, outCamPos, outCamTarget, outFov)`.
  - `ct/scripts/verify-frames.mjs`: Headless Playwright verifier generating contact sheets into `ct/renders/`.
  - `ct/lemo-opuscar/` & `ct/my-styles/` (governed by `ct/GEMINI.md` & `.agents/skills/lemo-opuscar/SKILL.md`): Local Lemo-Opuscar code-film toolbox (Python 3.12 `.venv`, FFmpeg 9.1 in `bin/`) and tracked custom styles (`MY-STYLES.md` routed to `a:/WRITE/ct/my-styles/`). Finished Lemo-Opuscar `.mp4` renders export to `ct/renders/` and register in `ct/manifest.json`.