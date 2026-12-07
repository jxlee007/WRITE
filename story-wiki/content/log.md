---
layout: default
title: "log"
version: 1.11
last-modified: 2026-12-08
---

# Story Wiki — Operations Log

> Append-only. Format: `## [YYYY-MM-DD] operation | subject`
> Parse recent entries: `grep "^## \[" log.md | tail -10`

---

## [2026-04-07] ingest | stories-index.json — Full Catalog (30 stories)

**Action:** Initial wiki bootstrap from `stories-index.json` (30 entries) and `raw-sources/ideas/` raw source files (51 markdown files).

**Pages created (40 total):**
- `index.md` — master catalog
- `log.md` — this file
- `story-wiki/stories/` — 29 story pages (all 30 catalog entries; 6 fully developed, 14 structured stubs, 9 concept-fragment stubs)
- `story-wiki/characters/` — 3 characters (Thoulien Multiour, Sato, Grand-Emo Storm)
- `story-wiki/themes/` — 1 deep theme page (Immortality vs. Mortality)
- `story-wiki/techniques/` — 2 technique pages (Power Level System Design, Generational Saga Structure)
- `story-wiki/world/` — 1 world page (52 Card Universe)
- `story-wiki/analyses/` — 1 analysis page (Cross-Story Patterns)

**Key raw sources read:**
- `raw-sources/ideas/Amarta 2d8d707c4ce9808a949bd20d5bf0c65f.md`
- `raw-sources/ideas/Lvl 3 power 2d5d707c4ce980f88f53c335c387ba79.md`
- `stories-index.json` (all 30 entries)

**Notes:** Raw sources in `raw-sources/` are treated as immutable. Wiki pages synthesize from them.

---

## [2026-04-07] restructure | Reorganizing wiki and raw sources

**Action:** Reorganized folder structures for clarity and minimalism, separating raw sources from LLM-maintained wiki pages.
- Moved all raw sources (drafts, ideas, notes) originally in `story-wiki/Synopsis` to `/raw-sources/ideas/`.
- Repositioned associated files, references, and CSVs into `/raw-sources/references/` and `/raw-sources/characters/`.
- Moved LLM-maintained markdown wiki from `/wiki/` into `/story-wiki/`.
- Updated all references across the wiki linking to `story-wiki/Synopsis/` to use the new `raw-sources/ideas/` paths.
- Updated mentions of `thoulien_character_design.md.` to `raw-sources/characters/thoulien_character_design.md`.

---

## [2026-04-07] restructure-sweep | Unfiled Raw Sources

**Action:** Swept remaining standalone folders and unfiled assets into the new `/raw-sources/` minimal directory structure.
- Moved `Civil Ser-vant` pilot assets into `/raw-sources/drafts/`.
- Moved `HIS` text draft into `/raw-sources/ideas/`.
- Moved `V1` video, `WRITE.zip`, `logo.png`, `Image Block 11.png`, and root-level reference `.xml`/`.html` files into `/raw-sources/references/`.
- Removed empty/redundant `CP` directory.

---

## [2026-04-07] deploy | GitHub Pages — Jekyll site setup

**Action:** Prepared the wiki for GitHub Pages deployment via Jekyll.

**Files created:**
- `_config.yml` — Jekyll config (title, kramdown, minima theme, baseurl `/story-wiki`)
- `_convert.py` — Wikilink converter + front matter injector (idempotent; re-run after any edit)
- `_layouts/default.html` — Custom layout: dark sidebar + indigo-accented content area
- `_includes/nav.html` — Auto-built sidebar listing all stories/characters/themes/etc.
- `_data/navigation.yml` — Navigation data for Jekyll menus
- `assets/css/style.scss` — Full custom CSS (no external CDN dependency)
- `.gitignore` — Excludes `_site/`, `.jekyll-cache/`, build artifacts
- **Separate git repo** initialized in `story-wiki/` (independent of parent WRITE repo)

**Wikilink conversion:** `_convert.py` converted all `[wikilinks](wikilinks.md)` in 40 files to relative Markdown links. All links verified OK.

**Next step:** Create GitHub repo `jxlee007/story-wiki` → push → enable Pages (see deploy instructions).

---
- **2026-04-11**: Ingested Spy project components into local raw sources directory, created new Character pages, updated `007 Spy Continue` with expanded synopsis from `raw-content.txt` and Idea draft. Updated index catalog.
- **2026-04-11**: Synced `White Bandit` post directly from Notion database using the Notion MCP `post-by-post` approach.

