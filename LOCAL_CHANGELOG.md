# Local Changelog — School Management System

All meaningful changes applied on the `local-development` branches across the four project repositories are documented below.

---

## Phase 2: Backup, Git Protection & Branching

### 1. Original Config & Lockfile Backups
- **Path:** `C:\Projects\F12-SM-NEW\.local-backup\{backend,root-cms,user-cms,utl-cms}\`
- **Original Behaviour:** No Git repositories existed; only `.tar.gz` archives were present.
- **Problem Identified:** Direct edits without version control or backups risk irreversible changes.
- **Change Implemented:** Copied original `package.json`, `package-lock.json`, `next.config.mjs`, `postcss.config.*`, `tsconfig.json`, `.gitignore`, `app.js`, and `next-auth.d.ts` into `.local-backup/`.
- **Reason:** Safe rollback reference before modifying any files.
- **Validation:** Verified backup files exist.

### 2. `.gitignore` Hardening & Git Initialization (`local-development` branch)
- **Files Modified:** `.gitignore` in all 4 projects (`f12-sm`, `f12-sm-root-cms-sparkit`, `f12-sm-user-cms-sparkit`, `f12-sm-utilities-cms-sparkit`).
- **Original Behaviour:** `.env`, `credentials.json`, `*firebase-adminsdk*.json`, `*.key`, `cache/`, `uploads/`, `logs/` were not ignored; `root-cms` ignored `package-lock.json`.
- **Problem Identified:** Risk of committing production credentials/secrets or missing deterministic lockfile tracking.
- **Change Implemented:** Excluded all `.env*`, Firebase/credential files, `logs/`, `uploads/`, `cache/`, `tmp/`; removed `package-lock.json` from `root-cms/.gitignore`; initialized Git on `main` (0 secret files staged) and checked out `local-development` in all 4 projects.
- **Reason:** Safe local tracking and strict secret protection.
- **Validation:** `git status` and staged file verification confirmed zero secrets in Git history.

---

## Phase 3–4: Node/npm Alignment, Cleanup & Lockfiles

### 3. `.nvmrc` Specification & Stale `.next` Cleanup
- **Files Created:** `.nvmrc` (`24`) in workspace root and all 4 project roots.
- **Original Behaviour:** No `.nvmrc` present; stale `.next/` folders from Lightsail existed in all 3 CMS projects.
- **Problem Identified:** Stale Linux build artifacts and undocumented local Node runtime (`v24.18.1` / npm `11.16.0`).
- **Change Implemented:** Deleted stale `.next/` directories across all 3 CMS apps; created `.nvmrc` (`24`).
- **Reason:** Clean Windows local builds and documented LTS runtime.
- **Validation:** All 3 CMS apps built cleanly into fresh `.next/` outputs.

### 4. Cross-Platform `clean` Script
- **Files Modified:** `package.json` in `root-cms`, `user-cms`, `utl-cms`.
- **Original Behaviour:** `"clean": "rd /s /q .next"` (fails in PowerShell directly).
- **Problem Identified:** Shell-specific command not portable across PowerShell/Unix.
- **Change Implemented:** Updated to `node -e "require('fs').rmSync('.next',{recursive:true,force:true})"`.
- **Reason:** Cross-platform Windows PowerShell compatibility.
- **Validation:** Verified valid JSON and Node syntax.

### 5. Unused / Accidental Package Removal & Missing Explicit Dependency Repair
- **Files Modified:** `package.json` & `package-lock.json` in all 4 projects.
- **Original Behaviour:**
  - `f12-sm`: Included 12 unused packages (`@google-cloud/bigquery`, `csv-parser`, `custom-env`, `fontconfig`, `google-translate-api`, `googleapis`, `got`, `latest-version`, `mustache`, `path`, `pdfkit`, `readline`).
  - `root-cms`: Included accidental `npm` & `install`, plus unused `dayjs`, `xlsx-style`, `react-lottie`, `next-images`, obsolete `@types/next-auth` v3.
  - `user-cms` & `utl-cms`: Imported `axios` directly without declaring `"axios"` in `package.json` (relied on transitive hoisting); `user-cms` had unused `next-images` & `@types/next-auth`; `utl-cms` had unused `formik` & `react-router-dom`.
- **Problem Identified:** Bloated/failing installs and missing direct `axios` dependency once `@module-federation/nextjs-mf` upgraded.
- **Change Implemented:** Uninstalled verified-unused packages and added explicit `axios@^1.7.9` to `user-cms` and `utl-cms`.
- **Reason:** Clean, deterministic dependency trees.
- **Validation:** `tsc --noEmit` and `next build` passed on all 3 CMS apps.

---

## Phase 5 & 12: Backend Repair, Local Isolation & Service Substitutes

### 6. Exclusive `.env.local` Loading, `global.baseDir`, `/health`, and Local Uploads
- **File:** `f12-sm\f12-sm\app.js`
- **Original Behaviour:** `require('dotenv/config')` always loaded `.env` (pointing to production MongoDB Atlas, AWS, Firebase); `global.baseDir` was unset; no `/health` endpoint or `/uploads` static route existed.
- **Problem Identified:** Running backend locally would connect to production MongoDB/AWS/Firebase and lacked a health probe or local upload serving.
- **Change Implemented:** Loaded `.env.local` exclusively when present (never loading `.env` locally); initialized `global.baseDir = __dirname`; exposed `/uploads` statically in local mode; added `GET /health` endpoint; relaxed Helmet CORP (`cross-origin`) for local `/uploads` assets.
- **Reason:** Strict production isolation and local development support.
- **Validation:** `GET /health` returned `200` with `dbState: 1` and `localEnv: true`.

### 7. Backend Scripts
- **File:** `f12-sm\f12-sm\package.json`
- **Change Implemented:** Added `"start:local": "node app.js"` and `"dev": "nodemon app.js"` alongside existing scripts.
- **Validation:** Verified `node app.js` starts cleanly.

### 8. Firebase Admin, Notification, Email & Cache Windows/Local Guards
- **Files Modified:**
  - `f12-sm\f12-sm\modules\f12-node-user-app\utils\fb-notification.js`
  - `f12-sm\f12-sm\modules\f12-node-user-app\utils\notification-util.js`
  - `f12-sm\f12-sm\controllers\notification.js`
  - `f12-sm\f12-sm\modules\f12-node-organization-app\library\organization.js`
  - `f12-sm\f12-sm\modules\f12-node-user-app\utils\cache.js`
  - `f12-sm\f12-sm\cms\queue\sendNotification.js`
  - `f12-sm\f12-sm\cms\queue\studentImport.js`
- **Problem Identified:** `fb-notification.js` crashed if `SERVICE_ACCOUNT` pointed to non-prod placeholder; `notification-util.js`, `notification.js`, and `organization.js` could fire outbound SMS/SMTP/SparkPost calls; `cache.js` set `0o400` read-only bit on Windows; Bull queues hardcoded `127.0.0.1` without error listeners.
- **Change Implemented:** Guarded Firebase, WhatsApp/SMS, SMTP, and SparkPost when `IS_LOCAL_ENVIRONMENT === 'true'`; skipped `chmodSync` on `win32`; added env host/port and `.on('error')` listeners to Bull queues.
- **Validation:** Backend booted and ran login/CRUD/upload checks without touching external services.

### 9. Local File Upload Storage Fallback
- **Files Modified:** `f12-sm\f12-sm\modules\f12-node-user-app\utils\image-upload-service.js`, `f12-sm\f12-sm\controllers\index.js`
- **Original Behaviour:** Required AWS S3/CloudFront credentials for `uploadFileInParts`, `multiUploadFile`, `getSignedGetUrl`, `getSignedPutUrl`, `getSizeOfFile`, and `deleteFile`.
- **Change Implemented:** Added `IS_LOCAL_ENVIRONMENT === 'true'` disk storage under `f12-sm\f12-sm\uploads\` served at `http://localhost:3010/uploads/...`; made upload multer callbacks `async` and lazy-initialized `s3-upload-stream`.
- **Validation:** `POST /file/upload` saved PNG to disk and returned `http://localhost:3010/uploads/...` which served `200 OK`.

