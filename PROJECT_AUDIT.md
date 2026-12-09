# Project Audit Report — School Management System (Local Stabilization)

**Workspace:** `C:\Projects\F12-SM-NEW`  
**Audit Date:** 2026-12-08  
**Scope:** Complete inspection of all four applications extracted from AWS Lightsail archives (`.tar.gz` present in workspace root).  
**Production Safety:** No production services, databases, or AWS resources were contacted or modified.

---

## 1. System Architecture Overview

The system is a 4-service **School Management System** consisting of one Node.js/Express monolithic-modular backend and three Next.js (Pages Router) frontend applications connected via **Webpack 5 Module Federation** (`@module-federation/nextjs-mf`).

| # | Service | Path | Role | Runtime / Framework | Port |
|---|---------|------|------|---------------------|------|
| 1 | **Backend API** (`f12-node`) | `f12-sm\f12-sm` | REST API, Auth, Queues, Cron | Node.js + Express 4 + Mongoose 8 | `3010` (default in `app.js` & `dockerfile`) |
| 2 | **Main CMS** (`spark-sm-user`) | `f12-sm-root-cms-sparkit\f12-sm-root-cms-sparkit` | **Module Federation Host** (`host`) | Next.js 14.2.3 + React 18 (Pages Router) | `3000` (`next dev` default; `dockerfile` had copy-pasted `EXPOSE 3002`) |
| 3 | **User CMS** (`spark-sm`) | `f12-sm-user-cms-sparkit\f12-sm-user-cms-sparkit` | **MF Remote + Sub-Host** (`user`) | Next.js 14.2.3 + React 18 (Pages Router) | `3002` (`next dev -p 3002`) |
| 4 | **Utilities CMS** (`spark-sm-utilities`) | `f12-sm-utilities-cms-sparkit\f12-sm-utilities-cms-sparkit` | **MF Remote** (`utl`) | Next.js 14.2.3 + React 18 (Pages Router) | `3003` (`next dev -p 3003`) |

### Service Topology

```mermaid
flowchart LR
  Browser["Browser (http://localhost:3000)"] --> Root["Main CMS (Host: host @ :3000)"]
  Root -- "MF remote: user (user@:3002)" --> User["User CMS (Remote: user @ :3002)"]
  Root -- "MF remote: utl (utl@:3003)" --> Utl["Utilities CMS (Remote: utl @ :3003)"]
  User -- "MF remote: utl (utl@:3003)" --> Utl
  Root -- "Axios / NextAuth -> APIURL" --> Backend["Backend API (:3010)"]
  User -- "Axios / NextAuth -> APIURL" --> Backend
  Backend --> Mongo["MongoDB (Mongoose 8)"]
  Backend --> Redis["Redis (:6379, Bull & Cache)"]
```

---

## 2. Module Federation Contract Map

### Host: `f12-sm-root-cms-sparkit` (`name: "host"`)
- **Config:** `next.config.mjs`
- **Remotes consumed:**
  - `user`: `` `user@${process.env.USER}_next/static/${isServer ? 'ssr' : 'chunks'}/remoteEntry.js` ``
  - `utl`: `` `utl@${process.env.UTL}_next/static/${isServer ? 'ssr' : 'chunks'}/remoteEntry.js` ``
  - *Note:* `USER` and `UTL` environment variables **must include a trailing slash** (e.g., `http://localhost:3002/` and `http://localhost:3003/`).
