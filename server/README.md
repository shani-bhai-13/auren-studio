# AUREN Studio API server

This is a runnable Node.js / Express API foundation backed by PostgreSQL. It is separate from the Vite frontend process.

## Requirements

- Node.js 22.12+ and npm 10+
- PostgreSQL 14+
- Root project dependencies installed with `npm install`

## Local setup

1. Create a PostgreSQL database and user. Example database name: `auren_studio`.
2. Copy the root `.env.example` to `.env` and set `DATABASE_URL`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters. Set `VITE_API_BASE_URL=http://localhost:4000` and `ALLOWED_ORIGINS=http://localhost:5173` for local development. For production, use a unique 16+ character ADMIN_PASSWORD, HTTPS-only ALLOWED_ORIGINS, and DATABASE_SSL=true. Configuration is validated at startup.
3. Run `npm run db:migrate` from the repository root. Migrations are applied in filename order and recorded in `schema_migrations`.
4. Run `npm run server` in one terminal.
5. Run `npm run dev` in another terminal.
6. Visit `/admin/login` and use the admin email/password from `.env`. The server creates the first admin account at startup if it does not already exist.

## Implemented endpoints

- `GET /api/health` — process liveness check (does not depend on PostgreSQL).
- `GET /api/ready` — checks whether PostgreSQL is reachable; returns HTTP 503 when the database is unavailable.
- `POST /api/auth/login` — verifies the configured admin account and sets an HttpOnly session cookie.
- `GET /api/auth/me` — validates the server-side session.
- `POST /api/auth/logout` — revokes the session.
- `POST /api/inquiries` — validates and stores a public inquiry.
- `GET /api/admin/inquiries` — authenticated, filtered and paginated inquiry list (up to 500 per page).
- `GET /api/admin/inquiries/stats` — authenticated inquiry totals by status.
- `PATCH /api/admin/inquiries/:id` — authenticated status, priority and internal-note updates.
- `DELETE /api/admin/inquiries/:id` — authenticated inquiry deletion.
- `GET /api/content/:kind` — public published portfolio/service records.
- `GET /api/admin/content/:kind` — authenticated content listing.
- `POST /api/admin/content/:kind`, `PUT /api/admin/content/:kind/:id`, `DELETE /api/admin/content/:kind/:id` — authenticated content CRUD.
- `GET /api/settings/site-profile` — public studio profile.
- `PUT /api/admin/settings/site-profile` — authenticated studio profile update.
- `GET /api/resume` and `GET /api/resume/file` — public résumé metadata and PDF.
- `GET /api/admin/resume`, `POST /api/admin/resume`, `DELETE /api/admin/resume` — authenticated résumé management; PDF upload is capped at 5 MB and checks the PDF signature.

## Security included in this foundation

- Password hashes use Node's built-in scrypt; plaintext passwords are not stored.
- Random session tokens are stored only as SHA-256 hashes in PostgreSQL.
- Session cookies are HttpOnly, SameSite=Strict, and Secure in production.
- Server-side session expiry, origin allow-list, JSON body size limit, basic in-memory rate limits, Helmet headers and parameterized SQL queries.
- Admin endpoints enforce server-side authentication.

## Production work still required

This is a first production-oriented backend foundation, not a completed security audit. Before public launch add persistent/distributed rate limiting, MFA and password reset, audit logs, monitoring, database backup/restore drills, a managed secrets service, a reviewed CORS/CSRF deployment policy, email delivery, object storage for media/PDFs, and operational alerting. Configure TLS and managed PostgreSQL networking. Review proxy settings before enabling `TRUST_PROXY`.

When `VITE_API_BASE_URL` is configured, the contact form, inquiry manager, portfolio/service editor, public published-content views, studio profile, and dashboard content counts use the server API. Without that setting they fall back to browser-local IndexedDB. When the API is configured, résumé PDFs are stored in PostgreSQL `resume_documents` (5 MB maximum); without it, they remain browser-local. Interface preferences and workspace backup/restore remain browser-local. The contacts directory and notifications are derived from the inquiry list, so they reflect the selected API or local data source. The inquiry adapter currently requests the first 500 records; use server-side pagination for larger workspaces.


## Résumé file storage note