- 2026-04-12: Synced 7 Notion idea pages into raw-sources/ideas/ via Notion MCP pipeline.

- **2026-04-15:** Fixed 21 broken wikilinks. Created missing pages:
  - **Characters (6):** Brahma, Narad Muni, Speed (=Skatze), Maskarray, The Lover, The Four Friends
  - **Themes (8):** Power and Family Legacy, Generational Conflict, Devotion and Sacrifice, Friendship Under Pressure, Father's Legacy as Protagonist's Burden, Rags to Power, Memory and Identity, The Chosen One's Burden
  - **Techniques (5):** Divine Comic Relief, Rival-to-War Arc Structure, Dual World Structure, Faction Politics in Sci-Fi, Villain Faction Within a Meritocracy
  - **World-Building (1):** Elemental Powers Cosmology
  - **Story expansions (3):** God and Demon Within (stub → concept), Poor Cleaner (stub → full page), Saga Stand Alone (fixed broken theme link)
  - Rebuilt wiki → 69 pages in wiki-generated.ts

---

## [2026-04-30] restructure | Per-story directory migration

**Action:** Migrated all story wiki content to a modular, self-contained per-story directory layout.
- Each story now lives under `stories/[category]/[Story-Name]/` with dedicated `characters/` and `ideas/` subfolders.
- All internal markdown links updated to reflect new file depth.
- `index.md` synchronized with the updated storage hierarchy.

---

## [2026-05-05] analysis | Genre-Map — Full Catalog Distribution

**Action:** Created `analyses/Genre-Map.md` — a comprehensive genre distribution analysis across all 28+ stories/ideas.

**Contents:**
- Master Genre Matrix covering all catalog entries.
- Genre Frequency Rankings (Drama identified as the backbone genre).
- Genre Clusters, Format Tendencies, and Universe Signatures.
- Genre Gap analysis: Horror and Historical Fiction flagged as gaps; **Female-Led Action** marked as an emerging opportunity within the Spyverse.

**File:** `story-wiki/content/analyses/Genre-Map.md`

---

## [2026-05-05] schema | AGENTS.md — Prose & Versioning Extension

**Action:** Created `AGENTS.md` at project root as a prose-layer extension to `CLAUDE.md`.

**What this introduces:**
- **Three-stage flow:** `raw-sources/` (immutable) → `story-wiki/content/` (infra, CLAUDE.md rules) → `prose/` (writing, AGENTS.md rules).
- **Per-story prose folder structure:** `prose/_outline.md`, `prose/_changes.md`, `prose/scenes/NNN-slug.md`.
- **Strict file versioning:** Every file (infra + prose) must carry `version: MAJOR.MINOR` and `last-modified: YYYY-MM-DD` in YAML frontmatter. No unversioned edits.
- **INFRA-CHANGE operation:** Mandatory log entry in `prose/_changes.md` whenever any infra page is modified.
- **PROSE-SYNC operation:** Drift detection by comparing each scene's `infra-baseline` frontmatter against current infra file versions. Outputs a drift report.
- **File templates** defined for: prose scene, prose outline, and infra change log.

**Files created/modified:**
- `AGENTS.md` — new (prose schema)
- `CLAUDE.md` — minor cleanup (removed redundant AGENTS.md reference block)


---

## [2026-10-27] ingest | Heuristic — Speculative Dystopian VR Anthology Concept

**Action:** Created story entry and detailed concept diagnostic note for `Heuristic` under `stories/speculative/Heuristic/`.

**Pages created:**
- `stories/speculative/Heuristic/index.md` — Story index and structural 4-beat outline
- `stories/speculative/Heuristic/ideas/concept-note.md` — Raw synopsis, refined premise, concept diagnostic stats, and thematic markers addressing the human-intuition heuristic gap.

---

## [2026-12-08] raw-intake | Raw Ideas Directory Setup & Versioning Sync

**Action:** Created and categorized 15 immutable raw idea files under `raw-sources/ideas/` (all with `version: 1.0` and `last-modified: 2026-12-08` frontmatter), added versioning frontmatter to `index.md` and `log.md`, and logged tracking status against existing wiki pages.

