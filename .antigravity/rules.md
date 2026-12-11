# Antigravity Builder Rules

These rules govern Builder execution in the `a:\WRITE` dual-agent visual pipeline (`ct/` -> Storypedia):

1. **Pull Before Work:** Run `git pull --rebase origin main` before starting work whenever the remote is reachable.
2. **1-Worker-Per-File `/swarm` Isolation:** Each `/swarm` worker owns strictly disjoint files. Never let two workers edit the same file concurrently.
3. **Manifest Discipline:** Update `ct/manifest.json` after every new or updated scene (`ct/scenes/`), reference asset (`ct/assets/`), or video render (`ct/renders/`).
4. **Local Sub-Task Commits:** Commit changes locally per completed sub-task with a clear commit message (e.g., `swarm(ct): <brief summary>`).
5. **Single Push After Verification:** Do NOT push intermediate commits. Push to `origin/main` only once after Phase verification passes.