- **19 Remote Wrappers in `components/RemoteService/`** (all using `next/dynamic` without `{ ssr: false }`):
  - From `user` (4):
    - `RemoteLogin.ts` → `user/Login`
    - `RemoteStaff.ts` → `user/StaffList`
    - `RemoteTeacher.ts` → `user/TeacherList`
    - `RemoteGurdian.ts` → `user/GurdianList`
  - From `utl` (15):
    - `RemoteBackButton.ts` → `utl/UtlGoBack`
    - `RemoteButton.ts` → `utl/UtlButton`
    - `RemoteDrawer.ts` → `utl/UtlDrawer`
    - `RemoteFileShimmer.ts` → `utl/UltFileShimmer` *(note upstream spelling `Ult`)*
    - `RemoteImageUpload.ts` → `utl/UtlImageUpload`
    - `RemoteLoading.ts` → `utl/UtlLoading`
    - `RemoteMiniHeader.ts` → `utl/UtlMinHeader`
    - `RemoteModal.ts` → `utl/UtlModal`
    - `RemoteNoDataNonList.ts` → `utl/UtlNoDataNonList`
    - `RemoteOnBoardFileUpload.ts` → `utl/UtlExcelUpload`
    - `RemoteSearch.ts` → `utl/UtlSearch`
    - `RemoteTableInstant.ts` → `utl/UtlTableInstant`
    - `RemoteTableShimmer.ts` → `utl/UtlTableShimmer`
    - `RemoteTabs.ts` → `utl/UtlCustomTabPanel`
    - `RemoteThumbanailShimmer.ts` → `utl/UtlThumbnail`

### Remote + Sub-Host: `f12-sm-user-cms-sparkit` (`name: "user"`)
- **Config:** `next.config.mjs`
- **Exposes (5):** `./Login`, `./StaffList`, `./TeacherList`, `./GurdianList`, `./SchoolList`
- **Remotes consumed:** `utl`
- **Wrappers in `components/RemoteService/` (12):**
  - 10 valid `utl/*` wrappers (`RemoteBackButton`, `RemoteButton`, `RemoteDrawer`, `RemoteImageUpload`, `RemoteLoading`, `RemoteMiniHeader`, `RemoteModal`, `RemoteTableInstant`, `RemoteTableShimmer`, `RemoteThumbanailShimmer`)
  - 2 broken/unused copy-pasted wrappers (`RemoteLogin.ts` → `utl/Login`, `RemoteStaff.ts` → `utl/StaffList` — neither module exists on `utl`, and neither wrapper is imported in `user-cms`).

### Remote: `f12-sm-utilities-cms-sparkit` (`name: "utl"`)
- **Config:** `next.config.mjs`
- **Exposes (16):** `UtlSearch`, `UtlMinHeader`, `UtlDrawer`, `UtlModal`, `UtlButton`, `UtlLoading`, `UtlImageUpload`, `UtlShimmer`, `UtlTableShimmer`, `UtlTableInstant`, `UtlThumbnail`, `UtlGoBack`, `UtlCustomTabPanel`, `UltFileShimmer`, `UtlExcelUpload`, `UtlNoDataNonList`.

### Federation Version Skew (Critical)
- `root-cms` lockfile: `@module-federation/nextjs-mf@8.8.76`, `webpack@5.112.2`
- `user-cms` lockfile: `@module-federation/nextjs-mf@8.4.11`, `webpack@5.94.0`
- `utl-cms` lockfile: `@module-federation/nextjs-mf@8.4.11`, `webpack@5.94.0`
- None of the 3 `next.config.mjs` files configure explicit `shared` singletons (relying on `nextjs-mf` default shared React/Next behavior). Aligning `@module-federation/nextjs-mf` and `webpack` across all 3 apps is essential.
- Note: `@module-federation/nextjs-mf@8.8.76` supports Next.js `^12 || ^13 || ^14 || ^15` and React `^17 || ^18 || ^19`. Keeping Next.js 14.2.x (or patched 14.2.x) + React 18.3.1 preserves full Pages Router + Module Federation stability.

---

## 3. Authentication & API Integration

