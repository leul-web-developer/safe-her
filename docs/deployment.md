# Development and deployment

## Local development on Windows PowerShell

Use Node.js 20 or later. Run the backend and frontend in separate terminals.

Backend:

```powershell
Set-Location .\backend
Copy-Item .env.example .env
# Edit .env locally and provide DATABASE_URL and SMTP settings.
npm install
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed
npm run typecheck
npm test
npm run dev
```

Frontend:

```powershell
Set-Location .\frontend
Copy-Item .env.example .env
npm install
npm run typecheck
npm test
npm run dev
```

The API defaults to `http://localhost:5000`; Vite defaults to `http://localhost:5173`. `backend/.env` must use `FRONTEND_URL=http://localhost:5173`. `frontend/.env` contains only the public `VITE_API_BASE_URL`, normally `http://localhost:5000/api/v1`.

The database migration and role seed require a configured PostgreSQL database. Registration and email verification/password reset require configured SMTP. Without those services, do not claim authentication works end-to-end.

## Deployment status

No Vercel, Render, or Neon deployment has been configured or verified. Before deployment, set `DATABASE_URL` and SMTP credentials using the hosting provider's secret manager, set the exact HTTPS frontend origin, ensure secure cookies and database TLS, run reviewed migrations, and test registration, login, logout, reset, authorization, backups, monitoring, and incident response against staging. If the deployed frontend and API are cross-site, set `SESSION_COOKIE_SAME_SITE=none`; production mode then sets the cookie's `Secure` attribute.

The health endpoint indicates only that the HTTP API process responds. Do not deploy the preview as a real reporting or case-management service.
