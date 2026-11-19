# AUREN Studio API Contract — v1 foundation

This document defines the first server boundary. It is a contract, not a running backend. The frontend API client is opt-in through `VITE_API_BASE_URL`; when unset, existing browser-local demo behavior remains unchanged.

## Base conventions

- Base URL: configured with `VITE_API_BASE_URL` (for example `https://api.example.com`).
- JSON requests and responses use `Content-Type: application/json`.
- Health check: `GET /api/health`.
- Errors use `{ "message": "Human-readable explanation", "code": "OPTIONAL_CODE" }`.
- All timestamps are ISO-8601 UTC strings.
- Public endpoints must validate and rate-limit input server-side. Never trust frontend validation.

## Health response

`200 OK`

```json
{
  "status": "ok",
  "service": "auren-studio-api",
  "timestamp": "2026-11-19T00:00:00.000Z",
  "version": "1.0.0"
}
```

## Public inquiry creation

`POST /api/inquiries`

Request:

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "company": "Example Co",
  "projectType": "Frontend engineering",
  "budget": "Under $1,000",
  "message": "We need a responsive marketing website for our new product."
}
```

Successful response: `201 Created` with `{ "data": { ...inquiry } }`. The API assigns the ID, status, priority and timestamps. Public callers must never be allowed to set `status`, `priority`, or `internalNotes`.

## Admin inquiry operations (planned)

- `GET /api/admin/inquiries?status=&priority=&search=&page=&limit=`
- `GET /api/admin/inquiries/:id`
- `PATCH /api/admin/inquiries/:id` — allow-listed status, priority and internal note fields only.
- `DELETE /api/admin/inquiries/:id`

These endpoints must require server-side authorization and role checks. They are not implemented in this repository yet.

## Content operations (planned)

- `GET /api/content/portfolio` — published items only for public clients.
- `GET /api/content/services` — published items only for public clients.
- `GET /api/admin/content/:kind` — authenticated management list.
- `POST /api/admin/content/:kind`, `PATCH /api/admin/content/:kind/:id`, `DELETE /api/admin/content/:kind/:id` — authenticated and validated.

## Security requirements before connecting production data

1. Use a maintained server framework and parameterized database queries.
2. Hash passwords with Argon2id or bcrypt; never store plaintext passwords.
3. Use secure, HttpOnly, SameSite cookies for browser sessions; add CSRF protection where applicable.
4. Add strict CORS allow-lists, rate limiting, request-size limits, spam protection and server-side validation.
5. Authorize every admin request on the server. Frontend route guards are only a UX layer.
6. Keep secrets in server environment variables; never use `VITE_` variables for secrets.
7. Store PDFs and images in private object storage with controlled public delivery; do not place binaries in SQL JSON columns.
8. Add audit logging, monitoring, automated backups, restore drills and a documented data-retention policy.