- **NextAuth v4 (`next-auth@4.24.7` / `4.24.15`):**
  - Both `root-cms` and `user-cms` define `pages/api/auth/[...nextauth].ts` with `CredentialsProvider`.
  - Login posts to backend `POST /user/cms/login` with `{ pn, p, sc, ial }`.
  - Backend (`modules/f12-node-user-app/cms/controllers/cms-user.js`) validates organization `shortCode` (if `ial === '1'`), formats phone number using `google-libphonenumber`, checks `User` + `OrganizationMemberLink`, verifies bcryptjs password, and signs a JWT with `process.env.TOKEN_SECRET`.
  - `root-cms/pages/auth/login/index.tsx` renders `RemoteLogin` (`user/Login`), passing `shortCode={process.env.SHORT_CODE}` and `isAssociationLogin="1"`.
  - `root-cms/pages/school/login/[loginId]/index.tsx` passes `shortCode={router.query.loginId}`.
  - Authenticated requests use `network/api/BaseEndpoint.tsx` (`Authorization: token.accessToken` for `Session` objects, or `X-Lote-Token` for raw token strings).
- **Auth Issues Detected:**
  1. `root-cms/.env` and `user-cms/.env` lack `SHORT_CODE`, while `next.config.mjs` exposes `SHORT_CODE: process.env.SHORT_CODE`. Without `SHORT_CODE` set (or logging in via `/school/login/<shortCode>`), login with `ial="1"` fails with `"No Organization"`.
  2. `pages/api/auth/[...nextauth].ts` (both `root-cms` and `user-cms`):
     - Imports `toast` from `react-toastify` and calls `toast.error(...)` inside server-side API route handlers.
     - Line 104 maps `token.profileImageUrl = user.im;` instead of `user.profileImageUrl`.
     - `authorize` expects `res.data.data.ai` / `res.data.data.ad`, though `cms-user.js` `loginUser` does not currently return `ai`/`ad`.
  3. `root-cms/components/auth/withAuth.tsx` line 36 reads `user[0].roles.every(...)`, whereas `useSession()` returns `{ data, status }`, not an array (only triggered if `allowedRoles` argument is passed).
  4. `utl-cms/components/UtlDrawer.tsx` calls `signOut()` from `next-auth/react` — requires `SessionProvider` in host `_app.tsx` and shared `next-auth` singleton in MF.

---

## 4. Backend Architecture & External Dependencies

### Structure (`f12-sm\f12-sm`)
- Entry point: `app.js` (Express, `cors()`, `helmet()`, `bodyParser.json()`, `express.static('docs')`).
- Routes: `/notification`, `/file`, `/spark-sm`, `/diary`, `/academics`, `/class`, `/student`, `/subject`, `/payment`, `/report`, `/fee-waiver`, `/school`, plus embedded modules `/user` (`modules/f12-node-user-app`), `/organization` (`modules/f12-node-organization-app`), `/campaign` (`modules/f12-node-campaign-app`). Note `/post` (`modules/f12-node-post-app`) is commented out in `app.js`.
- No `.git` repository; no `node_modules` installed yet.

### External Services & Local Substitutes
| Service | Where Used | Current `.env` State | Local Strategy |
|---------|-----------|---------------------|----------------|
| **MongoDB** | `app.js` (`mongoose.connect(process.env.DB_CONNECTION)`) | Points to production `mongodb+srv://...` | Point local config to `mongodb://127.0.0.1:27017/f12_sm_local` (local MongoDB Community or local daemon) + seed script |
| **Redis** | `cms/queue/sendNotification.js`, `cms/queue/studentImport.js` (Bull queues on `127.0.0.1:REDIS_PORT`); `utils/cache.js` (`cache-manager-ioredis`) | `CACHE_ENDPOINT` local, `IS_LOCAL_ENVIRONMENT=false` | Run local Redis/Memurai on `127.0.0.1:6379` (or set `IS_LOCAL_ENVIRONMENT=true` for cache bypass + local Redis for Bull) |
| **AWS S3 / CloudFront** | `utils/image-upload-service.js`, `controllers/index.js` | Production AWS keys & bucket in `.env` | Remove prod keys from local `.env`; add local disk fallback when `IS_LOCAL_ENVIRONMENT=true` (serving `/uploads/...`) |
| **Firebase Admin SDK** | `utils/fb-notification.js` | `SERVICE_ACCOUNT` points to prod JSON file in repo root | Guard initialization when `IS_LOCAL_ENVIRONMENT=true` or dummy/missing service account so server never calls prod Firebase |
| **SMTP / SparkPost** | `utils/notification-util.js`, `controllers/notification.js`, `library/organization.js` | Production SMTP creds in `.env`; **hardcoded SparkPost API keys** in `notification.js:281` & `organization.js:346` | Guard/mock outbound email in local mode; never call prod SparkPost/SMTP |
| **WhatsApp / SMS APIs** | `utils/notification-util.js` (`sparkitblaster.com`, `wa.sparkitts.com`) | Active URLs in code | Guard outbound HTTP calls in local mode |
| **Edviron Payment Iframe** | `root-cms/components/Payment/Collection/CollectionPaymentForm.tsx`, `PaymentSuccessModal.tsx` | Hardcoded `https://dev.pg.edviron.com` | Leave UI intact; document sandbox/external nature |

