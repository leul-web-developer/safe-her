# SAFEHER API

Base path: `/api/v1`. Requests and responses use JSON unless noted. State-changing authentication requests must include the exact configured frontend `Origin`; browser clients do this automatically. The API uses an HTTP-only `safeher_session` cookie and does not issue frontend-managed bearer tokens.

## Common errors

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [{ "path": "email", "message": "Invalid email" }]
  }
}
```

Unexpected server errors return `500` with a generic message. Validation errors are `400`; authentication errors are `401`; missing permissions or approval are `403`; duplicate emails are `409`; unavailable mail delivery is `503`.

## Health

### `GET /api/v1/health`

No authentication required. Reports only HTTP process reachability; it does not check the database.

## Authentication

### `POST /api/v1/auth/register`

Creates an account and sends a verification email (`201`). Required JSON:

```json
{
  "fullName": "Example Member",
  "email": "member@example.test",
  "phoneNumber": "+251 911 000 000",
  "password": "A_secure_password1!",
  "confirmPassword": "A_secure_password1!",
  "university": "Example University",
  "department": "Computer Science",
  "category": "STUDENT",
  "acceptTerms": true
}
```

Allowed categories: `STUDENT`, `SENIOR_STUDENT_MENTOR`, `GRADUATE`, `LECTURER`, `WOMEN_ENTREPRENEUR`, `UNIVERSITY_GENDER_AFFAIRS_OFFICER`, and `NGO_PARTNER`. Passwords must contain at least 12 characters with uppercase, lowercase, a number, and a symbol. Institutional officer and NGO accounts require out-of-band approval. Privileged administrator, government, and caseworker roles cannot be assigned by public registration.

Success response (`201`): `{ "data": { "message": "Account created. Check your email to verify your address before signing in." } }`. If SMTP delivery fails after the account transaction, the API returns `503`; the account remains pending and the user can request another verification email.

### `POST /api/v1/auth/verify-email`

Consumes a one-time email token. JSON: `{ "token": "<token-from-email>" }`. Token is valid for 24 hours. Non-institutional accounts become active after verification; institutional categories remain pending approval.

### `POST /api/v1/auth/resend-verification`

JSON: `{ "email": "member@example.test" }`. Returns a generic `202` response to avoid account enumeration.

### `POST /api/v1/auth/login`

JSON: `{ "email": "member@example.test", "password": "A_secure_password1!", "rememberMe": false }`. On success, sets the HTTP-only session cookie and returns:

```json
{ "data": { "user": { "id": "...", "roles": ["STUDENT"], "permissions": ["dashboard:student:read"] } } }
```

`rememberMe` selects a 12-hour or 30-day server-side session. Email verification is required before login.

### `POST /api/v1/auth/logout`

Revokes the cookie-backed session and clears the cookie (`204`). Requires a trusted Origin.

### `POST /api/v1/auth/forgot-password`

JSON: `{ "email": "member@example.test" }`. Returns a generic `202` response regardless of account existence.

### `POST /api/v1/auth/reset-password`

JSON: `{ "token": "<token-from-email>", "password": "A_new_secure_password1!", "confirmPassword": "A_new_secure_password1!" }`. Reset tokens expire after one hour. All existing user sessions are revoked after a successful reset.

## Users

### `GET /api/v1/users/me`

Requires a valid session cookie. Returns the current user's own profile, registration category, account status, institution, roles, and permissions. Does not expose password hashes, session tokens, or other users' data.

The React `/profile` page currently displays this read-only account information; profile editing is not implemented.

## Client example

The React API client sends `credentials: "include"` for requests. Example for Postman:

- Set `Content-Type: application/json` for JSON requests.
- Set `Origin` to the configured frontend origin for state-changing auth requests.
- Keep the cookie jar enabled after login; do not copy the session token into frontend storage.

Academic, protection, scholarship, innovation, training, career, admin, and analytics endpoints are not implemented yet.
