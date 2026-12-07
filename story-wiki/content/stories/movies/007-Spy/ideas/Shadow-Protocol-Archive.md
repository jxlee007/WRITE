---
layout: default
title: "Shadow Protocol Interactive Archive"
version: 1.0
last-modified: 2026-12-08
---
# Shadow Protocol Interactive Archive

> Canonical archive record bridging the legacy Astro prototype (*Shades of the Shadows / Shadow Protocol*) and Storypedia's native React `/dossier` portal.

## Overview

The *Shadow Protocol* concept reimagines [[007-Spy]] as a non-linear digital intelligence dossier rather than a linear chapter list. Readers inspect declassified case files, cross-reference recurring motifs, toggle black-bar redactions, and jump directly between forensic evidence and full treatment scenes.

## Core Interactive Mechanics (Ported to Storypedia `/dossier`)

- **31 Structured Case Files (`01a`–`06h`):** Spanning three operational decades (`2000s`, `2010s`, `2020s`) and all five story acts (`ARC 01`–`ARC 05`), including quotes, mission summaries, tagged evidence cards, storyboard keyframe timestamps (`0:00`–`0:24`), color-grading notes, and connected case links.
- **39 Non-Linear Story Nodes (`S01`–`S39`):** Derived from `spy-story.json`, tagging POV notes (`Protagonist` / `Sarah` / `Malhotra`), interactive artifact prompts (`Photo Album A01`, Nokia 2G contact log, CCTV blackout logs), and global UI guidelines.
- **Hover-to-Unredact & Cipher Scramble (`DecryptedText`):** Inline `[[classified]]` bars reveal censored intelligence on hover, focus, or click alongside monospace cipher scramble reveals.
- **12-Operative Roster Modal:** Displays ASCII-art portraits and dossier metrics for the 6 core *Shadow Protocol* profiles ([[Subject-Alpha]], [[Dr.-Sarah-Kumar]], [[Colonel-Rajesh-Malhotra]], [[Marshal-James-Bradley]], [[Vincenzo-Torretti]], [[Redacted]]) alongside the expanded *Spy Continue* cast ([[Zafar]], [[Blind-Superior]], [[Villain-Pawha]], [[Pawhas-Daughter]], [[Poor-Cleaner]], and [[Rajan]]).
- **Recurring Motifs:** Tracks **₹80 Lakhs / "80"** (staged US bail bond, hidden case thread) and the Nokia 2G satellite uplink connecting American prison block riots to Mumbai and offshore flights.

## Archival Provenance & Cleanup

* **Active Visual Assets:** Copied into `assets/spy/images/` (`c6138875-a9c0-4dab-a7f1-66a261c7671e.png`, `e5e860df-ec8c-4f00-bd55-e089ac3cabee.jpg`, `character-placeholder.png`).
* **Retired Prototype Sources:** Legacy Astro pages, `cases.json`, `characters.json`, `spy-story.json`, `ST-plan.md`, `SPY-GAME-HTML`, and `canva-exps` are preserved offline under `assets/spy/archive/` (excluded from generated web builds).
* **Excluded Placeholders:** `films.json` (*Shadow Protocol: Lorem Initiation*) and `timeline.json` (*Operation Lorem Alpha*) were deliberately omitted from Storypedia runtime data in favor of canonical `cases.json` decade/arc metadata.

## Associated Pages
- [[007-Spy]]
- [[Subject-Alpha]]
- [[Dr.-Sarah-Kumar]]
- [[Colonel-Rajesh-Malhotra]]
- [[Marshal-James-Bradley]]
- [[Vincenzo-Torretti]]
- [[Redacted]]
- [[Rajan]]
