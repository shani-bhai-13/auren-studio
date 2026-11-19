# AUREN Studio API — Production Operations Runbook

This is an operational checklist for the current starter backend. It is not a certification that the application is production-secure.

## Required environment

- `NODE_ENV=production`
- `DATABASE_URL` points to the production PostgreSQL database using `postgres://` or `postgresql://`.
- `DATABASE_SSL=true`; certificate verification remains enabled.
- `ADMIN_EMAIL` is a real administrator mailbox.
- `ADMIN_PASSWORD` is unique, 16+ characters, and includes upper-case, lower-case, and numeric characters. Store it in the hosting provider's secret manager, never in Git.
- `ALLOWED_ORIGINS` contains only exact HTTPS browser origins, comma-separated, with no wildcard or path.
- `TRUST_PROXY` remains `false` unless the deployment topology has a known trusted proxy hop count.
- `VITE_API_BASE_URL` points to the deployed API origin when building the frontend for server-backed mode.

## Deploy sequence

1. Provision PostgreSQL and a least-privilege application user.
2. Configure secrets and allowed origins in the hosting platform.
3. Run `npm ci` from the project root.
4. Run `npm test`, `npm run server:check`, `npm run typecheck`, `npm run lint`, and `npm run build`.
5. Apply migrations with `npm run db:migrate` using the production environment.
6. Deploy the API and verify `GET /api/health` returns 200.
7. Verify `GET /api/ready` returns 200 and reports the database as `ok`.
8. Deploy the frontend with the correct `VITE_API_BASE_URL` build variable.
9. Perform a controlled login, inquiry submission, content update, PDF upload/download, logout, and role-permission smoke test.
10. Take a database backup and perform a restore drill against a disposable database before opening public traffic.

## Monitoring and troubleshooting

- `GET /api/health` checks process liveness only. A 200 does not prove the database is available.
- `GET /api/ready` checks PostgreSQL connectivity. A 503 means the instance should not receive application traffic.
- Every response includes `X-Request-Id`. Use it to correlate client reports with structured server logs.
- Request logs include method, path, status, duration, and request ID; they intentionally omit query strings, request bodies, and cookies.
- Repeated 429 responses indicate rate limiting. Current rate limits are in-memory and per process; multi-instance production requires a shared store.
- Do not send database dumps, inquiry CSV exports, session cookies, passwords, or résumé files to public issue trackers.

## Recovery

1. Restrict access if compromise or data exposure is suspected.
2. Rotate administrator credentials and hosting/database secrets.
3. Revoke active admin sessions (or delete the relevant rows from `admin_sessions` through a controlled DBA procedure).
4. Preserve relevant logs and backups for investigation.
5. Restore only after confirming the target database and backup integrity. Restore is destructive; follow the documented `RESTORE_CONFIRM=YES` guard and rehearse on a disposable database.
6. Review access logs, admin activity, and affected records before reopening access.

## Still required before a real launch

- Shared/distributed rate limiting, MFA, password reset and account recovery.
- Managed secrets, centralized monitoring, alerting, and tested disaster recovery.
- Private object storage and malware scanning for uploaded files.
- A full security review, privacy/retention policy, and legal review of public content.
- Live database, browser end-to-end, accessibility, load, and penetration testing.
