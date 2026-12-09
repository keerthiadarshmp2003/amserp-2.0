# Dependency Upgrade & Cleanup Report

**Node.js Runtime:** `v24.18.1` (LTS) | **npm:** `11.16.0` | **`.nvmrc`:** `24`

---

## 1. Aligned Core Framework & Module Federation Stack (All 3 CMS Apps)

| Package | Original (Root / User / Utl) | Final Upgraded Version (Root / User / Utl) | Rationale |
|---------|------------------------------|--------------------------------------------|-----------|
| `next` | `14.2.3` | `16.5.1` (all 3 CMS) | Upgraded from Next 14 to Next 16.5.1 (Turbopack) across host and both remotes |
| `eslint` | `8.x` | `9.39.5` (all 3 CMS) | Required by `eslint-config-next@16.5.1` using flat `eslint.config.mjs` |
| `eslint-config-next` | `14.2.3` | `16.5.1` (all 3 CMS) | Matches `next@16.5.1` |
| `react` / `react-dom` | `18.3.1` | `19.3.1` (all 3 CMS) | Aligned React 19 across host, both remotes, and MF shared scope |
| `@types/react` / `@types/react-dom` | `^18` | `^19` (all 3 CMS) | Matches React 19 JSX/component types |
| `@module-federation/enhanced` | *(replaces `nextjs-mf`)* | `2.9.7` (all 3 CMS) | Replaced deprecated `@module-federation/nextjs-mf` (`8.8.76` / `8.4.11`) and removed `NEXT_PRIVATE_LOCAL_WEBPACK=true` |
| `webpack` | `5.112.2` / `5.94.0` / `5.94.0` | `5.94.0` / `5.113.0` / `5.113.0` | Used standalone by `mf.config.cjs` in remotes (`utl`, `user`) to emit `public/mf/remoteEntry.js` |
| `enhanced-resolve` *(override)* | `5.26.0` / `5.17.1` / `5.17.1` | *(override removed)* | No longer needed after removing `@module-federation/nextjs-mf` |
| `next-auth` | `4.24.15` / `4.24.7` / `4.24.7` | `4.24.15` (all 3 CMS) | Aligned NextAuth v4 across all 3 CMS apps |
| `@mui/material` & `@mui/icons-material` | `5.18.0` / `5.16.7` / `5.16.7` | `6.5.0` (all 3 CMS) | Upgraded to React 19-compatible MUI v6 while preserving `<Grid item>` & existing form APIs; deduplicates single `@mui/system@6.5.0` |
| `@emotion/react` / `@emotion/styled` | `11.14.x` / `11.13.x` | `^11.14.0` / `^11.14.1` (all 3 CMS) | Aligned Emotion styling engine |
| `@reduxjs/toolkit` / `react-redux` | `2.3.0` / `9.1.2` (`1.9.x`/`8.1.x` in User) | `2.16.0` / `9.3.1` (`root-cms`, `user-cms`) | Aligned Redux Toolkit & React 19-compatible `react-redux` |
| `lottie-react` / `framer-motion` | `2.4.0` / `11.3.28` | `3.1.2` / `12.43.0` (`root-cms`) | Updated to React 19-compatible majors with `LottiePlayer.tsx` compatibility wrapper |
| `axios` | Declared only in `root-cms` | `1.21.0` / `1.22.0` / `1.22.0` | Added explicit `axios` dependency to `user-cms` & `utl-cms` |

---

## 2. Deprecated & Overlapping Packages Replaced

| Package | Where Used | Action Taken | Replacement |
|---------|-----------|--------------|-------------|
| `@module-federation/nextjs-mf` | `root-cms`, `user-cms`, `utl-cms` | Removed & replaced wrapper layer | `@module-federation/enhanced@2.9.7` (`mf.config.cjs` + `lib/mfRuntime.ts`) |
| `react-beautiful-dnd@13.1.1` + `@types/react-beautiful-dnd` | `root-cms` (`EnquiryBoard`, `CardItem`, `ShuffleBoard`, `ShuffleBoardList`, `ShuffleCard`) | Migrated all 5 files & uninstalled | `@hello-pangea/dnd@18.0.1` |
| `@mui/joy@5.0.0-beta.52` | `root-cms` (`Profile.tsx`, `ProfileAction.tsx`) | Migrated both components & uninstalled | `@mui/material@6.5.0` |
| `@types/next-auth@3.15.0` | `root-cms`, `user-cms` | Uninstalled obsolete v3 stub types | `next-auth@4.24.15` built-in types |
| `date-fns@^3.6.0` | `root-cms` (`DashboardBarChart.tsx`) | Migrated to `moment` & uninstalled | `moment@2.30.1` (single date library) |
| `xlsx@^0.18.5` | `root-cms` (`onboardingExportViewSlice.ts`, `ReportPayment.tsx`) | Migrated to shared `lib/excelExport.ts` & uninstalled | `exceljs@4.4.0` (single Excel library) |

---

## 3. Unused / Accidental Packages Removed

- **`f12-sm` (Backend — 12 unused packages removed):** `@google-cloud/bigquery`, `csv-parser`, `custom-env`, `fontconfig`, `google-translate-api`, `googleapis`, `got`, `latest-version`, `mustache`, `path`, `pdfkit`, `readline`.
- **`root-cms` (9 packages removed):** `npm`, `install`, `dayjs`, `xlsx-style`, `react-lottie`, `next-images`, `@types/next-auth`, `date-fns`, `xlsx`.
- **`user-cms` (2 packages removed):** `next-images`, `@types/next-auth`.
- **`utl-cms` (2 packages removed):** `formik`, `react-router-dom`.

---

## 4. Intentionally Retained Packages

- **`@mui/x-charts@7.29.1`** (`root-cms`): Verified compatible with `@mui/material@6.5.0` (`@mui/system@6.5.0` deduped) and React `19.3.1`.
- **`aws-sdk` v2, `bull`, `pdf-creator-node`, `sparkpost`, `sharp`** (`f12-sm` backend): Retained for production compatibility; guarded/mocked locally when `IS_LOCAL_ENVIRONMENT=true`.
- **`next-auth@4.24.15`** + **Pages Router** across all 3 CMS apps: Retained to preserve full authentication contracts, SSR guards, and business modules.
