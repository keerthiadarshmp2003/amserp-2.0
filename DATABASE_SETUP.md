# Local Database Setup & Seeding Guide

## Isolation Guarantee
- Local backend `.env.local` connects strictly to `mongodb://127.0.0.1:27017/f12_sm_local`.
- `local-services/seed-local-db.js` enforces an explicit hostname check (`127.0.0.1` or `localhost`) and aborts if pointed at any non-local host.
- **No production MongoDB Atlas database is ever contacted.**

---

## Local MongoDB & Redis Runner

The workspace includes `local-services\start-datastores.js` powered by `mongodb-memory-server` (configured with `storageEngine: 'wiredTiger'` and persistent `dbPath` at `C:\Projects\F12-SM-NEW\.local-data\mongodb`) and `redis-memory-server` on `127.0.0.1:6379`.

- Start datastores + seed manually:
  ```powershell
  .\start-datastores.ps1
  ```
- Re-run idempotent seed manually (while datastores are running):
  ```powershell
  Push-Location C:\Projects\F12-SM-NEW\local-services
  node seed-local-db.js
  Pop-Location
  ```

---

## Seeded Local Test Data (`f12_sm_local`)

All seeded records are clearly identifiable synthetic local development records:

- **Organization:** `Local Demo School` (`shortCode: "local"`, `id: 11111111-1111-4111-8111-111111111111`)
- **Local Test Users** (password for all local test accounts: `LocalTest123`):
  - **School Admin (`ADMIN`):** Phone `+919999999999` (`local.admin@localhost.local`)
  - **Super Admin (`SUPER_ADMIN`):** Phone `+918888888888` (`local.superadmin@localhost.local`)
  - **Teacher (`USER` / org role `TEACHER`):** Phone `+917777777777` (`local.teacher@localhost.local`)
  - **Guardian (`USER` / org role `PARENT`):** Phone `+916666666666` (`local.guardian@localhost.local`)
- **Academic Data:**
  - Academic Year: `2026-2027` (`isActive: true`)
  - Class: `Grade 1` (`G1`)
  - Division: `A` (assigned to Local Teacher)
  - Student: `Aarav Demo` (`uniqueId: LOCAL-STU-001`, `regNo: REG-2026-001`)
