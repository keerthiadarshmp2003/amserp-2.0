# Module Federation Guide (MF 2.0)

## Architecture Topology

Three **Next.js `16.5.1` (Turbopack) + React `19.3.1`** Pages Router applications are wired together with **`@module-federation/enhanced@2.9.7` (Module Federation 2.0)** — removing the deprecated `@module-federation/nextjs-mf` plugin and `NEXT_PRIVATE_LOCAL_WEBPACK=true`.

1. **Utilities CMS (`utl` — `http://localhost:3003`)**
   - Remote MF build: `f12-sm-utilities-cms-sparkit\f12-sm-utilities-cms-sparkit\mf.config.cjs` (`webpack` builds `public/mf/remoteEntry.js` via `npm run build:mf`).
   - Next config: `next.config.mjs` serves `/mf/:path*` with CORS headers (`Access-Control-Allow-Origin: *`).
   - Exposes 16 modules: `./UtlSearch`, `./UtlMinHeader`, `./UtlDrawer`, `./UtlModal`, `./UtlButton`, `./UtlLoading`, `./UtlImageUpload`, `./UtlShimmer`, `./UtlTableShimmer`, `./UtlTableInstant`, `./UtlThumbnail`, `./UtlGoBack`, `./UtlCustomTabPanel`, `./UltFileShimmer`, `./UtlExcelUpload`, `./UtlNoDataNonList`.
2. **User CMS (`user` — `http://localhost:3002`)**
   - Remote MF build: `f12-sm-user-cms-sparkit\f12-sm-user-cms-sparkit\mf.config.cjs` (`webpack` builds `public/mf/remoteEntry.js` via `npm run build:mf`).
   - Runtime consumer: `lib/mfRuntime.ts` loads `utl` (`http://localhost:3003/mf/remoteEntry.js`) when standalone pages in `user-cms` consume shared UI components.
   - Next config: `next.config.mjs` serves `/mf/:path*` with CORS headers (`Access-Control-Allow-Origin: *`).
   - Exposes 5 modules: `./Login`, `./StaffList`, `./TeacherList`, `./GurdianList`, `./SchoolList`.
3. **Main CMS Host (`host` — `http://localhost:3000`)**
   - Runtime consumer: `f12-sm-root-cms-sparkit\f12-sm-root-cms-sparkit\lib\mfRuntime.ts` initializes a singleton `@module-federation/enhanced/runtime` instance (`globalThis.__F12_MF_INSTANCE__`) registered with:
     - `user` -> `${process.env.USER}mf/remoteEntry.js`
     - `utl` -> `${process.env.UTL}mf/remoteEntry.js`
   - Clean `next.config.mjs` (no custom webpack federation plugin needed; runs natively on Next.js 16 Turbopack).

---

## Remote Wrappers in Main CMS (`components/RemoteService/`)

Each wrapper dynamically loads the federated remote component on the client (`{ ssr: false }`) via `loadRemoteComponent(...)` from `@/lib/mfRuntime`:

- **`user/*` (4):** `RemoteLogin` (`user/Login`), `RemoteStaff` (`user/StaffList`), `RemoteTeacher` (`user/TeacherList`), `RemoteGurdian` (`user/GurdianList`).
- **`utl/*` (15):** `RemoteBackButton`, `RemoteButton`, `RemoteDrawer`, `RemoteFileShimmer` (`utl/UltFileShimmer`), `RemoteImageUpload`, `RemoteLoading`, `RemoteMiniHeader`, `RemoteModal`, `RemoteNoDataNonList`, `RemoteOnBoardFileUpload`, `RemoteSearch`, `RemoteTableInstant`, `RemoteTableShimmer`, `RemoteTabs`, `RemoteThumbanailShimmer`.

---

## Shared Singletons

Both `mf.config.cjs` (in remotes) and `lib/mfRuntime.ts` (in host and `user-cms`) register shared singletons (`singleton: true`, `requiredVersion: false`; external `import: false` on Next.js & NextAuth modules in remotes):

- `react` (`19.3.1`), `react/jsx-runtime` (`19.3.1`), `react-dom` (`19.3.1`)
- `next/router`, `next/link`, `next/head`, `next/navigation`
- `next-auth` (`4.24.15`), `next-auth/react`
- `@mui/material` (`6.5.0`), `@emotion/react` (`11.14.0`), `@emotion/styled` (`11.14.1`)
- `react-toastify` (`10.0.5`), `axios`

---

## Startup & Trailing Slash Requirements

- **Startup Order:** Start `utl-cms` (`:3003`) and `user-cms` (`:3002`) before `root-cms` (`:3000`). In `dev` mode, `start-utilities-cms.ps1` and `start-user-cms.ps1` run `webpack --config mf.config.cjs` automatically so `public/mf/remoteEntry.js` is freshly emitted before Next starts.
- **Trailing Slash:** `USER` (`http://localhost:3002/`) and `UTL` (`http://localhost:3003/`) in `.env.local` should end with `/` (`ensureTrailingSlash()` in `lib/mfRuntime.ts` also normalizes it safely).
