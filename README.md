# AUREN Studio

**Digital Experiences, Engineered.**

AUREN Studio is a fictional premium digital studio website and interactive frontend demonstration built as a flagship portfolio project.

> The studio, client work, project records and administration experience are illustrative. The admin area uses browser-side demo authentication and local data storage; it is not a production-secure backend or shared multi-user system.

## Technology

- React + TypeScript
- Vite
- React Router
- CSS design tokens and responsive styles
- Browser IndexedDB for local inquiry persistence
- Session Storage for demo login state

## Requirements

- Node.js 22 LTS or a compatible supported Node.js release
- npm

## Development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Demo administration

- URL: `/admin/login`
- Email: `admin@auren.studio`
- Password: `AurenDemo2026!`

These credentials are intentionally public demonstration credentials. Never reuse them for a real service.

## Local data behavior

Project inquiries are saved in IndexedDB in the current browser. Demo authentication is stored in Session Storage. Data is not remotely synchronized, and clearing browser data can remove locally saved records.

## Deployment

The application is a Vite single-page application. Configure the hosting provider to serve `index.html` as the fallback for application routes. Do not deploy `node_modules` or the local `dist` directory as source files.

## Admin content management (Batch 02)

The protected demo workspace now includes local Portfolio and Services managers. Records can be created, edited, searched, published/unpublished, and deleted. Data is stored in IndexedDB in the current browser. The database upgrade preserves the existing inquiries store.

Workspace preferences are also saved locally. Toast feedback and an accessible reusable modal primitive are available for admin workflows.

**Important:** This is still a frontend-only local demo. Content records are not yet connected to the public portfolio/service pages, and local browser storage is not a production security or backup strategy. Clearing browser site data can remove these records. Do not store sensitive information here.

### Batch 02 files
See `docs/DEVELOPMENT_STATUS.md` for the implemented scope and remaining limitations.

## Public content publishing (Batch 03)

Portfolio projects and services created in the admin workspace are stored in this browser's IndexedDB. Mark a record as **Published** to make it appear on the public `/work` or `/services` page and to enable its detail route. Draft records remain private to the local admin content manager. If no published records exist for a collection, the site's original built-in concept content remains visible.

**Important:** this is still local browser storage. Published content is visible only in the same browser profile/device where it was created; it is not remotely hosted, shared between visitors, or synchronized to another device. A production deployment needs a server-backed content API before admin-managed content can be shared publicly.

## Homepage and studio profile (Batch 04)

The homepage Selected Work and Services sections now use published admin records, while retaining the original built-in content as a fallback. Portfolio records support an optional public image URL used in the homepage, Work listing, and managed case-study view. Admin Settings now includes a Studio Profile editor for the brand name, tagline, contact details, location, and social links; the public header, footer, and contact page read these settings. All of this remains browser-local demo functionality. Image URLs must be publicly accessible HTTP(S) links; direct file uploads and shared server storage are not included.

### Admin operations (Batch 05)

- **Contacts** builds a deduplicated directory from inquiry submissions.
- **Notifications** lists inquiries still marked `new`; marking one reviewed changes its status to `reviewing`.
- **Inquiries** can export the current filtered results as CSV.
- **Dashboard** shows actual local inquiry and content counts.

All of these records are stored in this browser's IndexedDB. The activity center is not a push-notification service, and the contact directory is not synced with an external address book. A shared production workflow requires a server-backed API and database.

## Workspace backup and inquiry triage

The Admin Settings page includes a versioned JSON backup export/import for the browser-local `content`, `preferences`, and `inquiries` IndexedDB stores. Restore merges records by ID/key and does not delete records absent from the backup. Keep backup files private: they may include client names, email addresses, inquiry messages, and internal notes. The inquiry manager also supports local priority labels and private internal notes. These features remain local to the current browser and are not a replacement for server-side storage or backups.

## Professional profile management (Batch 07)

The Admin sidebar now includes **Profile**. It manages the public professional role, introduction, summary, skills, education, experience, and achievements. The About page reads the saved introduction, summary, and any supplied background sections; the Expertise page uses the managed skills list when one is present and otherwise retains its original capability examples. Add only accurate, verified personal details. Profile data is stored in the same browser's IndexedDB and is included in the workspace backup through the existing `site-profile` preference record.

## Résumé publishing and public page (Batch 08)

The Admin sidebar includes a Résumé Manager. It accepts one PDF résumé up to 5 MB, provides an in-browser preview, and makes a download available on the public `/resume` page. The public résumé page also renders the profile details managed in Admin Profile (summary, skills, education, experience, and achievements); empty sections are omitted rather than populated with invented claims. The public header and footer link to this page, and public routes now update their document title and meta description.

The PDF and profile are stored in IndexedDB in the current browser only. This is a local demonstration, not a server upload or shared document host. Visitors on other devices will not receive the locally stored PDF. Workspace backup includes the PDF preference, which can increase backup size substantially; keep those backup files private.


## Deployment preparation (Batch 09)

