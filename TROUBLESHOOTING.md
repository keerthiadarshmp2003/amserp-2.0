# Local Troubleshooting Guide

## 1. `remoteEntry.js` fails to load or Module Federation error in Main CMS
- **Cause:** `utilities-cms` (`:3003`) or `user-cms` (`:3002`) is not running, `public/mf/remoteEntry.js` was not built, or `USER` / `UTL` in `.env.local` points to the wrong port.
- **Fix:** Run `.\health-check.ps1`, ensure `.\start-all.ps1` started `:3003` and `:3002` before `:3000`, run `npm run build:mf` in `utilities-cms` / `user-cms` if needed, and verify `.env.local` has `USER=http://localhost:3002/` and `UTL=http://localhost:3003/`.

## 2. `npm ci` in `f12-sm-root-cms-sparkit` fails downloading Cypress
- **Cause:** Network/proxy interruption downloading the ~200 MB Cypress Electron binary.
- **Fix:** Set `$env:CYPRESS_INSTALL_BINARY = "0"` before running `npm ci` in `f12-sm-root-cms-sparkit`.

## 3. Port already occupied (`3000`, `3002`, `3003`, `3010`, `27017`, `6379`)
- **Cause:** A previous local run is still active.
- **Fix:** Run `.\stop-all.ps1` from `C:\Projects\F12-SM-NEW`, then re-run `.\start-all.ps1`.

## 4. `MongoDB` or `Redis` fails to start in `.local-logs\datastores.err.log`
- **Cause:** Unclean shutdown left a stale `mongod.lock` in `.local-data\mongodb` or port `27017`/`6379` is held by another local process.
- **Fix:** Run `.\stop-all.ps1`, ensure nothing listens on `27017`/`6379`, and re-run `.\start-datastores.ps1`.

## 5. Login returns `"No Organization"` or `"User could not be validated"`
- **Cause:** Local DB not seeded or `SHORT_CODE` not set to `local`.
- **Fix:** Run `node local-services\seed-local-db.js` (while MongoDB is running), verify `SHORT_CODE=local` in `root-cms\.env.local` and `user-cms\.env.local`, and log in with `+919999999999` / `LocalTest123` (in UI, keep `+91` and enter `9999999999`).

## 6. Windows background `Start-Process` hang or Windows Terminal popups
- **Cause:** Next.js 16 / Turbopack child processes spawned without closing `stdin` can block, and Node `detached: true` (`CREATE_NEW_CONSOLE`) opens blank Windows Terminal tabs on Windows 11.
- **Fix:** Startup scripts now use `local-services\spawn-hidden.ps1` (`CreateProcessW` with `CREATE_NO_WINDOW` and `NUL` `stdin`, stdout/stderr redirected to `.local-logs\`), opening zero extra console windows, while `stop-all.ps1` terminates tracked process trees with `taskkill /PID <pid> /T /F`.
