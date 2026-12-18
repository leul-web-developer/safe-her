# Database schema

## Implemented identity foundation

`backend/prisma/schema.prisma` defines the current PostgreSQL schema. The initial migration is at `backend/prisma/migrations/20260610000100_auth_foundation/migration.sql`. It was generated and the Prisma schema validates, but the migration has **not** been applied to a live database.

Models and important relations:

- `University` has many `Department` and `User` records. Its normalized name is unique.
- `Department` belongs to a university; `(universityId, normalizedName)` is unique.
- `User` belongs to a university and department and has a unique email, Argon2id password hash, registration category, verification/approval status, timestamps, role assignments, sessions, one-time tokens, and audit events.
- `Role` and `Permission` are connected many-to-many through `RolePermission`.
- `UserRole` connects users to roles and records assignment time. A public registration request cannot choose arbitrary roles.
- `AuthSession`, `EmailVerificationToken`, and `PasswordResetToken` store only hashes of opaque random tokens. User deletion cascades to these records.
- `AuditLog` records event codes and resource references without storing request payloads or protection narratives.

Indexes cover user status and creation time, institution membership, role/permission lookups, session expiry/revocation, token expiry, and audit lookups.

The role seed is `backend/prisma/seed.ts`. It creates permissions independently from role names. Ordinary university administrators have no case-content permission. Only the caseworker role has `protection:assigned:*` permissions. Privileged roles are seeded as definitions only; no privileged user is created or assigned.

## Not yet modeled

Academic courses and progress, community groups, scholarships, startups, training, jobs, protection cases/assignments/referrals, and notifications are not yet present in the Prisma schema. Their data model and privacy rules must be designed before implementation. In particular, do not add confidential protection content to general profiles, analytics, or ordinary notifications.

## Neon setup

1. Create a Neon PostgreSQL database and copy its connection URL into the server-only `backend/.env` as `DATABASE_URL`.
2. Keep credentials in the ignored local `.env` or the deployment secret manager; never put them in the frontend or commit them.
3. Generate/check Prisma client with `npm run prisma:generate`.
4. Apply migrations only after reviewing the target database and migration plan: `npm run prisma:migrate` for development or `npx prisma migrate deploy` for a deployment.
5. Seed role and permission definitions with `npm run prisma:seed`.

No live database connection or migration application has been tested because no database credentials were available.
