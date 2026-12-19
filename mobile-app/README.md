# Plant Patrol — Standalone Mobile Apps (Android APK & iOS IPA)

## 1. Android Standalone APK (`PlantPatrol.apk`)
- Built locally with **Capacitor 6 + Gradle + JDK 17** and bundled completely **offline** (`www/` is embedded inside the APK — no remote `server.url` dependency!).
- Download from the **App** tab on your **GitHub Pages** site (`https://pradynek.github.io/plant-patrol/`) or build locally below.
- To install on an Android phone: download `PlantPatrol.apk`, tap it, and allow "Install unknown apps" when prompted.
- To rebuild locally on Windows/macOS/Linux:
  ```bash
  cd mobile-app
  npm install
  npx cap sync android
  cd android && ./gradlew assembleDebug
  ```
  Output: `mobile-app/android/app/build/outputs/apk/debug/app-debug.apk`.

## 2. iOS Standalone IPA (`PlantPatrol.ipa`)
Apple strictly requires **macOS + Xcode** to compile `.ipa` archives — Windows cannot build a valid iOS binary locally. You have two clean options:

### Option A — Free Cloud Build via GitHub Actions (No Mac Needed!)
1. Push this project folder to a GitHub repository.
2. Open the **Actions** tab → run **Build Standalone Mobile Apps (iOS IPA & Android APK)** (also runs automatically on push to `main`).
3. Download the **`PlantPatrol-iOS-IPA`** artifact (`PlantPatrol.ipa`).
4. Sideload onto your iPhone using **Sideloadly**, **AltStore**, or **SideStore** (or re-sign with your Apple Developer account).

### Option B — Build on a Mac with Xcode
```bash
cd mobile-app
npm install
npx cap sync ios
npx cap open ios
```
Select your Apple Developer signing team and click **Product → Archive → Distribute App**.

## 3. Mobile Store Review Redirects
Open **Settings → Store Review Links** inside the app to paste your live **Apple App Store** and **Google Play Store** URLs once published. The **Reviews** tab automatically promotes those redirect buttons for mobile users while allowing in-website reviews anytime.