---

## Phase 6–11: Next.js, Module Federation, PostCSS, UI & Auth Fixes

### 10. Coordinated Next.js, Webpack, `enhanced-resolve`, and Module Federation Alignment
- **Files Modified:** `package.json`, `package-lock.json`, `next.config.mjs` in `root-cms`, `user-cms`, `utl-cms`.
- **Original Behaviour:** `next@14.2.3` (vulnerable), skewed `@module-federation/nextjs-mf` (`8.8.76` vs `8.4.11`) and `webpack` (`5.112.2` vs `5.94.0`); `user-cms`/`utl-cms` used default import `import mf from '@module-federation/nextjs-mf'`.
- **Problems Identified during Verification:**
  1. `@module-federation/nextjs-mf@8.9.4` and `8.8.76` pulled a Rolldown runtime (`_rolldown/runtime.mjs`) importing `node:module` into webpack client chunks (`UnhandledSchemeError`).
  2. `@module-federation/nextjs-mf@8.4.11` and `8.8.0` threw `originalExternals is not a function` with `next@14.2.35`.
  3. `enhanced-resolve@5.26.2`/`5.27.2` replaced `resolveContext.stack` `Set` with `StackEntry`, breaking Next's `OptionalPeerDependencyResolvePlugin` (`_resolveContext_stack.delete is not a function`).
