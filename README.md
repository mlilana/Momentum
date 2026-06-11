# ⚡ Momentum — Habit Tracker

A full-stack habit tracker that satisfies six core capabilities:

| Capability | Implementation |
|---|---|
| **Backend** | Node.js + Express + TypeScript (layered: routes → controllers → services) |
| **Frontend** | React + Vite + TypeScript (circular + grid progress views) |
| **Database** | Prisma ORM with the `sqlserver` provider → **Azure SQL** (LocalDB/Docker locally) |
| **Authentication** | Google OAuth (Passport) + backend-issued **JWT**; provider abstracted for GitHub/AAD B2C |
| **Cloud deployment** | Azure via `azd` + Bicep (App Service, Static Web Apps, Azure SQL, App Insights) |
| **Public API** | Swagger UI at `/api/docs` + unauthenticated `GET /api/quotes` |

```
Momentum/
├── backend/      # Express + Prisma API
├── frontend/     # Vite + React SPA
├── infra/        # Bicep (Azure resources)
└── azure.yaml    # azd service map
```

---

## Prerequisites

- **Node.js 20+**
- A local SQL Server. Either:
  - **SQL Server LocalDB** (Windows; ships with Visual Studio / SQL Server Express), or
  - **Docker** mssql: `docker run -e "ACCEPT_EULA=Y" -e "SA_PASSWORD=Your_strong_Pass123" -p 1433:1433 -d mcr.microsoft.com/mssql/server:2022-latest`

> The app runs **without Google credentials** — a local "dev login" signs you in as a seeded demo user so you can try everything immediately.

---

## Local development

### 1. Backend

```powershell
cd backend
copy .env.example .env       # then edit DATABASE_URL if needed
npm install
npm run prisma:migrate       # creates tables (name the migration e.g. "init")
npm run seed                 # loads demo user, habits, and a group
npm run dev                  # http://localhost:4000  (docs at /api/docs)
```

Pick the `DATABASE_URL` in `.env` that matches your DB:

```ini
# LocalDB (Windows, integrated auth)
DATABASE_URL="sqlserver://localhost;database=momentum;integratedSecurity=true;trustServerCertificate=true"

# Docker mssql
DATABASE_URL="sqlserver://localhost:1433;database=momentum;user=sa;password=Your_strong_Pass123;encrypt=true;trustServerCertificate=true"
```

### 2. Frontend

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev                  # http://localhost:5173
```

Open http://localhost:5173, click **Sign in with Google** (uses dev login if no
credentials are set), then create habits, toggle days on the **Progress** page
(switch between circular and grid views), and check the **Groups/Leaderboard**.

---

## Public API

- **Swagger UI:** http://localhost:4000/api/docs
- **OpenAPI JSON:** http://localhost:4000/api/openapi.json
- **Public endpoint (no auth):** `GET http://localhost:4000/api/quotes`

All other `/api/*` routes require an `Authorization: Bearer <JWT>` header. The
JWT is issued by the backend after OAuth and rejected when missing/invalid.

---

## Google OAuth setup (optional)

1. Go to the [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (type: *Web application*).
3. Authorized redirect URI (local): `http://localhost:4000/auth/google/callback`
4. Put the client id/secret in `backend/.env`:
   ```ini
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   ```
5. Restart the backend. The login button now uses real Google sign-in.

For production, add the deployed callback URI:
`https://<your-api>.azurewebsites.net/auth/google/callback`.

---

## Microsoft Entra ID (Azure AD) setup (optional)

1. Go to the [Microsoft Entra admin center](https://entra.microsoft.com) → **App registrations** → **New registration** (or use the Azure Portal → *Microsoft Entra ID*).
2. Set a name (e.g. `Momentum`) and choose the supported account types:
   - *Accounts in this organizational directory only* → use your **tenant ID**.
   - *Accounts in any organizational directory and personal Microsoft accounts* → use `common`.
3. Under **Redirect URI**, choose platform **Web** and add (local):
   `http://localhost:4000/auth/microsoft/callback`
4. After creating the app, copy the **Application (client) ID** and **Directory (tenant) ID** from the *Overview* page.
5. Go to **Certificates & secrets** → **New client secret**, then copy the secret **Value** (not the Secret ID).
6. Under **API permissions**, ensure **Microsoft Graph → Delegated → `User.Read`** is present (added by default).
7. Put the values in `backend/.env`:
   ```ini
   MICROSOFT_CLIENT_ID=...
   MICROSOFT_CLIENT_SECRET=...
   MICROSOFT_TENANT_ID=...   # tenant GUID, or 'common'
   ```
8. Restart the backend. The login page now shows a working **Sign in with Microsoft** button.

For production, add the deployed callback URI:
`https://<your-api>.azurewebsites.net/auth/microsoft/callback`.

---

## Deploy to Azure (`azd`)

Requires the [Azure Developer CLI](https://learn.microsoft.com/azure/developer/azure-developer-cli/install-azd).

```powershell
azd auth login
azd up
```

`azd up` provisions (via `infra/`):

- **Azure SQL** — serverless General Purpose (`GP_S_Gen5_1`, auto-pause) database `momentum`
- **Azure App Service** (Linux, Node 20) — the API
- **Azure Static Web Apps** — the frontend
- **Application Insights** + Log Analytics — monitoring

You'll be prompted for `SQL_ADMIN_PASSWORD` and `JWT_SECRET` (and optionally the
Google credentials). After provisioning:

1. Run migrations against Azure SQL: set `DATABASE_URL` to the Azure connection
   string (shown in `azd` outputs) and run `npm run prisma:deploy` from `backend/`.
2. Update the Google OAuth redirect URI to the deployed API URL.
3. Smoke-test the deployed `WEB_BASE_URL` and `API_BASE_URL`.

> **Azure SQL is fully supported by Prisma** via the `sqlserver` provider. The
> connection string requires `encrypt=true` for Azure SQL.

---

## Architecture notes & extension points

- **Auth provider abstraction** (`backend/src/auth/providers.ts`): swap Google
  for GitHub or Azure AD B2C by adding a strategy that produces a
  `NormalizedProfile` — routes and middleware stay unchanged.
- **Quotes** (`backend/src/services/quoteService.ts`): fetches a public quotes
  API, caches the daily quote with `node-cache`, and falls back to a local pool
  when offline.
- **Streak calculation** lives in `backend/src/services/leaderboardService.ts`.
- **Not implemented (documented extension points):** push notifications /
  reminders and AI habit suggestions.