The starter API stores one active PDF as PostgreSQL BYTEA to make the first server-backed workflow runnable without an additional storage vendor. This is suitable only for a small, low-volume document. For production media libraries, migrate to private object storage, add malware scanning, signed download URLs, retention/audit policies, and tested database backup/restore. Public PDF delivery is intentionally unauthenticated because the public résumé page links to it.


## Batch 15 additions

- Apply migration `004_activity_logs.sql` after the existing migrations to create the admin activity history.
- `GET /api/admin/contacts` aggregates unique contacts from inquiry email addresses; it is not an external address-book sync.
- `GET /api/admin/notifications` returns the latest inquiries with `new` status. Marking an inquiry as reviewing removes it from this derived notification list. These are in-app alerts, not push notifications.
- `GET /api/admin/activity?page=1&limit=30` returns paginated audit events. Events are recorded for inquiry submissions and changes, content changes, profile updates, and résumé upload/removal.
- Audit records intentionally avoid storing inquiry message bodies, passwords, session tokens, or résumé bytes. Activity metadata is limited to operational fields.


## Batch 17 — roles, sessions, exports, and database backup

### Role permissions
- Admins can manage team accounts, update studio profile and résumé, change inquiry records, and access all management tools.
- Editors can sign in and manage portfolio/service content. Inquiry and analytics views are read-only; team, profile, résumé, inquiry mutation and account administration endpoints require the `admin` role.
- This is a deliberately restrictive baseline. Review permissions against the actual team workflow before production.

### Session controls
- `GET /api/auth/sessions` lists the signed-in user's sessions without exposing tokens.
- `DELETE /api/auth/sessions/:id` revokes one of that user's other sessions.
- `POST /api/auth/sessions/revoke-others` revokes all other sessions for the current account.
- Session listing and revocation are self-service; users cannot inspect another account's sessions.
- Requests receive an `X-Request-Id`; structured request logs omit query strings, cookies, and request bodies.
- JSON parse and body-size errors return explicit 400/413 responses with a request ID.
- PostgreSQL pool queries have connection, statement, and query timeouts; production startup requires database TLS.

### CSV export
- `GET /api/admin/inquiries/export.csv` exports up to 10,000 matching inquiries and accepts the same `status`, `priority`, and `search` filters as the inquiry list. It is Admin-only and escapes spreadsheet formula prefixes. The CSV contains personal data and internal notes; store it securely.

### PostgreSQL backup and restore
- Install PostgreSQL client tools (`pg_dump` and `pg_restore`) on the machine running the commands.
- `npm run db:backup` creates a custom-format dump under `backups/` (or `BACKUP_DIR`). The password is passed through the child process environment, not command-line arguments. Backup files are git-ignored.
- Restore is destructive: first take a fresh backup, verify the target database, then run `RESTORE_CONFIRM=YES npm run db:restore -- backups/file.dump`. The restore uses `pg_restore --clean --if-exists`; test it against a disposable database before production use.
- These scripts have not been tested against a live PostgreSQL instance in this environment. Keep encrypted off-site backups and perform regular restore drills.

### Additional controls
- Admin-only routes enforce role checks server-side. Editors may only mutate portfolio and service content; their access to inquiry records is read-only.
- Rate-limit bucket cleanup now bounds stale in-memory entries opportunistically. It is still per-process and not suitable as a distributed production limiter.


## Batch 18 — runtime hardening and automated server tests

- Startup configuration validation checks PostgreSQL URL format, admin email/password strength, port range, allowed origins, production HTTPS origins, production database TLS, and trusted proxy configuration.
- Added `/api/health` liveness and `/api/ready` database readiness endpoints.
- Added request IDs and structured request/error logs. Logs deliberately omit query strings, cookies, and request bodies.
- Added explicit malformed JSON and oversized request body responses.
- Added PostgreSQL pool connection/query/statement timeouts and application name.
- Added HTTP request/header/keep-alive timeouts and a guarded graceful shutdown path.
- Added Node built-in tests for password hashing, session token digests, environment validation, origin enforcement, and request error handling. Run with `npm test`.

The automated tests are unit tests and do not replace a live PostgreSQL integration test, dependency-backed frontend build, penetration test, or deployment verification. Production still needs shared rate limiting, MFA, managed secrets, monitoring, and a formal security review.