- **Change Implemented:** Aligned all 3 CMS apps to `next@14.2.35`, `eslint-config-next@14.2.35`, `@module-federation/nextjs-mf@8.8.50`, `webpack@5.94.0`, `overrides: { "enhanced-resolve": "5.17.1" }`, `next-auth@4.24.15`, `@mui/material@^5.18.0`; standardized `import { NextFederationPlugin }` and added `next-auth` / `next-auth/react` singleton sharing.
- **Validation:** All 3 CMS apps built (`next build` exit 0), linted (`next lint` exit 0), and loaded remotes in Chromium (`200 OK`).

### 11. PostCSS Consolidation
- **Files Modified:** Removed `postcss.config.js` and updated `postcss.config.mjs` (`tailwindcss` + `autoprefixer`) in `root-cms`, `user-cms`, `utl-cms`.
- **Validation:** Verified Tailwind & MUI styles compiled cleanly across all builds and live browser check.

### 12. Windows Case-Sensitive Import Fix (`root-cms`)
- **Files Modified:** 18 files in `f12-sm-root-cms-sparkit\redux\slice\report\*.ts`
- **Original Behaviour:** Imported `@/network/api/authenticated/Report/...` while directory on disk is lowercase `report`.
- **Problem Identified:** `npx tsc --noEmit` failed with 11 `TS1261` casing errors on Windows.
- **Change Implemented:** Normalized imports to `@/network/api/authenticated/report/...`.
- **Validation:** `npx tsc --noEmit` exited `0`.

### 13. `@mui/joy` to `@mui/material` Migration (`root-cms`)
- **Files Modified:** `components/Profile/Profile.tsx`, `components/Profile/ProfileAction.tsx`, `package.json`.
- **Original Behaviour:** Imported beta `@mui/joy` (`AspectRatio`, `Box`, `Divider`, `FormControl`, `FormLabel`, `Input`, `IconButton`, `Stack`, `Typography`, `Card`, `CardActions`, `CardOverflow`) alongside `@mui/material` v5.
- **Change Implemented:** Migrated both components to `@mui/material` (`Card`, `TextField`, `InputAdornment`, `Box`, `Stack`, `Typography`, `Divider`, `IconButton`, `CardActions`) preserving layout/behavior, and uninstalled `@mui/joy`.
- **Validation:** `tsc --noEmit`, `next build`, and live browser `/profile` verification passed.

### 14. `react-beautiful-dnd` to `@hello-pangea/dnd` Migration (`root-cms`)
- **Files Modified:** `components/Enquiry/EnquiryBoard.tsx`, `components/Enquiry/Kanbanboard/CardItem.tsx`, `components/Shuffle/ShuffleBoard.tsx`, `components/Shuffle/ShuffleBoardList.tsx`, `components/Shuffle/ShuffleCard.tsx`, `package.json`.
- **Original Behaviour:** Used archived `react-beautiful-dnd@13.1.1`; `EnquiryBoard.tsx` mutated `boardData` in place inside `onDragEnd`.
- **Change Implemented:** Migrated imports to `@hello-pangea/dnd@18.0.1`, updated `EnquiryBoard.tsx` `onDragEnd` to shallow-clone column arrays cleanly, and uninstalled `react-beautiful-dnd` + `@types/react-beautiful-dnd`.
- **Validation:** `tsc --noEmit`, `next build`, and live browser drag-and-drop test on `/enquiry` passed.