- Recommended runtime: Node.js 22.16.0 (`.nvmrc`); package engine range is Node >=22.12.0 and npm >=10.
- Cloudflare Pages: build command `npm run build`, output directory `dist`. The `public/_redirects` file provides the SPA fallback.
- Vercel: import the repository and use the standard Vite build (`npm run build`) with output directory `dist`; `vercel.json` includes SPA rewrites and baseline response headers.
- Static hosting: `public/robots.txt` blocks crawler discovery of the demo admin routes. Add a sitemap only after selecting the real production domain.
- Public page titles, descriptions, Open Graph titles/descriptions, and Twitter card text update during client-side navigation.

Before launch:
1. Install dependencies with `npm ci`.
2. Run `npm run typecheck`, `npm run lint`, and `npm run build`.
3. Replace demo copy/contact details with verified business information.
4. Connect a server API, real authentication, shared CMS/media storage, and email delivery.
5. Configure a canonical production URL, sitemap, analytics/consent policy, and hosting-specific security policy.

The response headers are baseline hardening, not a substitute for a security review. The admin demo and IndexedDB records are still browser-local and must not be used for confidential production workflows.


## Admin workflow updates (Batch 10)

- Inquiry management supports selecting multiple visible records and applying a shared status update.
- Demo admin sessions expire after 8 hours of inactivity or 24 hours total. This is a client-side usability safeguard only; it does not provide server authentication or protect IndexedDB data from a determined user.


## API foundation (Batch 11)

- Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` only when a backend is available. Leave it blank to retain browser-local demo behavior.
- `src/services/api/ApiClient.ts` provides typed JSON request helpers, a 12-second default timeout, a health-check helper, and normalized API errors.
- Admin Settings includes an API health-check panel. A successful health check does not mean inquiry, content, or authentication workflows are remotely connected.
- `docs/api/CONTRACT.md` describes the proposed v1 endpoint contract and production security requirements.
- `server/database/migrations/001_initial_schema.sql` is a PostgreSQL starter schema for a future API. It is not automatically applied and no database server is bundled.
- The existing public contact form and Admin Dashboard remain on IndexedDB until the corresponding server endpoints and authenticated admin workflows are implemented.

## Backend API foundation (Batch 12)

A separate Express 5 API and PostgreSQL integration now live in `server/`. See [`server/README.md`](server/README.md) for setup, migrations, endpoints, and security limitations.

Quick start:
1. With npm registry access, run `npm install` to regenerate the currently stale `package-lock.json`, then verify a clean `npm ci`. The checked-in lockfile does not yet include all backend runtime dependencies; do not use `npm ci` until it has been refreshed.
2. Create a PostgreSQL database and copy `.env.example` to `.env`.
3. Set a unique admin email/password and local frontend origin.
4. Run `npm run db:migrate`, then `npm run server` and `npm run dev` in separate terminals.

When `VITE_API_BASE_URL` is blank, the app retains browser-local demo mode. When configured, public contact submissions and the admin login/session plus inquiry management use the API. Portfolio/service content and the rest of the workspace remain local until their server adapters are implemented.


## Batch 13 — server-backed content and studio profile

When `VITE_API_BASE_URL` is configured and the Batch 12 API plus PostgreSQL migrations are running:
- Public portfolio and service pages load published records from `GET /api/content/:kind`.
- Admin portfolio and service managers use authenticated CRUD endpoints under `/api/admin/content/:kind`.
- Studio profile reads from `GET /api/settings/site-profile` and saves through the authenticated `PUT /api/admin/settings/site-profile` endpoint.
- The dashboard content counts read from the connected API.

Without an API base URL, these features continue to use IndexedDB in local demo mode. Résumé documents, interface preferences, and workspace backup/restore remain local-only.

Batch 13 also routes contact submissions and admin inquiry list/status/priority/notes/delete/statistics through the server API when configured. The admin inquiry interface continues to fall back to IndexedDB when the API URL is absent.


## Batch 14 — server-backed résumé PDF

When `VITE_API_BASE_URL` is configured, the résumé manager uploads a PDF (maximum 5 MB) to the authenticated API and the public résumé page serves the published document from the API. The starter stores one active PDF in PostgreSQL `BYTEA`; for a larger production media library, use private object storage, malware scanning, signed URLs, and tested backup/restore. Without an API URL, résumé documents continue to use this browser's IndexedDB.


## Batch 15 — contacts, notifications, and audit history

- The Admin Contacts page uses an authenticated API aggregation when the server is configured; local demo mode still derives contacts from local inquiries.
- Notifications are derived from new inquiry records and are shared through the API when configured. They are not browser push notifications.
- Added a paginated Admin Activity Log and PostgreSQL migration `004_activity_logs.sql`. Key inquiry, content, profile, and résumé operations write audit events.
- The Inquiries page now uses server-side search, status/priority filtering, and 50-record pagination in connected mode. Local demo mode retains equivalent filtering and pagination over IndexedDB records.


## Batch 16 — team access, password management, and analytics

- Admin-only team account endpoints support creating administrator/editor accounts and changing role or active state. The final active administrator cannot be demoted or deactivated; an administrator cannot deactivate or demote their own account.
- Authenticated users can change their own password after verifying the current password. New passwords require 12+ characters with upper-case, lower-case, and a number. Other sessions for that account are revoked after a successful change.
- The dashboard includes a 14-day inquiry chart and 7-/30-day totals. The connected API computes these from PostgreSQL; local demo mode computes them from local inquiries.
- Team access is available at `/admin/team` and requires a configured server. Account creation does not send email invitations; deliver credentials through a separate secure channel and require password changes.
- The editor role is enforced by the API: editors can manage portfolio/service content and have read-only inquiry access; team, profile, résumé, inquiry mutations, and CSV export are Admin-only.

## Batch 17 — roles, sessions, and database safety

- Admin and Editor permissions are enforced by the API. Editors can create and manage portfolio/service content; inquiry access is read-only; team, profile, résumé, inquiry mutations and full CSV export are Admin-only.
- Admin Settings includes a signed-in account session list and controls to revoke other sessions.
- Connected server sessions expire after 30 minutes without activity or 8 hours absolute; the server refreshes `last_seen_at` on authenticated requests. Logout is idempotent and clears the session cookie even when the session has already expired.
- Server inquiry export is available as a filtered Admin-only CSV endpoint; exports contain sensitive inquiry data.
- PostgreSQL backup: `npm run db:backup` (requires `pg_dump`). Restore: `RESTORE_CONFIRM=YES npm run db:restore -- path/to/file.dump` (requires `pg_restore` and is destructive; test on a disposable database first).
- Database dump files are written to `backups/` by default and are git-ignored. Encrypt and store backups securely.


## Batch 18 — API runtime hardening

The API now validates production environment configuration at startup, separates liveness (`/api/health`) from database readiness (`/api/ready`), emits request IDs and privacy-conscious structured logs, handles malformed/oversized JSON explicitly, applies database query timeouts, and performs guarded graceful shutdown. Run the built-in server unit tests with `npm test`. These checks do not replace live database integration or a production security audit.


## Batch 19 — release QA, sitemap, and accessibility

- Generate a production sitemap only after the final public domain is known: `SITE_URL=https://your-domain.example npm run sitemap`. This writes `public/sitemap.xml` and includes only the known public routes; admin paths are excluded.
- Update `public/robots.txt` with the deployed sitemap URL after generation. Do not submit the example domain.
- Keyboard focus indicators and reduced-motion preferences are included globally.
- Run `npm test` for backend security/configuration and sitemap tests, and `npm run server:check` for Node syntax validation.

