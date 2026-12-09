# Local Setup Guide (Windows 11 / PowerShell)

## Prerequisites
- **OS:** Windows 11 with PowerShell 5.1+
- **Node.js:** `v24.18.1` (LTS; `.nvmrc` specifies `24`; `>= 20` supported)
- **npm:** `11.16.0`
- **Local MongoDB & Redis:** Provided out-of-the-box via `local-services/` (`mongodb-memory-server` storing persistent data under `.local-data\mongodb` on `127.0.0.1:27017` and `redis-memory-server` on `127.0.0.1:6379` — no system-wide admin installation required).

---

## 1. Deterministic Dependency Installation

If reinstalling dependencies from scratch on Windows PowerShell:

```powershell
# 1. Local Datastore & Seed Tools
Push-Location C:\Projects\F12-SM-NEW\local-services
npm ci
Pop-Location

# 2. Backend API
Push-Location C:\Projects\F12-SM-NEW\f12-sm\f12-sm
npm ci
Pop-Location

# 3. Utilities CMS (Remote :3003)
Push-Location C:\Projects\F12-SM-NEW\f12-sm-utilities-cms-sparkit\f12-sm-utilities-cms-sparkit
npm ci
Pop-Location

# 4. User CMS (Remote :3002)
Push-Location C:\Projects\F12-SM-NEW\f12-sm-user-cms-sparkit\f12-sm-user-cms-sparkit
npm ci
Pop-Location

# 5. Main CMS Host (:3000) — skip 200 MB Cypress Electron binary download if not running Cypress GUI
Push-Location C:\Projects\F12-SM-NEW\f12-sm-root-cms-sparkit\f12-sm-root-cms-sparkit
$env:CYPRESS_INSTALL_BINARY = "0"
npm ci
Remove-Item Env:CYPRESS_INSTALL_BINARY -ErrorAction SilentlyContinue
Pop-Location
```

---

## 2. Local Environment Files

All four applications already have `.env.local` configured for isolated local development (and `.env.example` templates available). Never copy production `.env` values into `.env.local`. See [LOCAL_ENVIRONMENT_GUIDE.md](file:///C:/Projects/F12-SM-NEW/LOCAL_ENVIRONMENT_GUIDE.md).

---

## 3. Starting the Complete System Locally

From `C:\Projects\F12-SM-NEW`:

### Development Mode (Hot Reload)
`start-all.ps1 -Mode dev` builds the MF 2.0 `public/mf/remoteEntry.js` bundles for `utl` (`:3003`) and `user` (`:3002`), starts all 4 local apps + MongoDB/Redis, and runs `health-check.ps1`:
```powershell
.\start-all.ps1 -Mode dev
```

### Production-Build Local Mode
First build the three CMS apps (includes `build:mf` in remotes and `next build` in all 3):
```powershell
Push-Location f12-sm-utilities-cms-sparkit\f12-sm-utilities-cms-sparkit; npm run build; Pop-Location
Push-Location f12-sm-user-cms-sparkit\f12-sm-user-cms-sparkit; npm run build; Pop-Location
Push-Location f12-sm-root-cms-sparkit\f12-sm-root-cms-sparkit; npm run build; Pop-Location
.\start-all.ps1 -Mode start
```

### Individual Service Scripts
All startup scripts launch background processes cleanly via `local-services\spawn-hidden.ps1` (`CREATE_NO_WINDOW`) and record tracked PIDs in `.local-pids.json`:
- `.\start-datastores.ps1` — Starts local MongoDB (`27017`) + Redis (`6379`) and seeds `f12_sm_local`.
- `.\start-backend.ps1` — Starts Backend API (`3010`).
- `.\start-utilities-cms.ps1` — Builds MF 2.0 bundle (`dev` mode) and starts Utilities CMS (`3003`).
- `.\start-user-cms.ps1` — Builds MF 2.0 bundle (`dev` mode) and starts User CMS (`3002`).
- `.\start-main-cms.ps1` — Starts Main CMS Host (`3000`).

*(If editing exposed remote components in `utl-cms` or `user-cms` while the dev stack is already running, re-run `npm run build:mf` in that remote so `public/mf/remoteEntry.js` updates.)*

---

## 4. Local URLs & Ports

| Service | Local URL | Port |
|---------|-----------|------|
| **Main CMS (Host)** | http://localhost:3000 | `3000` |
| **User CMS (Remote)** | http://localhost:3002 | `3002` |
| **Utilities CMS (Remote)** | http://localhost:3003 | `3003` |
| **Backend REST API** | http://localhost:3010/health | `3010` |
| **Local MongoDB** | `mongodb://127.0.0.1:27017/f12_sm_local` | `27017` |
| **Local Redis** | `127.0.0.1:6379` | `6379` |

---

## 5. Health Check & Stopping Services

```powershell
# Verify all services and MF 2.0 remote entries (/mf/remoteEntry.js)
.\health-check.ps1

# Stop ONLY process trees started by the local scripts
.\stop-all.ps1
```
