# Plant Patrol — Secure Backend Gemini Proxy (Cloudflare Worker)

Never embed `GEMINI_API_KEY` inside client-side `app.js`, GitHub Pages, `PlantPatrol.apk`, or `PlantPatrol.ipa` — anyone can inspect static JS or unpack a mobile app and steal the key.

This Worker keeps `GEMINI_API_KEY` **100% private on the server** (synced directly from your **GitHub Secret `GEMINI_API_KEY`** via `.github/workflows/deploy-worker.yml`, or via `wrangler secret put GEMINI_API_KEY`).

## Quick Deploy (Free Cloudflare Workers Tier)

1. Install Wrangler: `npm install -g wrangler`
2. From `server/`:
   ```bash
   wrangler login
   wrangler secret put GEMINI_API_KEY   # paste your NEW rotated key from Google AI Studio
   wrangler deploy
   ```
3. Copy the Worker URL (`https://plant-patrol-ai.<your-subdomain>.workers.dev`).
4. In your GitHub repo → **Settings → Secrets and variables → Actions**:
   - Add **Secret** `GEMINI_API_KEY` (your rotated Gemini key — kept strictly server-side!).
   - Add **Secret** `CLOUDFLARE_API_TOKEN` & **Variable** `CLOUDFLARE_ACCOUNT_ID` (for automatic Worker deploys).
   - Add **Variable** `AI_PROXY_URL` = your Worker URL (public URL only, NOT a key!).
   - `.github/workflows/deploy-pages.yml` writes `AI_PROXY_URL` into `config.js` when deploying GitHub Pages.
