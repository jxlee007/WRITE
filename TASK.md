# CURRENT PIPELINE STAGE: [2: Three.js Grey Box]

## ACTIVE TASKS FOR BUILDER (ANTIGRAVITY)
- [x] **Target File:** `ct/scenes/scene_01_greybox.js` | **Action:** Initialize generic Three.js grey-box staging rig (composite hero blocking figure, architectural monoliths, camera dolly track) and register in `ct/manifest.json`.
- [ ] **Target File:** `ct/scenes/scene_02_corridor_blocking.js` | **Action:** Create Three.js grey-box corridor blocking scene with camera dolly from `[0, 2.2, 11]` to `[0, 1.8, 3]`, 5s duration, and register in `ct/manifest.json`.
- [ ] **Target File:** `ct/assets/char_hero_turnaround.png` | **Action:** Generate orthographic character turnaround sheet via Higgsfield MCP using prompt `HW-02` in `ct/specs/prompts.md` and register in `ct/manifest.json`.
- [ ] **Target File:** `ct/renders/sh01_establishing_preview.mp4` | **Action:** Capture 4s HyperFrames grey-box pass from `ct/scenes/scene_01_greybox.js`, normalize to 24fps H.264 via FFmpeg, and register in `ct/manifest.json`.

## DIRECTOR REVIEW NOTES (AI STUDIO)
- Starter grey-box stage (`scene_01_greybox.js`) is live and bridged to Storypedia Studio via `ct/manifest.json`.
- Camera coordinates in `ct/shot_list.json` (`SH-01` through `SH-03`) are calibrated to the 12m × 12m stage grid (1 unit = 1 meter, bottom-center Y=0 pivot).
- Acceptance criteria for next Builder pass: keep every new scene self-contained inside `ct/scenes/`, never modify Storypedia React files, and append every generated output to `ct/manifest.json` with `id`, `title`, `type`, `path`, `storySlug`, and `updatedAt`.
