# AMSERP 2.0 Mobile App (Android & iOS)

Capacitor 6.2.4 wrapper for the live **AMSERP 2.0 School Management System** (`https://amserp-root-cms.vercel.app`).

- **App ID:** `com.sparkit.amserp`
- **App Name:** `AMSERP 2.0`
- **Target Live URL:** `https://amserp-root-cms.vercel.app`
- **Allowed Navigation Origins:**
  - `amserp-root-cms.vercel.app`
  - `amserp-user-cms.vercel.app`
  - `amserp-utl-cms.vercel.app`
  - `amserp-backend-production.up.railway.app`

## Build Android APK (Windows / macOS / Linux)

Prerequisites: Node.js 24, JDK 17, Android SDK (`ANDROID_HOME`).

```powershell
cd amserp-mobile
npm install
npm run build:apk
```

Output APK: `amserp-mobile/dist/AMSERP-2.0-debug.apk` (also generated under `android/app/build/outputs/apk/debug/app-debug.apk`).

## Build iOS App / IPA (macOS + Xcode required)

The Capacitor iOS Xcode project is pre-generated under `amserp-mobile/ios/App/`.
On a Mac with Xcode and CocoaPods installed:

```bash
cd amserp-mobile
npm install
npm run sync:ios
cd ios/App
pod install
open App.xcworkspace
```

Select your Apple Developer signing team in Xcode and choose **Product → Archive** to distribute or export an `.ipa`.
