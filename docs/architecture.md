# SAFEHER architecture

## Repository layout

- Root `index.html`, `app.js`, and `styles.css`: preserved static prototype.
- `frontend/`: separate React, TypeScript, and Vite application.
- `backend/`: separate TypeScript and Express REST API.
- `backend/prisma/`: PostgreSQL Prisma schema, initial migration, and permission seed.
- `docs/`: architecture, database, API, security, and deployment notes.

The React application calls the API through `frontend/src/api/`. Its public API origin is configured with `VITE_API_BASE_URL`; no database credentials or private secrets belong in frontend configuration.

## Runtime and current implementation

The API uses JSON envelopes under `/api/v1`, CORS restricted to `FRONTEND_URL`, Helmet, a 100 KB JSON body limit, general and authentication rate limits, trusted-Origin checks on authentication mutations, and centralized sanitized errors.

Authentication endpoints use Prisma-backed PostgreSQL records and a server-side session cookie. Session identifiers are random opaque values; only SHA-256 hashes are persisted. Authentication is not operational until a database and SMTP service are configured, and no live Neon connection or email delivery has been verified.

The frontend includes the original overview, login, registration, email verification, password reset, and protected role dashboard routes. Role dashboards use the signed-in user's server-returned roles and permissions. Module cards show explicit empty states; they do not represent live course, scholarship, case, employment, or analytics data.

## Brand system

SAFEHER uses centralized React CSS tokens in `frontend/src/styles.css` and a set of consistent SVG variants in `frontend/public/brand/`. The current palette uses deep purple `#3B0878`, dark purple `#25064F`, magenta `#E60073`, soft pink `#F8DDE6`, warm cream `#FFF8F3`, white, and gold `#C69A48`. The logo artwork is an original interpretation of the supplied motifs (woman profile, protective shield, graduation cap, and lock); no reference image was present in the workspace when it was drawn.

## Planned boundaries

Core academic, community, scholarship, innovation, protection, academy, career, and analytics APIs remain future work. Keep Prisma access in the backend. Protection data must be separated from general profile and analytics data, authorized by explicit permissions and case assignments, and excluded from ordinary logs and notifications. AI must never independently investigate reports, determine guilt, or make legal decisions.