**Raw files added (`raw-sources/ideas/`):**
- `anime-series/ODD-SEVEN.md` — raw note + P1–P7 archetypes (matches `stories/anime-series/ODD-SEVEN/index.md`)
- `anime-series/Phantom-Light-Force.md` — Danny / Light Force scene (matches `stories/anime-series/Lvl-3-Power/ideas/Phantom-Light-Force.md`)
- `anime-series/The-Red-Gold-Card.md` — new pilot opening scene (possible `Lvl 3 Power` / `Shoshinsha Card Realm` tie-in)
- `characters/White-Bandit.md` — character note (matches `stories/movies/Universal-Saga/characters/White-Bandit.md`)
- `movies/Marraige-Hai-Humse.md` — rom-com film + rap/sequel notes (matches `ideas/Marraige-Hai-Humse.md`)
- `movies/Orangutan-Tiger.md` — full 5-tiger & vulture plot (matches `stories/movies/Orangutan-Tiger/index.md`)
- `movies/Saga-Stand-Alone.md` — adds Tim Berners-Lee motif to `stories/movies/Universal-Saga/ideas/Saga-Stand-Alone.md`
- `short-films/Love-Stop.md` — new coming-of-age parable (pending ingest)
- `short-films/MI-Bumble-Date.md` — action-romcom short pitch (matches `ideas/mi-bumble-date.md`)
- `short-films/Temple-of-the-Fallen-Hearts.md` — title seed (matches `stories/short-films/Temple-of-the-Fallen-Hearts.md`)
- `speculative/Neural-Video.md` — raw dream seed behind `stories/speculative/Buffering/index.md`
- `speculative/The-Good-Sleeper.md` — new episodic psychological thriller (pending ingest)
- `story-material/Black-Box-12-AGI-Futures.md` — 12 AGI futures + `Black box` concept bank (planned for `Civil Ser-vant` integration; overlaps with `Heuristic`)
- `story-material/ODD-SEVEN-Come-And-Go-Inspiration.md` — Juice WRLD *Come & Go* thematic reference linked to `ODD SEVEN`
- `world/Shoshinsha-Realm-of-Shads.md` — Realm of Shads / Sonapers / Revis lore (matches `world/Realm-of-Shads.md`)

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — added `version: 1.1`, `last-modified: 2026-12-08`, and `Raw Ideas` tracking table.
- `story-wiki/content/log.md` — added `version: 1.1`, `last-modified: 2026-12-08`, and appended this entry.

---

## [2026-12-08] raw-intake | EXPECT 0 Character Raw Note

