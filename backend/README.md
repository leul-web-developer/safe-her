# SAFEHER backend

This is the separate TypeScript/Express API project. It provides cookie-backed authentication routes, `/users/me`, a health endpoint, a Prisma PostgreSQL schema and initial migration, and role/permission seed definitions. Academic, scholarship, protection, career, and other domain APIs are not implemented.

## Windows PowerShell setup

From the repository root:

```powershell
Set-Location .\backend
Copy-Item .env.example .env
# Edit .env locally; never commit it or send credentials in chat.
npm install
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed
npm run typecheck
npm test
npm run dev
```

The development API listens on `http://localhost:5000`. Check process health with:

```powershell
Invoke-RestMethod http://localhost:5000/api/v1/health
```

The health endpoint is not a database health check. `DATABASE_URL` must point to a PostgreSQL/Neon database before migrations and auth routes work. SMTP settings are required to deliver verification and password-reset email. No live credentials are included or have been tested.

## Configuration and security

See `.env.example` for server-only settings. Configure `FRONTEND_URL` to the exact browser origin. Auth uses HTTP-only session cookies, Argon2id password hashes, hashed one-time email/reset tokens, trusted-Origin checks, request validation, auth rate limits, and permission-code authorization. Never place secrets in `frontend/`.

For endpoint contracts and known limitations, see `../docs/api-documentation.md` and `../docs/security.md`.
