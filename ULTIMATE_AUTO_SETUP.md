# Ultimate Studio Upgrade — Zero-PC Daily Factory

`whatif-studio-cloud` ko upgrade kar diya gaya hai bina purane Shorts pipeline (`render.yml` / `engine/`) ko tode:

## Kya Naya Juda Hai
1. **`engine_ultimate/`** — Flagship **`what-if-ultimate-studio`** engine (`#210063` 2% outline, painted 3D world, bokeh DOF, dust-puff bursts, optimized `stage.ts`).
2. **`scripts/build_episode_ultimate.mjs`** — Aapke **`WhatIf_Studio/queue/`** folder ke exact format (`vo.mp3` / `vo.wav` + `meta.json`) ko seedha read karke complete `film.ts` banata hai.
3. **`.github/workflows/render_ultimate.yml`** — **20 parallel cloud shards (`--scale=0.5`, `--gl=swangle`) + cloud-only `stitch` job + `-14 LUFS` audio mux → single `MASTER.mp4` artifact** (zero PC on!).

## Activate Karne ke 2 Steps
1. `C:\Users\WINDOWS\.gemini\antigravity\scratch\whatif-studio-cloud` ko push karein:
   ```powershell
   git add engine_ultimate scripts/build_episode_ultimate.mjs .github/workflows/render_ultimate.yml ULTIMATE_AUTO_SETUP.md
   git commit -m "Add what-if-ultimate-studio cloud factory alongside existing Shorts pipeline"
   git push origin main
   ```
2. GitHub Actions mein **"WhatIf Ultimate Studio — Daily Zero-PC Cloud Render"** manually trigger karein (ya Apps Script mein event type `new-episode-ultimate` set karein).

*(Note: Purane Shorts pipeline `render.yml` aur `history_whatif.json` ko 100% untouched rakha gaya hai.)*
