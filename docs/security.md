# SAFEHER security status

## Implemented controls

- Passwords are hashed with Argon2id; password hashes are never returned by API responses.
- Authentication uses random opaque session tokens in HTTP-only cookies; only SHA-256 token hashes are persisted. Sessions expire, can be revoked, and use `SameSite` settings; production cookies are secure.
- Email verification and password-reset links use cryptographically random, single-use tokens stored only as hashes. Password resets revoke existing sessions.
- Public registration has a fixed category allowlist and cannot assign privileged administrator, government, or caseworker roles. Institutional categories remain pending approval.
- RBAC is permission-code based. Authorization middleware requires an active account and all requested permissions. Seeded ordinary university administrators have no protection-case permissions; caseworker permissions are limited to assigned cases.
- Authentication mutation endpoints require a trusted `Origin`, use a dedicated rate limiter, and validate JSON using Zod.
- CORS is restricted to `FRONTEND_URL`; Helmet, a JSON request-size limit, centralized error handling, and safe error messages are enabled.
- Sensitive tokens and payloads are omitted from ordinary logs. Audit records store event codes and resource references, not request bodies.
- The frontend uses credentialed API calls and does not store auth tokens in `localStorage`.

## Remaining work and limitations

- No database URL, SMTP settings, or deployment secrets were available. Live database connectivity, migration application, registration, login, email delivery, and password reset have not been integration-tested.
- Account approval and privileged-role assignment require a trusted operational process; no approval/admin API exists yet.
- Core APIs and the confidential protection case module are not implemented. Dashboards show empty states rather than fabricated records.
- Database encryption-at-rest and in-transit settings depend on the chosen Neon deployment; retention, deletion, incident response, backup, access review, and key-rotation procedures still need operational design.
- HTTPS is required in deployment. Configure an exact production `FRONTEND_URL`, secure cookie settings, database TLS, SMTP credentials, and provider-managed secret storage.
- Do not collect real protection reports through the current application. Anonymous reporting, secure case assignment, referrals, audit access, legal retention, and crisis workflows need specialist review before launch.

This implementation is a development foundation, not a security certification or production-ready national case-management service. AI, if added later, must never independently investigate complaints, determine guilt, or make legal decisions.