---

## 5. Dependency, Compatibility & Platform Issues

### Environment & Runtime
- **Host OS:** Windows 11, PowerShell 5.1.
- **Installed Node / npm:** Node `v24.18.1`, npm `11.16.0`.
- **Dockerfiles:** All 4 Dockerfiles specify `FROM node:20`.
- **Node 24 Risk:** Native addons (`sharp@0.33.3`, `fontconfig@0.5.0`, `cypress@13.14.2`) and older packages (`aws-sdk` v2, `html-pdf`, `xlsx-style`) may fail or warn on Node 24 if prebuilds are missing or CJS/ESM conflicts arise. We will test Node 24 compatibility carefully during Phase 3/4 and document `.nvmrc` (`20` recommended LTS / verified on installed runtime).

### Deprecated / Broken / Overlapping Packages
1. **`react-beautiful-dnd@13.1.1`** (`root-cms`): Archived/deprecated, incompatible with React 18 StrictMode and newer tooling. Used in 5 files (`EnquiryBoard.tsx`, `CardItem.tsx`, `ShuffleBoard.tsx`, `ShuffleBoardList.tsx`, `ShuffleCard.tsx`). → Migrate to `@hello-pangea/dnd`.
2. **`@mui/joy@5.0.0-beta.52`** (`root-cms`): Beta package, only used in 2 files (`components/Profile/Profile.tsx`, `ProfileAction.tsx`). → Migrate to `@mui/material` v5 (`Card`, `TextField`, `Box`, `Stack`, `Typography`, `Divider`, `IconButton`, `Avatar`).
3. **`@types/next-auth@3.15.0`** (`root-cms`, `user-cms`): Obsolete v3 types alongside `next-auth@4.24.x` (which ships its own TypeScript types), causing `next-auth.d.ts` workaround (`declare module 'next-auth/react';`). → Remove `@types/next-auth` and clean up `tsconfig.json` / `next-auth.d.ts` if needed.
4. **Accidental / Unused Packages:**
   - `root-cms`: `npm` (`^10.8.3`), `install` (`^0.13.0`), `dayjs` (0 usages), `xlsx-style` (0 usages), `react-lottie` (0 usages), `next-images` (0 usages).
   - `user-cms`: `next-images` (0 usages).
   - `utl-cms`: `formik` (0 usages), `react-router-dom` (0 usages).
   - `backend`: `custom-env` (0 usages), `fontconfig` (0 usages), `google-translate-api` (0 usages), `html-pdf` (0 direct usages, pulled by `pdf-creator-node`), `latest-version` (0 usages), `got` v14 (0 `require('got')` usages; ESM-only), `path` npm stub (shadows Node built-in if misused), `readline` npm stub, `@google-cloud/bigquery` (0 usages), `pdfkit` (0 usages).
   - *Missing from `f12-sm/package.json` but required in unmounted/legacy files:* `stripe` (`modules/f12-node-organization-app/app/user/controllers/server.js`).
