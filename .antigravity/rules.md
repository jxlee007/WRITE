# Antigravity Builder Rules

These rules govern Builder execution in the `a:\WRITE` dual-agent visual pipeline (`ct/` -> Storypedia):

1. **Pull Before Work:** Run `git pull --rebase origin main` before starting work whenever the remote is reachable.
2. **HyperFrames Skill & Seekable Contract:** Install and follow the HeyGen HyperFrames agent skill (`npx skills add heygen-com/hyperframes`). Every Three.js animatic in `ct/scenes/` MUST be 100% deterministic via `seek(timeSec, outCamPos, outCamTarget, outFov)` and compatible with `hf-seek` timeline events—never rely on wall-clock `Date.now()` or `clock.getDelta()` for beat timing.
3. **Semantic Color-Coding & Articulated Silhouettes:** Never build monochrome grey-box monoliths for story animatics. Every character, threat, ally, and hero prop must be an articulated multi-part silhouette using the mandatory semantic palette (`Protagonist #00E5FF`, `Threat/Drones #FF2E4C`, `Ally #FACC15`, `Hero Props #F59E0B`, `Crowd #64748B`, `Architecture #1E2532`) so HappyWan cleanly separates subjects across cuts.
4. **1-Worker-Per-File `/swarm` Isolation:** Each `/swarm` worker owns strictly disjoint files. Never let two workers edit the same file concurrently.
5. **Mandatory Visual Frame Verification Gate:** Before marking ANY Three.js scene `[x]` in `TASK.md`, run the Playwright verifier worker (`npm run verify:frames -- --scene <scene-id>`) to capture Start/Mid/End keyframes into `ct/renders/<scene-id>_contact_sheet.png` and register it in `ct/manifest.json` so AI Studio (Director) can visually critique framing and fix awkward angles.
6. **Manifest Discipline:** Update `ct/manifest.json` after every new or updated scene (`ct/scenes/`), reference asset (`ct/assets/`), contact sheet, or video render (`ct/renders/`).
7. **Local Sub-Task Commits & Single Push:** Commit locally per completed sub-task (`swarm(ct): <brief summary>`), and push to `origin/main` once after visual verification and build checks pass.
8. **Lemo-Opuscar Toolbox (`ct/lemo-opuscar/` & `ct/my-styles/`):** When producing code-driven films via `/lemo-opuscar`, follow `ct/GEMINI.md` and `.agents/skills/lemo-opuscar/SKILL.md` (pin Python 3.12 `.venv`, FFmpeg 9.1 in `ct/lemo-opuscar/bin/`, route `MY-STYLES.md` to `a:/WRITE/ct/my-styles/`, inspect `frame_0001.png` first, and serialize render/mux workers).
