# CURRENT PIPELINE STAGE: [2: Three.js Grey Box]

## ACTIVE TASKS FOR BUILDER (ANTIGRAVITY)
- [x] **Target File:** `ct/scenes/civil_pilot_animatic.js` | **Action:** Build 18.5s, 7-cut deterministic seekable (`seek(timeSec)`) *Civil Ser-vant* pilot animatic ("Transit Hub Encounter") with semantic color-coded articulated silhouettes (`#00E5FF` Awakened, `#FF2E4C` AAA Triplet Drones, `#FACC15` Craze, `#F59E0B` Hero Props) and register in `ct/manifest.json`.
- [ ] **Target File:** `ct/renders/civil-pilot-animatic_contact_sheet.png` | **Action:** Install HyperFrames skill (`npx skills add heygen-com/hyperframes`), run `npm run verify:frames -- --scene civil-pilot-animatic`, commit the 21-frame Start/Mid/End contact sheet, and register in `ct/manifest.json` for Director framing critique.
- [ ] **Target File:** `ct/assets/civil_awakened_turnaround.png` | **Action:** Generate orthographic turnaround reference sheet for **The Awakened** via Higgsfield MCP using `HW-01`/`HW-03` cues in `ct/specs/prompts.md` and register in `ct/manifest.json` with `storySlug: "civil-ser-vant"`.
- [ ] **Target File:** `ct/assets/civil_craze_turnaround.png` | **Action:** Generate orthographic turnaround reference sheet for **Craze (Badge 007)** via Higgsfield MCP using `HW-05`/`HW-06` cues in `ct/specs/prompts.md` and register in `ct/manifest.json` with `storySlug: "civil-ser-vant"`.
- [ ] **Target File:** `ct/renders/civil_pilot_animatic_24fps.mp4` | **Action:** After Director signs off on `civil-pilot-animatic_contact_sheet.png`, render the 18.5s 7-cut blocking animatic via HyperFrames (`hf-seek`) + FFmpeg (1920x1080, 24fps H.264) and register in `ct/manifest.json` for HappyWan Stage 4 conditioning.

## DIRECTOR REVIEW NOTES (AI STUDIO)
- Upgraded from the single static grey-box rig to the canon 18.5s, 7-cut *Civil Ser-vant* pilot animatic (`SH-01` through `SH-07`) grounded in `SB-PILOT.md` ("Transit Hub Encounter").
- Mandatory semantic palette enforced across all cuts: Cyan (`#00E5FF`) = The Awakened, Crimson (`#FF2E4C`) = AAA Triplet Patrol Drones & Scanner Cones, Gold (`#FACC15`) = Craze, Amber (`#F59E0B`) = Service Door / Transit Kiosk / Bench, Slate (`#64748B`) = Platform Crowd, Deep Graphite (`#1E2532`) = Upstack Transit Hub.
- Visual Verification Gate active: Do NOT render the final MP4 or mark framing final until `ct/renders/civil-pilot-animatic_contact_sheet.png` is captured (via Playwright CLI or Storypedia Studio's in-browser Contact Sheet button) and reviewed for camera clearances on `SH-04` (drone gap leap) and `SH-06` (two-shot nod).
