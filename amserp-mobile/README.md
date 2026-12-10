# AMSERP 2.0 Mobile App (Flutter — Android & iOS)

Native phone-first mobile application built with **Flutter 3.50.1** specifically for **Teachers** and **Guardians (Parents)** — replacing the shrunk PC web portal view with tailored mobile navigation, cards, and interactive school workflows connected directly to the live Railway backend (`https://amserp-backend-production.up.railway.app`).

## Roles & Features

### Teacher Mobile App (`or: TEACHER`)
- **Home:** Assigned classes/divisions (`Grade 1 - A`), student/subject/notice counts, quick action tiles, recent notices.
- **Attendance:** Date picker, `All Present` button, per-student `P` / `A` / `L` toggles, one-tap submit (`POST /spark-sm/mark-attendance`).
- **Diary:** Segmented tabs for **Homework**, **Classwork**, and **Notices** with `+ Add` bottom sheets to publish directly to the division.
- **Students & Profile:** Searchable division student directory + teacher profile & logout.

### Guardian Mobile App (`or: PARENT`)
- **Home:** Ward profile banner with multi-child switcher, quick stats (`Homework`, `Classwork`, `Attendance %`, `Fee Balance`), recent notices.
- **Diary:** Segmented tabs for **Homework**, **Classwork**, **Notices**, and **Study Materials**.
- **Attendance:** Month switcher (`<` / `>`), `Present` / `Late` / `Absent` counts, daily attendance list.
- **Fees & Info:** Fee summary (`Total`, `Paid`, `Discount`, `Fine`, `Balance Due`), payment receipts, student details, and logout.

## Build Android APK

```powershell
cd amserp-mobile
flutter pub get
flutter build apk --debug
```

Pre-built APK location: `amserp-mobile/dist/AMSERP-2.0.apk`.

## Build iOS App / IPA (macOS + Xcode required)

The native iOS Xcode project is pre-generated under `amserp-mobile/ios/Runner.xcworkspace`. On macOS with Xcode & CocoaPods installed:

```bash
cd amserp-mobile
flutter pub get
flutter build ipa
```
