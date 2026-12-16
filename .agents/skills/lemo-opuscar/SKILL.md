---
name: lemo-opuscar
description: Direct and produce a short film made entirely in code using the local Lemo-Opuscar toolbox in a:/WRITE/ct/lemo-opuscar/ (99 styles plus custom styles in a:/WRITE/ct/my-styles/). Trigger with /lemo-opuscar or when asked for a code-driven film, explainer, animation, or custom style in Lemo-Opuscar.
---

# Lemo-Opuscar (Antigravity Windows Edition — `a:/WRITE/ct/`)

All styles, guides, and core rendering/audio tools live locally at **`LIB=a:/WRITE/ct/lemo-opuscar`**.

## Pinned Local Paths (Do Not Rely on Default `PATH`)

- **Library Root (`$LIB`):** `a:/WRITE/ct/lemo-opuscar`
- **Python 3.12 Virtual Environment:** `a:/WRITE/ct/lemo-opuscar/.venv/Scripts/python.exe` *(never invoke bare `python` — system default is Python 3.14, which breaks Kokoro TTS)*
- **FFmpeg 7+ (`9.1-full_build`):**
  - `a:/WRITE/ct/lemo-opuscar/bin/ffmpeg.exe` (source: `C:/Users/jxlee/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe`)
  - `a:/WRITE/ct/lemo-opuscar/bin/ffprobe.exe`
  *(Never fall back to `a:/WRITE/node_modules/ffmpeg-static/ffmpeg.exe` which is FFmpeg 6.1.1 and incompatible with two-pass `-14 LUFS` muxing.)*
- **Custom Styles Directory (`MY-STYLES.md` Override):** `a:/WRITE/ct/my-styles/` (`a:/WRITE/ct/my-styles/README.md`) — treat every `~/lemo-my-styles/` reference in `$LIB/AGENTS.md` and `$LIB/MY-STYLES.md` as `a:/WRITE/ct/my-styles/`.
- **Working Project Folder:** `a:/WRITE/ct/lemo-opuscar/projects/<slug>/` (holds `TREATMENT.md`, `script/`, `audio/`, `frames/`).
- **Final Deliverables:** Export finished films to `a:/WRITE/ct/renders/<slug>.mp4` and register them in `a:/WRITE/ct/manifest.json` (`type: "render"`) for Storypedia `/studio` preview.

## Workflow (Antigravity + Windows)

1. **Mandatory Pre-Read:** Before writing any code, read `$LIB/AGENTS.md`, `$LIB/DIRECTOR.md`, `$LIB/TECHNIQUE.md`, and the target `STYLE.md` (`$LIB/styles/<slug>/STYLE.md` or `a:/WRITE/ct/my-styles/<slug>/STYLE.md`) in full.
   - If the user wants to create, customize, or use a saved style, read `$LIB/MY-STYLES.md` and `a:/WRITE/ct/my-styles/README.md`, routing **all** `~/lemo-my-styles/` paths to `a:/WRITE/ct/my-styles/`.
   - For styles marked `✦` (`"needs": ["image-generation"]`), use Antigravity's `image-generator` subagent (or user-provided assets) instead of `core/image/gen_image.py` if no external image API key is configured.
2. **Running Tools (PowerShell 5.1 & Git Bash):**
   - Prepend the pinned `bin/` and `.venv/Scripts` dirs to `$env:PATH` for any command running `video.mjs` or `mux.sh`:
     `$env:PATH = "a:\WRITE\ct\lemo-opuscar\bin;a:\WRITE\ct\lemo-opuscar\.venv\Scripts;$env:PATH"`
   - Run Node renderers from `$LIB`:
     `Push-Location a:\WRITE\ct\lemo-opuscar; node core/render/still.mjs "<abs-project-dir>" 1.5 3; Pop-Location`
   - Run Python scripts with the Python 3.12 venv:
     `a:\WRITE\ct\lemo-opuscar\.venv\Scripts\python.exe a:\WRITE\ct\lemo-opuscar\core\tts\tts.py ...`
   - When invoking `$LIB/core/render/mux.sh` or `$LIB/tools/fetch.sh`, run via `"C:\Program Files\Git\bin\sh.exe"` with `/a/WRITE/ct/lemo-opuscar/bin` and `/a/WRITE/ct/lemo-opuscar/.venv/Scripts` prepended to `PATH`.
3. **Visual Frame Gate:** Render and inspect a single test frame (`frame_0001.png` or `stills/t_0.00.jpg` via `read_file`) before running a full frame-by-frame batch render.
4. **Swarm Concurrency Rules:**
   - Parallelize storyboarding (`script/`), TTS voiceover (`audio/voice/`), and music/SFX synthesis (`audio/music/`) across disjoint subfolders.
   - Run Chromium frame rendering (`frames/`) and FFmpeg muxing (`mux.sh` -> `ct/renders/`) sequentially on a single worker to prevent Windows file/port locks.
5. **Library Files in Film Pages:** Serve pages from `$LIB` (`core/render/serve.mjs` mounts `/@film/`), so HTML pages reference `/core/lib.js` and `/node_modules/three/...`.
6. **Delivery:** Follow `$LIB/DIRECTOR.md` §11 self-checks, export final `.mp4` to `a:/WRITE/ct/renders/<slug>.mp4`, and register it in `a:/WRITE/ct/manifest.json`.