5. **Overlapping Date & Excel Packages (Active):**
   - `moment` is used in 30+ components; `date-fns` is used in `DashboardBarChart.tsx` → keep both or standardize carefully without breaking behavior.
   - `exceljs` is used in 12 report components; `xlsx` is used in `onboardingExportViewSlice.ts` and `ReportPayment.tsx` → both actively used, keep both (remove unused `xlsx-style`).
6. **Duplicate PostCSS Configs:** All 3 CMS apps contain both `postcss.config.js` (includes `tailwindcss` + `autoprefixer`) and `postcss.config.mjs` (missing `autoprefixer`). Next.js resolves `.mjs` or `.js` ambiguously; consolidate to a single unambiguous `postcss.config.mjs` (or `.js`) with both `tailwindcss` and `autoprefixer`.
7. **Windows Compatibility Issues:**
   - `f12-sm/package.json` scripts use Unix `ln -s` and `./link.sh` (`build`, `build-dev`, `build-app`, `build2`). Note that `modules/` already contains real copies of `f12-node-*`, so symlinks are not needed locally, though legacy scripts must not be run on Windows.
   - `rd /s /q .next` in CMS `clean` scripts is `cmd.exe`-specific (fails in PowerShell directly unless wrapped or cross-platform).
   - `f12-sm/modules/f12-node-user-app/utils/cache.js` uses `fs.chmodSync(permissionPath, 0o400)` / `0o777` (sets Windows Read-Only attribute).
   - Stale `.next/` directories exist in all 3 CMS projects from the Lightsail download.
8. **Backend Bugs / Security Issues Observed:**
   - Hardcoded SparkPost API keys in `f12-sm/controllers/notification.js:281` and `f12-sm/modules/f12-node-organization-app/library/organization.js:346`.
   - `f12-sm/modules/f12-node-user-app/utils/fb-notification.js:7` uses `process.env.SERVICE_ACCOUNT` directly instead of the `serviceAcc` fallback variable.
   - `global.baseDir` referenced in `permission.js` and `role.js` is not initialized in `app.js` (would throw if `ROLE_HANDLER=db`).
   - `.gitignore` in `f12-sm` does NOT ignore `.env`, `credentials.json`, or `*-firebase-adminsdk-*.json`!

---

## 6. Recommended Repair Sequence

1. **Phase 2:** Back up `.env` / original state; initialize Git repositories (or workspace Git) with `.gitignore` protecting all secrets/credentials, and create `local-dev` branch + `LOCAL_CHANGELOG.md`.
2. **Phase 3–4:** Clean stale `.next/` folders, align Node/npm compatibility (verify installed Node 24 vs Node 20 target), remove accidental/unused packages cleanly, align `@module-federation/nextjs-mf` and `webpack` versions across the 3 CMS apps, and install dependencies deterministically.
3. **Phase 5 & 12:** Provision local MongoDB & Redis on Windows (or local service alternatives), create `.env.local` / safe local `.env` + `.env.example`, add `IS_LOCAL_ENVIRONMENT=true` guards for S3/Firebase/SMTP/WhatsApp, fix `global.baseDir` and `fb-notification.js`, and seed local dummy school/admin/student data.
4. **Phase 6–10:** Consolidate PostCSS configs, align `nextjs-mf` + MF local URLs, migrate `@mui/joy` in `Profile.tsx`/`ProfileAction.tsx` to `@mui/material`, migrate `react-beautiful-dnd` to `@hello-pangea/dnd` in Enquiry & Shuffle boards, remove `@types/next-auth` v3.
5. **Phase 11 & 13–14:** Verify NextAuth login/logout/session persistence, API calls, CRUD, file upload, Excel export, drag-and-drop, and all Module Federation remote loadings (`host` + `user` + `utl`).
6. **Phase 15–16:** Create PowerShell startup/stop/health-check scripts, complete all 10 documentation files, and perform final AWS production isolation verification.