### 15. NextAuth v4 Type & Server Route Cleanup
- **Files Modified:** `root-cms/pages/api/auth/[...nextauth].ts`, `user-cms/pages/api/auth/[...nextauth].ts`, `root-cms/next-auth.d.ts`, `root-cms/tsconfig.json`, `user-cms/tsconfig.json`.
- **Change Implemented:** Removed server-side `react-toastify` imports/calls in NextAuth API handlers; fixed `token.profileImageUrl` mapping (`user.profileImageUrl ?? user.im ?? ""`); removed `declare module 'next-auth/react'` workaround and `node_modules/next-auth/**/*.d.ts` from `tsconfig.json` after removing `@types/next-auth` v3.
- **Validation:** `tsc --noEmit` passed; NextAuth CSRF/Credentials login/session/logout passed in automated script and live browser.

---

## Phase 12 & 15: Local Datastores, Startup Scripts & Documentation

### 16. Local MongoDB/Redis Runner, Seeding, PowerShell Scripts & Health Check
- **Files Created:** `local-services/{package.json,start-datastores.js,seed-local-db.js,verify-backend.js,verify-integration.js}`, `.env.local` & `.env.example` (all 4 apps), `start-datastores.ps1`, `start-backend.ps1`, `start-utilities-cms.ps1`, `start-user-cms.ps1`, `start-main-cms.ps1`, `start-all.ps1`, `stop-all.ps1`, `health-check.ps1`, and 10 Markdown guides.
- **Validation:** Verified `start-all.ps1` (`dev` mode), `health-check.ps1` (9/9 UP), `verify-integration.js` (21/21 PASS), live browser suite (PASS), and `stop-all.ps1` (clean shutdown).

---

## Phase 17 (PDF Compatibility Resolution): Next.js 16.5.1, React 19.3.1, MF 2.0, MUI v6, ESLint 9 & Library Consolidation

### 17. Module Federation 2.0 Migration (`@module-federation/enhanced@2.9.7`)
- **Files Created/Modified:**
  - `utl-cms`: `mf.config.cjs`, `next.config.mjs`, `.gitignore`, `package.json`, `package-lock.json`
  - `user-cms`: `mf.config.cjs`, `lib/mfRuntime.ts`, `next.config.mjs`, `.gitignore`, `package.json`, `package-lock.json`, 12 `components/RemoteService/*.ts`
  - `root-cms`: `lib/mfRuntime.ts`, `next.config.mjs`, `package.json`, `package-lock.json`, 19 `components/RemoteService/*.ts`
- **Problem Identified:** Deprecated `@module-federation/nextjs-mf` depended on `NEXT_PRIVATE_LOCAL_WEBPACK=true`, blocked Next.js 15/16 and React 19 upgrades, and required an `enhanced-resolve` lock override.
- **Change Implemented:** Removed `@module-federation/nextjs-mf`, `NEXT_PRIVATE_LOCAL_WEBPACK=true`, and the `enhanced-resolve` override; configured `mf.config.cjs` in both remotes to emit `public/mf/remoteEntry.js` via `webpack` + `@module-federation/enhanced/webpack` with CORS headers on `/mf/:path*` and shared singletons (`react`, `react-dom`, `next/*`, `next-auth*`, `@mui/material`, `@emotion/*`, `react-toastify`, `axios`), consumed via `@module-federation/enhanced/runtime` in `lib/mfRuntime.ts`.
- **Validation:** `:3002/mf/remoteEntry.js` and `:3003/mf/remoteEntry.js` load with `200 OK`, CORS `*`, and render `user/Login`, `user/StaffList`, and `utl/UtlDrawer` in Chromium.

### 18. Full Next.js `16.5.1` (Turbopack), React `19.3.1`, MUI `6.5.0`, ESLint `9` Upgrade & React 19 Fixes
- **Files Modified:**
  - `package.json`, `package-lock.json`, `eslint.config.mjs` (replacing `.eslintrc.json`) in all 3 CMS apps.
  - `utl-cms`: `components/UtlSearch.tsx`, `components/UtlImageUpload.tsx`, `components/UtlDrawer.tsx` (React 19 Compiler ESLint cleanups).
  - `user-cms`: `components/RoleManagement/{RoleForm,RoleView}.tsx`, `components/School/SchoolForm.tsx`, `components/Staff/View/PersonalDetails.tsx`, `components/Utilities/ImageUpload.tsx` (React 19 hooks/state fixes).
  - `root-cms`: `components/Utilities/LottiePlayer.tsx` (`lottie-react` v3 `src` wrapper across 7 files), `styles/globals.css` + `pages/_app.tsx` (moved `react-image-gallery` CSS import for Turbopack CSS spec compliance), `ClassWorkForm.tsx` & `StudyMaterialForm.tsx` (removed stale Next 14 `tree` import), and 22 component files updated cleanly to resolve all React 19 ESLint (`react-hooks/set-state-in-effect`, `react-hooks/purity`, declare-before-use) errors.
