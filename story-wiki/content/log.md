---
layout: default
title: "log"
version: 1.40
last-modified: 2026-12-11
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

---

## [2026-12-08] raw-intake | Poor Cleaner Character Idea (007 Universe)

**Action:** Added `raw-sources/ideas/characters/Poor-Cleaner.md` (dated 2025-12-26; `version: 1.0`, `last-modified: 2026-12-08`), matching `stories/movies/007-Spy/characters/Poor-Cleaner.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.11 → 1.12`, added `Poor Cleaner` to Raw Ideas table (26 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.11 → 1.12`, appended this entry.

---

## [2026-12-08] raw-intake | Train Talktime Raw Note

**Action:** Added `raw-sources/ideas/movies/Train-Talktime.md` (dated 2025-12-03; `version: 1.0`, `last-modified: 2026-12-08`), matching `stories/movies/Train-Talktime/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.12 → 1.13`, added `Train Talktime` to Raw Ideas table (27 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.12 → 1.13`, appended this entry.

---

## [2026-12-08] raw-intake | DRIFT-LANDERS Raw Sequence Map & Video Refs

**Action:** Added `raw-sources/ideas/movies/DRIFT-LANDERS.md` (dated 2025-11-03; `version: 1.0`, `last-modified: 2026-12-08`), preserving all 12 YouTube Shorts references and mapping the 9 local `.webm` reference clips in `assets/drift-landers/` to `stories/movies/DRIFT-LANDERS/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.13 → 1.14`, added `DRIFT-LANDERS` to Raw Ideas table (28 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.13 → 1.14`, appended this entry.

---

## [2026-12-08] raw-intake | The Infinite Win Raw Note

**Action:** Added `raw-sources/ideas/short-films/The-Infinite-Win.md` (dated 2025-10-25; `version: 1.0`, `last-modified: 2026-12-08`), matching `stories/short-films/The-Infinite-Win/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.14 → 1.15`, added `The Infinite Win` to Raw Ideas table (29 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.14 → 1.15`, appended this entry.

---

## [2026-12-08] raw-intake | The Buried Gold Raw Note

**Action:** Added `raw-sources/ideas/short-films/The-Buried-Gold.md` (dated 2025-10-25; `version: 1.0`, `last-modified: 2026-12-08`), matching `stories/short-films/The-Buried-Gold/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.15 → 1.16`, added `The Buried Gold` to Raw Ideas table (30 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.15 → 1.16`, appended this entry.

---

## [2026-12-08] raw-intake | The Lost Cafe Raw Seed & Darmiyaan Motif

**Action:** Added `raw-sources/ideas/short-films/The-Lost-Cafe.md` (dated 2025-10-13; `version: 1.0`, `last-modified: 2026-12-08`), preserving the original alternate-reality dream premise, tantra glitch note, and *Darmiyaan* thematic reference (without storing full third-party lyrics) linked to `stories/short-films/The-Lost-Cafe/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.16 → 1.17`, added `The Lost Cafe` to Raw Ideas table (31 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.16 → 1.17`, appended this entry.

---

## [2026-12-08] raw-intake | When I Was Left at Pluto (Title Seed)

**Action:** Added `raw-sources/ideas/speculative/When-I-Was-Left-at-Pluto.md` (dated 2025-08-23; `version: 1.0`, `last-modified: 2026-12-08`), a new speculative sci-fi isolation title seed.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.17 → 1.18`, added `When I Was Left at Pluto` to Raw Ideas table (32 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.17 → 1.18`, appended this entry.

---

## [2026-12-08] raw-intake | Crazzy Punjaban Full Raw Synopsis

**Action:** Added `raw-sources/ideas/movies/Crazzy-Punjaban.md` (dated 2025-07-04; `version: 1.0`, `last-modified: 2026-12-08`), restoring the complete split-soul, *toona totka* diversion, 2000s/1990s dream-link, and Dr. Tantric notes for `stories/movies/Crazzy-Punjaban/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.18 → 1.19`, added `Crazzy Punjaban` to Raw Ideas table (33 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.18 → 1.19`, appended this entry.

---

## [2026-12-08] raw-intake | Gumsum Puppet Full Raw Note

**Action:** Added `raw-sources/ideas/short-films/Gumsum-Puppet.md` (dated 2025-12-29; `version: 1.0`, `last-modified: 2026-12-08`), preserving the full puppet-maker note (**Saheli**, museum-theatre downfall, dance-swing joint fracture, and Indian stage aesthetics) linked to `stories/short-films/Gumsum-Puppet/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.19 → 1.20`, added `Gumsum Puppet` to Raw Ideas table (34 raw idea files).
- `story-wiki/content/log.md` — bumped `version: 1.19 → 1.20`, appended this entry.

---

## [2026-12-08] metadata-sync | Preserve Original Seed Dates in Index

**Action:** Audited `date-written` across all 34 `raw-sources/ideas/` files and `stories-index.json`, and added a `Seed Date` column to the `Raw Ideas` catalog table in `index.md` (preserving all known original Notion dates from 2022–2025 alongside `last-modified: 2026-12-08`, while leaving `raw-sources/` files immutable).

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.20 → 1.21`, added `Seed Date` column to Raw Ideas table (including `2023-04-06` cross-checked from `stories-index.json` for `NF Hope`).
- `story-wiki/content/log.md` — bumped `version: 1.20 → 1.21`, appended this entry.

---

## [2026-12-08] raw-intake | Amarta Raw Note

**Action:** Added `raw-sources/ideas/movies/Amarta.md` (dated 2025-12-29; `version: 1.0`, `last-modified: 2026-12-08`), matching `stories/movies/Amarta/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.21 → 1.22`, added `Amarta` to Raw Ideas table (35 raw idea files, Seed Date `2025-12-29`).
- `story-wiki/content/log.md` — bumped `version: 1.21 → 1.22`, appended this entry.

---

## [2026-12-08] raw-intake | Vyapar Raw Note & Maalik Reveal Assets

**Action:** Added `raw-sources/ideas/movies/Vyapar.md` (dated 2025-10-21; `version: 1.0`, `last-modified: 2026-12-08`), preserving the suspense chant, YouTube link, and `assets/vyapar/` references (`vyapar.3gp`, `The reveal of maalik.webm`) linked to `stories/movies/Vyapar/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.22 → 1.23`, added `Vyapar` to Raw Ideas table (36 raw idea files, Seed Date `2025-10-21`).
- `story-wiki/content/log.md` — bumped `version: 1.22 → 1.23`, appended this entry.

---

## [2026-12-08] raw-intake | The Rift Series Original Seed

**Action:** Added `raw-sources/ideas/movies/The-Rift-Series.md` (dated 2025-08-17; `version: 1.0`, `last-modified: 2026-12-08`), preserving the original 3-part relational rifts seed behind `stories/movies/The-Rift-Series/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.23 → 1.24`, added `The Rift Series` to Raw Ideas table (37 raw idea files, Seed Date `2025-08-17`).
- `story-wiki/content/log.md` — bumped `version: 1.23 → 1.24`, appended this entry.

---

## [2026-12-08] raw-intake | Cyberpunk: Haunting Spirits Raw Seed

**Action:** Added `raw-sources/ideas/anime-series/Cyberpunk-Haunting-Spirits.md` (dated 2025-08-17; `version: 1.0`, `last-modified: 2026-12-08`), preserving the original bio-interface hacking / *Avatar* spirits faction seed behind `stories/anime-series/Civil-Ser-vant/ideas/Cyberpunk-Haunting-Spirits.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.24 → 1.25`, added `Cyberpunk: Haunting Spirits` to Raw Ideas table (38 raw idea files, Seed Date `2025-08-17`).
- `story-wiki/content/log.md` — bumped `version: 1.24 → 1.25`, appended this entry.

---

## [2026-12-08] raw-intake | My Life in Basketball (Title Seed)

**Action:** Added `raw-sources/ideas/movies/My-Life-in-Basketball.md` (dated 2023-11-23; `version: 1.0`, `last-modified: 2026-12-08`), a new sports/coming-of-age drama title seed.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.25 → 1.26`, added `My Life in Basketball` to Raw Ideas table (39 raw idea files, Seed Date `2023-11-23`).
- `story-wiki/content/log.md` — bumped `version: 1.25 → 1.26`, appended this entry.

---

## [2026-12-08] raw-intake | Only Her (Speculative AI Thriller Seed)

**Action:** Added `raw-sources/ideas/speculative/Only-Her.md` (dated 2023-11-20; `version: 1.0`, `last-modified: 2026-12-08`), a darker/destructive *Her*-inspired psychotic AI-obsession thriller concept.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.26 → 1.27`, added `Only Her` to Raw Ideas table (40 raw idea files, Seed Date `2023-11-20`).
- `story-wiki/content/log.md` — bumped `version: 1.26 → 1.27`, appended this entry.

---

## [2026-12-08] raw-intake | Lvl 3 Power Climax Note (Diamond Queen vs. King of Spades)

**Action:** Added `raw-sources/ideas/anime-series/Lvl-3-Power-Climax.md` (dated 2023-09-23; `version: 1.0`, `last-modified: 2026-12-08`), preserving the Adele *Skyfall*–inspired ceremonial hall wait and Diamond Queen (Illusionist) vs. King of Spades domain-expansion climax beat for `Lvl 3 Power`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.27 → 1.28`, added `Lvl 3 Power — Climax` to Raw Ideas table (41 raw idea files, Seed Date `2023-09-23`).
- `story-wiki/content/log.md` — bumped `version: 1.27 → 1.28`, appended this entry.

---

## [2026-12-08] raw-intake | Grandmasters Watching Hiraku Raw Seed & Clip

**Action:** Added `raw-sources/ideas/anime-series/Grandmasters-Watching-Hiraku.md` (dated 2023-09-18; `version: 1.0`, `last-modified: 2026-12-08`), linking the 2022 World Blitz Championship `.webm` clip in `assets/lvl3/` to `stories/anime-series/Lvl-3-Power/ideas/Grandmasters-Watching-Hiraku.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.28 → 1.29`, added `Grandmasters Watching Hiraku` to Raw Ideas table (42 raw idea files, Seed Date `2023-09-18`).
- `story-wiki/content/log.md` — bumped `version: 1.28 → 1.29`, appended this entry.

---

## [2026-12-08] raw-intake | 007: Spy Continue Raw Note

**Action:** Added `raw-sources/ideas/movies/007-Spy-Continue.md` (dated 2025-12-01; `version: 1.0`, `last-modified: 2026-12-08`), preserving the full RAW / Blind Superior / Zafar / Villain Pawha & Daughter / parking-garage chase brief for `stories/movies/007-Spy/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.29 → 1.30`, added `007: Spy Continue` to Raw Ideas table (43 raw idea files, Seed Date `2025-12-01`).
- `story-wiki/content/log.md` — bumped `version: 1.29 → 1.30`, appended this entry.

---

## [2026-12-08] raw-intake | Lvl 3 Power Master Raw Roster & Assets

**Action:** Added `raw-sources/ideas/anime-series/Lvl-3-Power.md` (dated 2023-09-23; `version: 1.0`, `last-modified: 2026-12-08`), preserving the full 52-card character/power-level roster, all 6 YouTube links, and `assets/lvl3/` video/image references linked to `stories/anime-series/Lvl-3-Power/index.md`.

**Versioning & catalog updates:**
- `story-wiki/content/index.md` — bumped `version: 1.30 → 1.31`, added `Lvl 3 Power` to Raw Ideas table (44 raw idea files, Seed Date `2023-09-23`).
- `story-wiki/content/log.md` — bumped `version: 1.30 → 1.31`, appended this entry.
---

## [2026-12-08] integration | SPY-main Interactive Dossier & 007-Spy Wiki Sync

**Action:** Retired standalone prototype `spy/SPY-main/` into `assets/spy/` (`images/` + offline `archive/`), synced `007-Spy` canon pages, fixed repo-wide broken `007-Spy-Continue` links, and integrated the native interactive `/dossier` hub (31 cases, 12 characters) in Storypedia.

**Wiki & Infra updates:**
- Created `stories/movies/007-Spy/characters/Redacted.md` (`v1.0`), `Rajan.md` (`v1.0`), and `ideas/Shadow-Protocol-Archive.md` (`v1.0`).
- Standardized frontmatter (`version: 1.0`, `last-modified: 2026-12-08`) on `Zafar.md`, `Blind-Superior.md`, `Villain-Pawha.md`, `Pawhas-Daughter.md`, `Poor-Cleaner.md`, plus `v1.1` on `analyses/Genre-Map.md`, `techniques/Faction-Politics-in-Sci-Fi.md`, `themes/Father's-Legacy-as-Protagonist's-Burden.md`, and `themes/Power-and-Family-Legacy.md`.
- Bumped `007-Spy/index.md` (`v1.0 → v1.1`), core `SPY-main` characters (`v1.1 → v1.2`), `007-Spy/prose/_changes.md` (`v1.0 → v1.1`), and ran `PROSE-SYNC` on `draft-scene-001-the-choice.md` (`v1.0 → v1.1`).
- `story-wiki/content/index.md` & `log.md` — bumped `version: 1.31 → 1.32`, repaired `007-Spy-Continue` paths, registered `Redacted`, `Rajan`, and `Shadow Protocol Archive`.

---

## [2026-12-08] integration | CIVIL-main Showcase & Civil Ser-vant Wiki Sync

**Action:** Archived standalone `civil/CIVIL-main/` prototype and duplicate `assets/civil/refine-civil.md` into `assets/civil/archive/`, harmonized lore nomenclature as **The Mesh (Kernel: CIVILNET)**, created dedicated wiki sheets for missing core cast, repaired broken cross-story links, and integrated the interactive `/civil` hub (22 operatives, Upstack/Downstack Decree terminal, 40-year timeline, 4 endings, and `#FOR-CRAZE` glossary/comms) in Storypedia.

**Wiki & Infra updates:**
- Created `stories/anime-series/Civil-Ser-vant/ideas/CIVIL-Knowledge-Base.md` (`v1.0`) and `Game-Vision-Document.md` (`v1.0`).
- Created `11` new character pages under `Civil-Ser-vant/characters/` (`The-Awakened.md`, `Craze.md` linked to `[[EXPECT-0]]` & `[[Subject-Alpha]]`, `Admiral-R.md`, `The-Scientist.md`, `The-Assistant.md`, `Nano-Spark.md`, `Scout.md`, `Warden.md`, `Rigger.md`, `Mouthpiece.md`, `Triplets.md`; all `v1.0`).
- Added frontmatter (`v1.0`) to `ideas/CIVIL-Spirits-consolidated-context.md`; fixed broken `./prose/*.md` links and bumped `Civil-Ser-vant/index.md` (`v3.1 → v3.2`), `prose/_changes.md` (`v2.0 → v2.1`), and `PROSE-SYNC` on `draft-scene-001-gaps-in-the-rhythm.md` (`v1.5 → v1.6`).
- Fixed broken `../stories/Civil-Ser-vant.md` links in `Cross-Story-Patterns.md` (`v1.1`), `Dual-World-Structure.md` (`v1.1`), `The-Chosen-One's-Burden.md` (`v1.1`), `Faction-Politics-in-Sci-Fi.md` (`v1.2`), and `Father's-Legacy-as-Protagonist's-Burden.md` (`v1.2`).
- `story-wiki/content/index.md` & `log.md` — bumped `version: 1.32 → 1.33` and registered the unified `Civil Ser-vant` cast, KB, and GVD.

---

## [2026-12-09] workflow | Phase 0 Book Production Pipeline, Canon Sheets & Hygiene Sync

**Action:** Built automated prose linting (`story-wiki/scripts/lint-prose.mjs`) and publishable `.md`/`.txt` manuscript compiler (`story-wiki/scripts/compile-books.mjs`) outputting to `novels/`, standardized frontmatter across legacy infra pages, created Canon Decision Sheets for *The Sword Fallen for a Heart* and *Universal Saga*, and scaffolded `prose/_outline.md` and `prose/_changes.md` across all active stories.

**Updates:**
- Created `story-wiki/scripts/lint-prose.mjs` (`PROSE-SYNC` drift detector, YAML frontmatter/H1/case-safety validator, Deep POV filter-word & placeholder scanner) and `story-wiki/scripts/compile-books.mjs` (clean `.md` and `.txt` manuscript/screenplay compiler honoring Screenplay-First rules for `short-films/` and `speculative/`). Added `prose:lint` and `books:compile` scripts to `story-wiki/app/package.json` and UTF-8 BOM stripping to `story-wiki/scripts/build-wiki.mjs`.
- Standardized `version: 1.0` and `last-modified: 2026-12-09` across 64 unversioned legacy infra files plus `Daishi-Runners/ideas/story-dev-tracker.md`, repaired `Universal-Saga` relative Markdown links, fixed `Civil-Ser-vant/ideas/CIVIL-Spirits-consolidated-context.md` (`v1.0 → v1.1`) single-H1 compliance, fixed `Lvl-3-Power/ideas/refine.md` (`v3.7 → v3.8`) H1 heading, and synced `Civil-Ser-vant/prose/teaser-the-faultline.md` (`v1.0 → v1.1`, `index.md: 3.1 → 3.2`).
- Created `stories/movies/The-Sword-Fallen-for-a-Heart/ideas/sword-fallen-canon-decisions.md` (`v1.0`, linked from `index.md` `v1.0 → v1.1`) and `stories/movies/Universal-Saga/ideas/universal-saga-canon-decisions.md` (`v1.0`).
- Scaffolded missing `prose/_outline.md` (16 stories) and `prose/_changes.md` (15 stories), bumping `log.md` `v1.33 → v1.34`.

---

## [2026-12-11] ingest | Kardashev Scale Reference (Civil Ser-vant)

**Action:** Recorded the user's Kardashev Scale research note (`Type 0.72–0.73`, `Type I` planetary mastery, `Type 1.5` interplanetary / partial Dyson swarm / beamed energy / terraforming / off-world industry, `Type II–V`, and John Barrow's microdimensional scale) in reference to `Civil Ser-vant`.

**Versioning & catalog updates:**
- Archived raw note in `raw-sources/ideas/story-material/Kardashev-Scale-Civilization-Tiers.md` (`v1.0`, `2026-12-11`).
- Created `stories/anime-series/Civil-Ser-vant/ideas/Kardashev-Scale-Reference.md` (`v1.0`), linking **The Mesh (`Kernel: CIVILNET`)**, `ideas/refine-civil.md`, Quantum Firmware, and the 4 endings to planetary/interplanetary energy and microdimensional scales.
- Bumped `Civil-Ser-vant/index.md` (`v3.2 → v3.3`), `Civil-Ser-vant/prose/_changes.md` (`v2.2 → v2.3`), `Civil-Ser-vant/prose/_outline.md` (`v1.0 → v1.1`), and ran `PROSE-SYNC` on `draft-scene-001-gaps-in-the-rhythm.md` (`v1.6 → v1.7`) and `teaser-the-faultline.md` (`v1.1 → v1.2`).
- Bumped `story-wiki/content/index.md` (`v1.33 → v1.34`) and `log.md` (`v1.34 → v1.35`).

---

## [2026-12-11] ingest | Civil Ser-vant Earth Origin, Mars Extradition & Open-Weights Climax

**Action:** Recorded the user's raw story-expansion brainstorm for `Civil Ser-vant` covering Earth's fusion-facility transformation, Mars relocation & extradition opening, blind Handler clone chain + nanotech co-evolution, `Livik Tnavres` rename, AI multi-emotion thread glitch (`Civil Net`), and post-climax open-weights hard-drive containment + collapsing Earth chase.

**Versioning & catalog updates:**
- Archived verbatim notes in `raw-sources/ideas/anime-series/Civil-Ser-vant-Mars-Earth-Climax-Seed.md` (`v1.0`, `2026-12-11`).
- Created structured pointer sheet `stories/anime-series/Civil-Ser-vant/ideas/Mars-Origin-And-Open-Weights-Climax.md` (`v1.0`).
- Bumped `Civil-Ser-vant/index.md` (`v3.3 → v3.4`), `Civil-Ser-vant/prose/_changes.md` (`v2.3 → v2.4`), `Civil-Ser-vant/prose/_outline.md` (`v1.1 → v1.2`), and synced `draft-scene-001-gaps-in-the-rhythm.md` (`v1.7 → v1.8`) and `teaser-the-faultline.md` (`v1.2 → v1.3`).
- Bumped `story-wiki/content/index.md` (`v1.34 → v1.35`, `168` wiki pages / `46` raw idea files) and `log.md` (`v1.35 → v1.36`).

---

## [2026-12-11] infra-update | Civil Ser-vant Earth Fusion Shutdown Clarification

**Action:** Updated `stories/anime-series/Civil-Ser-vant/ideas/Mars-Origin-And-Open-Weights-Climax.md` (`v1.0 → v1.1`) with the user's clarification of the Earth fusion facility shutdown mechanics: main AI collapse leaves no active backup running; self-containment preserves a short window before unsustained fusion reaches a threshold and collapses inward within its own shield (wasting infrastructure), keeping the finale chase focused purely on origin-document retrieval.

**Versioning & log updates:**
- Bumped `Mars-Origin-And-Open-Weights-Climax.md` (`v1.0 → v1.1`), `Civil-Ser-vant/prose/_changes.md` (`v2.4 → v2.5`), and `story-wiki/content/log.md` (`v1.36 → v1.37`).

---

## [2026-12-11] ingest | Civil Ser-vant 26 Triplet Departments & Vishnu Transcendence Finale

**Action:** Recorded additional worldbuilding & ending notes for `Civil Ser-vant` covering the 26 English-alphabet Triplet containment departments (`AAA`–`ZZZ`), `CIVILNET`'s origin as the data/infrastructure catalyst to train & complete Neural Firmware at max brain capacity, chaos-to-peace resolution, and merging into the **Vision of Lord Vishnu** transcendence end.

**Versioning & catalog updates:**
- Archived raw brainstorm in `raw-sources/ideas/anime-series/Civil-Ser-vant-Triplets-And-Vishnu-Finale-Seed.md` (`v1.0`, `2026-12-11`).
- Expanded `ideas/Mars-Origin-And-Open-Weights-Climax.md` (`v1.1 → v1.2`, Pointers #20–#24).
- Bumped `Civil-Ser-vant/index.md` (`v3.4 → v3.5`), `prose/_changes.md` (`v2.5 → v2.6`), `prose/_outline.md` (`v1.2 → v1.3`), and synced `draft-scene-001-gaps-in-the-rhythm.md` (`v1.8 → v1.9`) and `teaser-the-faultline.md` (`v1.3 → v1.4`).
- Bumped root `story-wiki/content/index.md` (`v1.35 → v1.36`, `168` wiki pages / `47` raw idea files) and `log.md` (`v1.37 → v1.38`).

---

## [2026-12-11] assets | Civil Ser-vant Concept Artwork Suite & Asset Resolver

**Action:** Saved `11` unique concept renders (deduplicated from `13` uploads) into `assets/civil/concepts/` covering the self-contained Earth fusion complex, hex-shelled Mars colony, Type `1.5` partial Dyson swarm, CMB sphere, cosmic-web neural sphere, and `7` Lord Vishnu / Brahma / Lakshmi transcendence finale variants.

**Technical & versioning updates:**
- Updated `story-wiki/scripts/build-wiki.mjs` to emit `availableAssets` in `wiki-generated.ts`, and added `story-wiki/app/src/lib/assetUrl.ts` shared by `WikiRenderer.tsx` and `ScriptReader.tsx` so `.jpg`/`.png` concept files load natively while legacy `.jpg` → `.webp` references continue resolving.
- Embedded visual plates and full artwork inventory in `ideas/Mars-Origin-And-Open-Weights-Climax.md` (`v1.2 → v1.3`) and `ideas/Kardashev-Scale-Reference.md` (`v1.0 → v1.1`), and updated `Civil-Ser-vant/index.md` (`v3.5 → v3.6`), `prose/_changes.md` (`v2.6 → v2.7`), `prose/_outline.md` (`v1.3 → v1.4`), `draft-scene-001-gaps-in-the-rhythm.md` (`v1.9 → v1.10`), `teaser-the-faultline.md` (`v1.4 → v1.5`), and `log.md` (`v1.38 → v1.39`).

---

## [2026-12-11] infra-update | Clarify Universe-Bubble-as-Atom Concept Plate in Vishnu Finale

**Action:** Renamed `cosmic-web-neural-pod.jpg` → `cosmic-web-universe-atom.jpg` in `assets/civil/concepts/`, moved it from Handler pod notes to Section 7 (`Vision of Lord Vishnu Finale`) in `Mars-Origin-And-Open-Weights-Climax.md` (`v1.3 → v1.4`), and linked it to Barrow micro-macro scale convergence in `Kardashev-Scale-Reference.md` (`v1.1 → v1.2`).

**Versioning & log updates:**
- Bumped `Mars-Origin-And-Open-Weights-Climax.md` (`v1.3 → v1.4`), `Kardashev-Scale-Reference.md` (`v1.1 → v1.2`), `Civil-Ser-vant/prose/_changes.md` (`v2.7 → v2.8`), and `story-wiki/content/log.md` (`v1.39 → v1.40`).