### Release blocker identified
The checked-in `package-lock.json` has not been regenerated after the Express/PostgreSQL backend dependencies were added to `package.json`. An offline lockfile refresh is not possible without the missing npm registry metadata. Before deployment, run `npm install` with registry access, commit the regenerated lockfile, then verify `npm ci`, `npm run typecheck`, `npm run lint`, and `npm run build`. Do not use `npm ci` against the current mismatched lockfile.

## Performance and runtime resilience (Batch 20)

- Public and admin route modules are loaded with React lazy imports and a shared Suspense fallback. This lets the bundler create route-level chunks instead of loading every page in the initial JavaScript bundle.
- A top-level React error boundary provides a recovery screen if a page component throws during rendering or a lazy module fails to load.
- Run `npm test` to execute the Node-based server, sitemap, and route code-splitting checks.
- Route-level code splitting reduces initial JavaScript work, but actual Core Web Vitals and bundle sizes still need to be measured after a dependency-backed production build on the target hosting environment.


## Batch 21 — API contract checks and response handling

- The Node test suite checks that frontend API client calls correspond to declared Express routes and HTTP methods.
- API response parsing now handles malformed/non-JSON responses consistently, including PDF upload errors.
- `npm test` currently passes 19 tests. The full frontend typecheck/build and lint remain blocked until dependencies are installed.
- **Important:** `package-lock.json` is still stale because npm registry DNS/network access was unavailable when this batch was prepared. Regenerate it with `npm install` before using `npm ci` or deploying. See [`docs/DEVELOPMENT_STATUS.md`](docs/DEVELOPMENT_STATUS.md) for the exact validation results and remaining release blockers.

## Batch 22 — Admin route permissions

The Team, Professional Profile, and Résumé admin screens are now protected by a role-aware frontend route guard. Editors who manually enter those routes are redirected to the admin overview. API-side authorization remains authoritative; do not rely on the frontend guard as a security control. The dependency lockfile/build limitation documented in `docs/DEVELOPMENT_STATUS.md` is still unresolved pending npm registry access.

### Session and rate-limit behavior

The API applies independent in-memory rate-limit buckets to each configured route limiter. Limits are isolated per client IP and per endpoint within one server process. This is suitable only for a single-instance deployment; use a shared store such as Redis before running multiple API instances. The browser-only demo session uses the same 30-minute idle and 8-hour absolute expiry policy as the API session.
