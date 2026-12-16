# Lemo-Opuscar Windows, Hydrogen & Swarm Execution Rules

1. **Mandatory Pre-Read:** Before writing any Lemo-Opuscar rendering code, read `a:\WRITE\ct\lemo-opuscar\DIRECTOR.md`, `a:\WRITE\ct\lemo-opuscar\TECHNIQUE.md`, and the target `STYLE.md` in full (plus `MY-STYLES.md` and `a:\WRITE\ct\my-styles\README.md` when working with custom styles).
2. **Pinned Runtimes (Windows PowerShell 5.1):**
   - **Python 3.12 (never bare `python` 3.14):** `a:\WRITE\ct\lemo-opuscar\.venv\Scripts\python.exe` (base interpreter: `A:\vsc\Python\python.exe`).
   - **FFmpeg 7+ (`9.1-full_build`, never `node_modules\ffmpeg-static` 6.1.1):**
     - `a:\WRITE\ct\lemo-opuscar\bin\ffmpeg.exe`
     - `a:\WRITE\ct\lemo-opuscar\bin\ffprobe.exe`
     - Source WinGet package: `C:\Users\jxlee\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\`
   - **PowerShell 5.1 Syntax:** Use `;` and check `$LASTEXITCODE` (never `&&` or `||`). Use forward slashes `/` or escaped backslashes `\\` in scripts. Before calling `video.mjs` or `mux.sh`, prepend both pinned dirs to `$env:PATH` for that command:
     `$env:PATH = "a:\WRITE\ct\lemo-opuscar\bin;a:\WRITE\ct\lemo-opuscar\.venv\Scripts;$env:PATH"`
3. **Custom Styles Routing (`MY-STYLES.md`):** Route all `~/lemo-my-styles/` paths to `a:/WRITE/ct/my-styles/`. Never write custom styles inside `ct/lemo-opuscar/styles/`.
4. **Swarm Concurrency (Prevent Windows File & Port Locks):**
   - **Parallelizable:** Storyboarding (`projects/<slug>/script/`), Kokoro TTS (`projects/<slug>/audio/voice/`), and music/SFX synthesis (`projects/<slug>/audio/music/`) on disjoint folders.
   - **Sequential Single-Worker Only:** Headless Chromium frame rendering (`frames/`) and FFmpeg muxing (`mux.sh` -> `ct/renders/`).
5. **Visual Gate:** Always render and inspect a single PNG test frame (`frame_0001.png` via `read_file`) before launching a full batch render.
6. **Storypedia Separation:** Keep `ct/lemo-opuscar/` and `ct/my-styles/` excluded from `story-wiki/scripts/build-wiki.mjs` (`SKIP_DIRS`). Export finished Lemo-Opuscar `.mp4` films to `ct/renders/` and register them in `ct/manifest.json` (`type: "render"`).
