# Local Test Report

**Test Date:** 2026-12-09  
**Runtime:** Node.js `v24.18.1`, npm `11.16.0`, Windows 11 PowerShell

---

## 1. Static Checks, ESLint 9 & Next 16 Builds (After Final Code Edits)

| Application | `tsc --noEmit` | `npm run lint` (ESLint 9) | `npm run build` / Startup |
|-------------|----------------|---------------------------|---------------------------|
| **Backend (`f12-sm`)** | N/A (CommonJS JS) | N/A | **PASS** — `node app.js` connects to local MongoDB, serves `/health` (`200`) |
| **Utilities CMS (`utl-cms`)** | **PASS** (`exit 0`) | **PASS** (`exit 0`, 0 errors, 6 warnings) | **PASS** (`npm run build:mf && next build` `exit 0`, Next 16.5.1 Turbopack + MF 2.0 `utl`) |
| **User CMS (`user-cms`)** | **PASS** (`exit 0`) | **PASS** (`exit 0`, 0 errors, 16 warnings) | **PASS** (`npm run build:mf && next build` `exit 0`, Next 16.5.1 Turbopack + MF 2.0 `user`) |
| **Main CMS (`root-cms`)** | **PASS** (`exit 0`) | **PASS** (`exit 0`, 0 errors, 188 warnings) | **PASS** (`next build` `exit 0`, Next 16.5.1 Turbopack, 51 routes) |

---

## 2. Integrated Automated Suite (`local-services/verify-integration.js`)

Executed against live local stack (`MongoDB :27017`, `Redis :6379`, `Backend :3010`, `Utilities CMS :3003`, `User CMS :3002`, `Main CMS :3000`): **21 / 21 checks PASSED**:

1. Backend `/health` returns `200`, `dbState=1`, `localEnv=true`.
2. Utilities CMS (`:3003`) serves `/mf/remoteEntry.js` (`200`) with `Access-Control-Allow-Origin: *`.
3. User CMS (`:3002`) serves `/mf/remoteEntry.js` (`200`) with `Access-Control-Allow-Origin: *` and `/auth/login` (`200`).
4. Backend `POST /user/cms/login` succeeds for local admin (`+919999999999`, `sc=local`).
5. Backend `GET /student`, `GET /academics`, `GET /class` return seeded local records (`200`).
6. Backend `POST /subject` -> `GET /subject` -> `DELETE /subject/:id` CRUD cycle passes.
7. Backend `POST /file/upload` saves file locally to `uploads/` and `GET /uploads/...` serves `200`.
8. Main CMS unauthenticated `/` redirects (`302`) to `/auth/login`; `/auth/login` returns `200`.
9. NextAuth `GET /api/auth/csrf` -> `POST /api/auth/callback/credentials` -> `GET /api/auth/session` returns valid `accessToken` and `orgId`.
10–21. Authenticated Main CMS SSR/routes return `200` for `/`, `/profile`, `/enquiry`, `/shuffle`, `/staff`, `/teacher`, `/guardian`, `/student`, `/academic`, `/class`, `/fee/category`, `/report/class`.

---

## 3. Startup & Live Browser Verification (`http://localhost:3000` in `dev` mode)

- **`start-all.ps1 -Mode dev` & `health-check.ps1`:** **9 / 9 checks UP** (MongoDB `27017`, Redis `6379`, Backend `/health`, Utilities CMS `/` + `/mf/remoteEntry.js`, User CMS `/auth/login` + `/mf/remoteEntry.js`, Main CMS `/auth/login` + `/api/auth/csrf`).
- **Chromium Browser Verification (0 failed HTTP requests `>= 400`, 0 uncaught page errors, 0 CORS/MF errors):**
  - **`/auth/login`:** MF 2.0 remotes `:3002/mf/remoteEntry.js` and `:3003/mf/remoteEntry.js` loaded (`200`); `user/Login` form rendered; login with `+919999999999` / `LocalTest123` redirected to `/`.
  - **Dashboard (`/`):** `utl/UtlDrawer` sidebar, `1` Students, Members count, `1` Classes, `1` Divisions, MUI X Attendance BarChart, `2026-2027` rendered cleanly with 0 console errors.
  - **`/staff`:** Federated `user/StaffList` (`__federation_expose_StaffList.js`) loaded (`200`) and rendered local admin staff record from `:3010`.
  - **`/profile`:** Migrated `@mui/material` v6 Profile & Settings UI rendered with 0 console errors.
  - **`/enquiry`:** Switched to `@hello-pangea/dnd` Kanban board and dragged `"Company website redesign."` from `Pending` (`2 -> 1`) to `In Progress` (`1 -> 2`) cleanly.
  - **`/student`:** Rendered seeded student `Aarav Demo` (`REG-2026-001`, `Grade 1 / A`).
  - **`/report/class`:** Rendered Class Report filters and table with 0 console errors.
  - **Logout:** Sidebar Logout -> `"Confirm Action"` modal -> redirected to `/auth/login` and verified `/` redirects back to `/auth/login`.

---

## 4. Known Non-Blocking Warnings / Untested External Flows

- **Utilities CMS (`:3003/`):** Verified HTTP `200` rendering MF 2.0 remote status & all 16 exposed modules (`0` errors).
- **User CMS (`:3002/teacher`):** Verified unauthenticated redirect -> `:3002/auth/login` with zero `"Something went wrong!"` toasts, and authenticated login + Teachers table rendering (`Local | +917777777777 | Active`) (`0` errors).
- **Main CMS (`:3000/teacher` & `/report/employee`):** Verified concurrent login alongside `:3002`, federated `user/TeacherList` (`0` errors), `EmployeeReport` rendering all 7 columns (`S.No`, `Code`, `Name`, `Role`, `Phone Number`, `Email`, `Gender`) + `.xlsx` export download (`0` failed requests; added fallback `key` on `EmployeeReport.tsx` after the test run).
- **0 console errors** verified across `/`, `/staff`, `/student`, `/enquiry`, and `/profile` after adding `component="div"` to `<TablePagination>` across 55 list components (resolving the `<div> cannot contain a nested <td>` React 19 hydration warning). ESLint `exhaustive-deps` and `@next/next/no-img-element` warnings remain non-blocking.
- External production-like third-party flows (live Edviron payment iframe checkout, live AWS S3 presigned uploads, live Firebase FCM push delivery, live SMTP/SparkPost/WhatsApp delivery) are intentionally mocked/not invoked in local isolation mode.
- Cypress E2E suite (`cypress/e2e/spec.cy.ts`) contains only the default Cypress boilerplate and was not executed (binary download skipped via `CYPRESS_INSTALL_BINARY=0`).
