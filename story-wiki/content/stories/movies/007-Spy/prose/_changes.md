---
version: 1.1
last-modified: 2026-12-08
---

# 007: Spy Continue — Infra Change Log

> Append-only. Every infra edit that may affect prose must be logged here.
> Written by: INFRA-CHANGE operation. Read by: PROSE-SYNC operation.

---

## [2026-05-15] prose-generated.ts v0 → v1.0
- **What changed:** Initial generation of all 39 scenes across 5 arcs from raw-content.txt, cases.json, characters.json source data.
- **Prose impact:** First-time population — all scenes created at locked status.
- **Scenes to review:** None (baseline established).

## [2026-05-15] index.md v1.0 (baseline)
- **What changed:** Infra baseline recorded. Characters: Subject Alpha v1.0, Dr. Sarah Kumar v1.0, Colonel Rajesh Malhotra v1.0, Marshal James Bradley v1.0, Vincenzo Torretti v1.0, [REDACTED] v1.0.
- **Prose impact:** All scenes locked against this baseline.
- **Scenes to review:** None.

## [2026-06-25] characters/ v1.0 → v1.1, context.md, timeline.md, wb-notes.md [NEW]
- **What changed:** Migrated original planning documents (context.txt, timeline.md, wb-notes.md) to story content. Updated profiles for Subject Alpha, Dr. Sarah Kumar, Colonel Rajesh Malhotra, Marshal James Bradley, and Vincenzo Torretti to v1.1 using original planning definitions.
- **Prose impact:** Character backgrounds, geopolitical contexts, and relationships updated to align with the canonical .1-SPY source of truth.
- **Scenes to review:** 001 to 039 (needs drift verification after new details integrated).

## [2026-12-08] SPY-main Archive Integration & Infra Sync
- **Scope (MINOR):** Repaired broken `[[007-Spy-Continue]]` backlinks across existing character sheets, standardized missing YAML frontmatter (`version`, `last-modified`), added missing canon characters (`Redacted.md` v1.0, `Rajan.md` v1.0), added `ideas/Shadow-Protocol-Archive.md` (v1.0), and bumped `007-Spy/index.md` (`1.0 → 1.1`) plus core `SPY-main` characters (`Subject-Alpha.md`, `Dr.-Sarah-Kumar.md`, `Colonel-Rajesh-Malhotra.md`, `Marshal-James-Bradley.md`, `Vincenzo-Torretti.md` `1.1 → 1.2`).
- **PROSE-SYNC Check:** Audited `prose/scenes/draft-scene-001-the-choice.md` (`version: 1.0 → 1.1`). All character updates are non-breaking link/frontmatter repairs consistent with Rajan's existing canonical naming and Alpha/Sarah's corridor beat; updated `infra-baseline` references to `1.2` cleanly.
