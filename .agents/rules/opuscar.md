# Antigravity Rule: Lemo-Opuscar in `ct/`

When working on Lemo-Opuscar code-driven films or styles under `a:\WRITE\ct`:

1. Read `a:\WRITE\ct\GEMINI.md` and `a:\WRITE\.agents\skills\lemo-opuscar\SKILL.md` first.
2. Read `a:\WRITE\ct\lemo-opuscar\DIRECTOR.md`, `a:\WRITE\ct\lemo-opuscar\TECHNIQUE.md`, and the chosen `STYLE.md` in full before writing rendering code.
3. Always use `a:\WRITE\ct\lemo-opuscar\.venv\Scripts\python.exe` (Python 3.12) and `a:\WRITE\ct\lemo-opuscar\bin\ffmpeg.exe` / `ffprobe.exe` (FFmpeg 9.1). Never use system `python` (3.14) or `node_modules\ffmpeg-static` (6.1.1).
4. Route all `~/lemo-my-styles/` (`MY-STYLES.md`) custom style reads and saves to `a:/WRITE/ct/my-styles/`.
5. Render and visually inspect `frame_0001.png` before running any batch frame render, and keep Chromium rendering + FFmpeg muxing sequential on a single worker.