**Action:** Added `raw-sources/ideas/characters/EXPECT-0.md` (dated 2022-12-25; `version: 1.0`, `last-modified: 2026-12-08`), matching `stories/anime-series/Civil-Ser-vant/characters/EXPECT-0.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.1 → 1.2`, added `EXPECT 0` to Raw Ideas table (16 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.1 → 1.2`, appended this entry.

---

## [2026-12-08] infra-change | Burning Punches and Frozen Kicks (`assets/2c3d1/` sync)

**Action:** Consolidated Notion export from `assets/2c3d1/Burning punches and frozen kicks/` (dated 2023-03-26) into immutable raw source `raw-sources/ideas/movies/Burning-Punches-and-Frozen-Kicks.md` (`version: 1.0`) and updated the story's infra page.

**Story & prose-version updates:**
- `stories/movies/Burning-Punches-and-Frozen-Kicks/index.md` — added `version: 1.1`, `last-modified: 2026-12-08`; added 3-part kanji technique tiers (`炎拳 hono-ken` / `氷蹴り hyo-keri`, `燃拳 zen-ken` / `冷凍蹴り reito-keri`, `烈拳 retsu-ken` / `氷撃蹴り hyo-geki keri`), Part 1 title-card collision intro prompt, alternate working titles, and `assets/2c3d1/` kanji asset table.
- `stories/movies/Burning-Punches-and-Frozen-Kicks/prose/_changes.md` — created (`version: 1.0`) and logged `index.md v1.0 → v1.1`.
- **PROSE-SYNC note:** `prose/scenes/draft-scene-001-first-spar.md` has `infra-baseline: index.md: 1.0` (minor drift flagged in `_changes.md`; no canon conflict).

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.2 → 1.3`, added `Burning Punches and Frozen Kicks` to Raw Ideas table (17 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.2 → 1.3`, appended this entry.

---

## [2026-12-08] raw-intake | NF Hope: The Legend Agent

**Action:** Added `raw-sources/ideas/anime-series/NF-Hope.md` (dated 2023-04; `version: 1.0`, `last-modified: 2026-12-08`), capturing the full raw Notion notes for *NF Hope* (Imran Khan protagonist inspo, *NF - HOPE* trailer eye zoom-out age arc, *Iron Man: Armored Adventures* 3D CGI cel-shaded visual style, yacht rescue / CIA infiltration arc, and Breaking-CIA ex-GF cybersecurity analyst arc).

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.3 → 1.4`, added `NF Hope: The Legend Agent` to Raw Ideas table (18 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.3 → 1.4`, appended this entry.

---

## [2026-12-08] raw-intake | The System Rogue Character Idea

**Action:** Added `raw-sources/ideas/characters/The-System-Rogue.md` (dated 2023-04-06; `version: 1.0`, `last-modified: 2026-12-08`), a *Kaagaz*-inspired rogue protagonist concept fighting the system from within and loyal only to true allies.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.4 → 1.5`, added `The System Rogue` to Raw Ideas table (19 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.4 → 1.5`, appended this entry.

---

## [2026-12-08] raw-intake | Universal Saga Raw Design & Arc Notes

**Action:** Added `raw-sources/ideas/movies/Universal-Saga.md` (dated 2023-04-21; `version: 1.0`, `last-modified: 2026-12-08`), preserving Thoulien Multiour's 4-eyed Spider Monkey character brief and the 6-stage linear story arc.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.5 → 1.6`, added `Universal Saga` to Raw Ideas table (20 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.5 → 1.6`, appended this entry.

---

## [2026-12-08] raw-intake | Steel Bar King Character Idea

**Action:** Added `raw-sources/ideas/characters/Steel-Bar-King.md` (dated 2023-06-20; `version: 1.0`, `last-modified: 2026-12-08`), matching `stories/movies/Universal-Saga/characters/Steel-Bar-King.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.6 → 1.7`, added `Steel Bar King` to Raw Ideas table (21 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.6 → 1.7`, appended this entry.

---

## [2026-12-08] raw-intake | Civil Ser-vant Master Raw Note

**Action:** Added `raw-sources/ideas/anime-series/Civil-Ser-vant.md` (dated 2023-06-20 with 2025-07-06 additions; `version: 1.0`, `last-modified: 2026-12-08`), capturing the original *Civil Ser-vant* lore plus un-ingested raw hooks (disabled vision trade-off, Arc 1 gangster *Sir C*, *Gunner*, *Loo*, and the 50–60% cyberspace power/traffic constraint).

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.7 → 1.8`, added `Civil Ser-vant` to Raw Ideas table (22 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.7 → 1.8`, appended this entry.

---

## [2026-12-08] raw-intake | Gunner Character & Weapon Reference (Civil Ser-vant)

**Action:** Added `raw-sources/ideas/characters/Gunner.md` (`version: 1.0`, `last-modified: 2026-12-08`), documenting the finger-ring spinner revolver/pistol reference video (`assets/civil/which-one-do-you-like-in-the-comment-section-c-3-c-42-f-694-b-3-d-4-f-66-abc-9-b.webm`) for *Gunner* in *Civil Ser-vant*.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.8 → 1.9`, added `Gunner` to Raw Ideas table (23 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.8 → 1.9`, appended this entry.

---

## [2026-12-08] raw-intake | God and Demon Within Raw Concept & Ghat Scene

**Action:** Added `raw-sources/ideas/movies/God-and-Demon-Within.md` (dated 2023-07-23; `version: 1.0`, `last-modified: 2026-12-08`), preserving the dual god/demon suppression trade-off and the Banaras-inspired ghats opening/trailer sequence (*Ram Nam Satya Hai*, three dips, red river) linked to `ideas/God-and-Demon-Within.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.9 → 1.10`, added `God and Demon Within` to Raw Ideas table (24 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.9 → 1.10`, appended this entry.

---

## [2026-12-08] raw-intake | 8 Bit Wedding Raw Note

**Action:** Added `raw-sources/ideas/short-films/8-Bit-Wedding.md` (dated 2025-11-03; `version: 1.0`, `last-modified: 2026-12-08`), matching `stories/short-films/8-Bit-Wedding.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.10 → 1.11`, added `8 Bit Wedding` to Raw Ideas table (25 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.10 → 1.11`, appended this entry.