- **Validation:** `npx tsc --noEmit` (`0`), `npm run lint` (`0` errors across all 3 CMS), and `npm run build` (`0`, Turbopack + MF 2.0) all passed.

### 19. Single Date (`moment`) & Excel (`exceljs`) Library Standardization (`root-cms`)
- **Files Created/Modified:** `lib/excelExport.ts`, `components/Dashboard/DashboardBarChart.tsx`, `redux/slice/onboarding/onboardingExportViewSlice.ts`, `components/Payment/Report/ReportPayment.tsx`, `package.json`, `package-lock.json`.
- **Change Implemented:** Migrated `DashboardBarChart.tsx` from `date-fns` to `moment`; replaced `xlsx` exports in `onboardingExportViewSlice.ts` and `ReportPayment.tsx` with `lib/excelExport.ts` using `exceljs`; uninstalled `date-fns` and `xlsx`.
- **Validation:** `tsc --noEmit`, `npm run lint`, and `npm run build` passed.

### 20. Windows Hidden Launcher, Hydration DOM Fix & Startup Scripts
- **Files Created/Modified:** `local-services/spawn-hidden.ps1`, `local-services/verify-integration.js`, `start-datastores.ps1`, `start-backend.ps1`, `start-utilities-cms.ps1`, `start-user-cms.ps1`, `start-main-cms.ps1`, `stop-all.ps1`, `health-check.ps1`, plus `<TablePagination component="div">` across 55 list components in `root-cms` and `user-cms`.
- **Change Implemented:** Switched PowerShell background launches to `spawn-hidden.ps1` (`CreateProcessW` with `CREATE_NO_WINDOW` and `NUL` `stdin` so Windows 11 opens zero blank Windows Terminal windows), added `component="div"` to `<TablePagination>` rendered inside `<div>` containers, updated readiness/health checks for `/mf/remoteEntry.js` and `build:mf`, and updated `stop-all.ps1` to kill tracked PID trees via `taskkill /PID <pid> /T /F`.
- **Validation:** Verified `tsc`/`eslint`/`next build` (`0` errors), `verify-integration.js` (21/21 PASS), `start-all.ps1 -Mode dev` + `health-check.ps1` (9/9 UP), Chromium E2E test suite (`0` hydration/console errors on `/`, `/staff`, `/student`, `/enquiry`, `/profile`), and `stop-all.ps1` (clean shutdown).

### 21. User CMS Standalone Auth/Session Guards, Utilities Status View & NextAuth Localhost Isolation
- **Files Modified:**
  - `user-cms`: `components/auth/withAuth.tsx` (re-enabled auth redirects to `/auth/login`), `pages/{teacher,gurdian}/index.tsx` (`session?.oi` -> `session?.orgId`), `components/{Teacher/TeacherList,Staff/StaffList,Gurdian/GurdianList,RoleManagement/RolesList,School/SchoolList}.tsx` (skip API calls until `accessToken` exists), `components/Login.tsx` (`defaultValues`), `pages/index.tsx` (remote status card), `pages/api/auth/[...nextauth].ts` (safe `redirect` parser preventing `http://localhost:3002http://localhost:3000/` and isolated local cookies `f12-user.*` on `:3002`).
  - `utl-cms`: `pages/index.tsx` (replaced empty `<></>` with Utilities CMS remote status & 16-module directory).
  - `root-cms`: `pages/api/auth/[...nextauth].ts` (safe `redirect` parser preventing cross-port callback URL concatenation), `redux/slice/report/employeeReport.ts` (call `api.input(limit, page)` before `api.fetch(session)`), `components/Report/Employee/EmployeeReport.tsx` (`key={row.id ?? row.uniqueId ?? index}`).
- **Validation:** All 3 CMS apps pass `tsc`, `eslint` (`0` errors), and `next build`; live Chromium verification passed across `http://localhost:3003/`, `http://localhost:3002/teacher` (unauthenticated redirect + authenticated table), `http://localhost:3000/teacher`, and `http://localhost:3000/report/employee` (including `.xlsx` download).
