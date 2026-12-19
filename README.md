# Plant Patrol — Spot It, Stop It

Apple-inspired AI plant detector, live geospatial danger map, verified Townspeople / Park Ranger / City Council alert service, customer Reviews tab (with mobile App Store / Google Play redirect), Light & Dark themes, custom nickname login profiles, ultra-smooth v6 performance, installable PWA, and **standalone Android APK / iOS Xcode project**.

## Open in Google Antigravity

1. Extract `plant-patrol.zip` so you have the `plant-patrol/` folder.
2. Open **Google Antigravity** → **Open Folder** → select `plant-patrol/`.
3. Preview locally:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```

## What's Included

- **Ultra-Smooth Performance:** Native Esri Dark Gray basemap tiles (zero CSS filter shader overhead), Google daylight street tiles, 640px WebP plant imagery (9× lighter than raw PNGs), zero `background-attachment: fixed`, GPU-only `transform`/`opacity` animations, and scoped Lucide icon updates.
- **Light / Dark / Auto Modes:** Switch anytime inside **Settings** (syncs UI & map tiles automatically).
- **Login & Custom Nicknames:** Pick your nickname, role, and botanical avatar badge; switch saved profiles anytime.
- **Reviews Tab:** Submit star ratings and written reviews directly in the website, filter/sort reviews, upvote helpful reviews, and optionally redirect mobile users to **Apple App Store** or **Google Play** (configurable in **Settings → Store Review Links**).
- **Gemini 2.5 Flash Vision Scanner:** Distinguishes harmless flowers, herbs, houseplants, and native wildflowers from invasive weeds and toxic species.
- **Townspeople, Park Rangers & City Council Alert Service:** Email/phone signup with **AI Identity & Residency Verification**, live searchable directory, CSV export, and automatic danger alert + passcode dispatch in the **Outbox** (plus browser notifications, one-tap `mailto:` / `sms:` launch buttons, and optional Webhook URL in Settings).
- **Standalone Mobile Apps:**
  - **`PlantPatrol.apk`** — Real offline-bundled Android APK compiled with Capacitor 6 + Gradle.
  - **`mobile-app/ios/`** — Complete standalone Capacitor iOS Xcode project + **`AppIcon-512@2x.png`** (`1024×1024`) + camera/location `Info.plist` permissions.
  - **`.github/workflows/build-ios-ipa.yml`** — 1-click free GitHub Actions `macos-latest` workflow that outputs `PlantPatrol.ipa`.
  - **PWA** — Installable right from Safari/Chrome via `manifest.json` + `sw.js`.

## Project Structure

- `index.html`, `index.css`, `app.js` — Main web & mobile UI.
- `manifest.json`, `sw.js` — Progressive Web App config & offline cache worker.
- `assets/` — Optimized WebP + SVG plant images, original PNGs, and generated app icons.
- `mobile-app/` — Standalone Capacitor Android & iOS native projects (see `mobile-app/README.md`).
- `.github/workflows/build-ios-ipa.yml` — Cloud builder for unsigned `PlantPatrol.ipa` & APK.
- `netlify.toml` — Netlify static hosting config.
