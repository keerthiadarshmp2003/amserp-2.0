# Local Environment Configuration Guide

Each application uses a separate `.env.local` file for local development (and provides an `.env.example` template). Existing `.env` files were left completely untouched and are gitignored.

- **Next.js apps (`root-cms`, `user-cms`, `utl-cms`):** Automatically prioritize `.env.local` over `.env`.
- **Backend (`f12-sm`):** `app.js` loads `.env.local` **exclusively** when `.env.local` exists, preventing `.env` production credentials from ever entering `process.env`.

> **Security Note:** This guide documents variable **names** and structural conventions only — never secret values.

---

## 1. Backend (`f12-sm\f12-sm\.env.local`)

| Variable | Local Purpose / Format |
|----------|------------------------|
| `NODE_ENV` | `development` |
| `PORT` | `3010` |
| `LOCAL_BASE_URL` | `http://localhost:3010` (used for local `/uploads/...` URLs) |
| `IS_LOCAL_ENVIRONMENT` | `true` (enables local disk uploads and mocks Firebase, SMTP, SparkPost, WhatsApp, and Redis OTP cache) |
| `LOG_LEVEL` | `DEBUG` |
| `DB_CONNECTION`, `DB_CONNECTION_DEV`, `DB_CONNECTION_VAL` | `mongodb://127.0.0.1:27017/f12_sm_local` |
| `DB_NAME` | `f12_sm_local` |
| `TOKEN_SECRET` | Local-only JWT signing secret |
| `TOKEN_EXPIRE_IN_SECONDS` | `86400` |
| `CACHE_ENDPOINT`, `REDIS_ENDPOINT` | `127.0.0.1` |
| `CACHE_PORT`, `REDIS_PORT` | `6379` |
| `CACHE_LOC` | `cache` |
| `TZ` | `Asia/Kolkata` |
| `DEFAULT_COUNTRY_CODE` | `IN` |
| `ROLE_HANDLER` | `dbf` (uses `permissions/function-permission.js`) |
| `SMS_PACKAGE` | `two` |
| `PROJECT_NAME` | `f12-sm` |
| `MODULE_FOLDER` | `{"user":"f12-node-user-app","organization":"f12-node-organization-app","campaign":"f12-node-campaign-app"}` |
| `SERVICE_ACCOUNT` | `local-disabled` (Firebase Admin SDK skipped locally) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_BUCKET_NAME`, `AWS_REGION`, `CLOUD_FRONT_URL`, `AWS_URL` | Safe local placeholder values |
| `SMTP_ENDPOINT`, `SMTP_PORT`, `SMTP_FROM_ADDRESS`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SENDER_EMAIL_ID` | Safe local placeholder values |
| `PLAY_STORE`, `APP_STORE` | Local placeholder URLs |

---

## 2. Main CMS Host (`f12-sm-root-cms-sparkit\f12-sm-root-cms-sparkit\.env.local`)

| Variable | Local Value / Convention |
|----------|--------------------------|
| `NEXTAUTH_URL` | `http://localhost:3000/` |
| `NEXTAUTH_SECRET` | Local-only shared NextAuth secret |
| `APIURL` | `http://localhost:3010` |
| `BASE_URL` | `http://localhost:3000/` *(trailing slash required by `_app.tsx`)* |
| `USER` | `http://localhost:3002/` *(trailing slash required by `next.config.mjs`)* |
| `UTL` | `http://localhost:3003/` *(trailing slash required by `next.config.mjs`)* |
| `SHORT_CODE` | `local` *(matches local seeded organization)* |

---

## 3. User CMS Remote (`f12-sm-user-cms-sparkit\f12-sm-user-cms-sparkit\.env.local`)

| Variable | Local Value / Convention |
|----------|--------------------------|
| `NEXTAUTH_URL` | `http://localhost:3002/` |
| `NEXTAUTH_SECRET` | Local-only shared NextAuth secret |
| `APIURL` | `http://localhost:3010` |
| `BASE_URL` | `http://localhost:3002` *(no trailing slash; used as `${BASE_URL}/images/LoginImage.jpeg`)* |
| `UTL` | `http://localhost:3003/` *(trailing slash required by `next.config.mjs`)* |
| `SHORT_CODE` | `local` |
| `ROLE_HANDLER` | `dbf` |

---

## 4. Utilities CMS Remote (`f12-sm-utilities-cms-sparkit\f12-sm-utilities-cms-sparkit\.env.local`)

| Variable | Local Value / Convention |
|----------|--------------------------|
| `NEXTAUTH_URL` | `http://localhost:3003/` |
| `NEXTAUTH_SECRET` | Local-only shared NextAuth secret |
| `BASE_URL` | `http://localhost:3003/` |
