# SAFEHER

**Together We Rise. Together We Lead. Together We Are Safe.**

SAFEHER is a women and youth empowerment platform foundation. The repository has separate static, React, and backend applications:

- Root `index.html`, `app.js`, and `styles.css`: preserved original static prototype.
- `frontend/`: React/TypeScript/Vite UI with login, registration, verification/reset forms, protected role dashboard shells, and API communication.
- `backend/`: Express/TypeScript API with authentication endpoints, Prisma PostgreSQL identity schema, migration, and role/permission seed.
- `docs/`: architecture, database, API, security, and deployment documentation.

Authentication depends on a configured PostgreSQL database and SMTP provider. Neither live database access nor email delivery has been verified. Dashboard module cards are explicit empty states; academic, scholarship, innovation, protection-case, career, analytics, and institution-management APIs are still incomplete. Do not treat this foundation as a production service or use it to receive real protection reports.

## Requirements

- Node.js 20 or later
- npm
- PostgreSQL/Neon and SMTP settings for end-to-end authentication

## Run locally on Windows PowerShell

Set up the backend in one terminal:

```powershell
Set-Location .\backend
Copy-Item .env.example .env
# Set DATABASE_URL and SMTP values in .env.
npm install
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Set up the frontend in another terminal:

```powershell
Set-Location .\frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Use `http://localhost:5173` for Vite and `http://localhost:5000/api/v1` for the API by default. Keep database and SMTP credentials only in `backend/.env` or a deployment secret manager.

## Verification

```powershell
Set-Location .\backend
npm run typecheck
npm test
npm run build

Set-Location ..\frontend
npm run typecheck
npm test
npm run build
```

See [API documentation](./docs/api-documentation.md), [security status](./docs/security.md), and [deployment instructions](./docs/deployment.md).
