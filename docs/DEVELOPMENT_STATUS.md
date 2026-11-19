# AUREN Studio — Development Status

## Batch 02 — Admin content foundation

### Implemented
- IndexedDB schema upgraded to version 2 without deleting existing inquiry data.
- Added a typed content repository for portfolio and service records (create, update, list, delete).
- Replaced the admin Projects, Portfolio, and Services placeholders with a functional local content manager.
- Added publish/draft and featured flags, search, editing, and destructive-action confirmation.
- Added persistent workspace preferences in IndexedDB.
- Added reusable toast feedback provider and accessible modal primitive.
- Added Settings controls for compact mode, reduced effects, and draft visibility preferences.

### Important limitations
- This remains a browser-local demo workspace. It is not server-backed, multi-user, or production-secure.
- Portfolio/service records are not yet wired into public-facing pages. The admin form explicitly discloses this.
- Featured, compact-mode, reduced-effects, and show-drafts preferences are persisted, but their full visual/content effects are not yet applied throughout the app.
- The modal primitive is available for upcoming workflows; current content editor is an inline panel.
- Contacts and Notifications remain planned placeholders.

### Validation
- Source-level checks are recorded separately in the delivery summary. A full dependency-backed Vite build must be run locally because package installation in this environment cannot reach the npm registry.

## Batch 03 — Public content connection

### Implemented
- Added a reusable `usePublishedContent` hook that loads only published IndexedDB records and handles loading/error states.
- Connected the public Work and Services listing pages to locally published admin content.
- Added dynamic project and service detail rendering for managed records.
- Preserved the existing built-in concept content as a fallback when no records are published or local content cannot be read.
- Fixed legacy project detail slug aliases so the existing NOVA, PULSE, and ATELIER detail links resolve correctly.
- Documented local-only publishing behavior and its production limitation.

### Limitations
- Local IndexedDB content is not shared across browsers, devices, or production visitors. A server-backed API and content migration are still required for public multi-user publishing.
- Managed project records currently support the existing content fields only; extended case-study narrative, imagery, and structured feature sections remain future work.
- Home page showcase sections retain their built-in featured concepts; dynamic content is currently connected to the dedicated Work and Services routes and their detail pages.

### Validation
- Dependency-backed Vite build remains unverified because dependencies are not installed in this environment and registry access previously failed. Do not treat source parsing as a successful production build.

## Batch 04 — Homepage publishing, imagery, and studio profile

### Implemented
- Connected the homepage Selected Work section to published portfolio records; featured records are prioritized and the built-in concepts remain the fallback.
- Connected the homepage Services section to published service records, with the original four services retained as the fallback.
- Added an optional image URL field to portfolio/service content management, with a local admin preview and HTTP(S) URL validation.
- Applied portfolio image URLs to homepage work cards, the Work listing, and managed case-study hero visuals.
- Added a reusable public site-profile hook backed by IndexedDB preferences.
- Added Studio Profile settings for brand name, tagline, contact email, phone, location, Instagram, LinkedIn, and Behance.
- Connected the public header, footer, and contact details to saved studio profile values.
- Kept existing IndexedDB stores and records intact; the image URL field is optional and backward-compatible with existing records.

### Limitations
- Content and studio profile remain local to the current browser. Visitors on other devices do not receive these records; production publishing still requires a shared backend/CMS.
- Images must be hosted at publicly accessible HTTP(S) URLs. Direct file uploads and managed media storage are not included.
- The contact form still stores inquiries locally and does not send email or notify a real business.
- Admin demo authentication remains frontend-only and is not production-secure.

### Validation
- Source parsing and relative-import checks are performed for this batch. A dependency-backed production build must still be confirmed locally; do not treat source checks as a successful Vite build.

## Batch 05 — Admin operations and contact workflow

- Replaced the Contacts placeholder with a deduplicated contact directory generated from local inquiry submissions.
- Replaced the Notifications placeholder with an actionable new-inquiry activity center; marking an item reviewed updates its inquiry status.
- Added CSV export for the currently filtered inquiry list.
- Expanded dashboard metrics with actual project/service record counts and a published-content snapshot.
- Added responsive styling for the new admin views.
- No database migration was needed; existing IndexedDB records remain compatible.
- These features remain browser-local. Notifications are derived from inquiries with `new` status, not remote push notifications. Contacts are derived from inquiry submitters, not an external address book.
- Production multi-user access, server-side notifications, and shared contact storage still require a backend.

## Batch 06 — inquiry triage and workspace backup

### Implemented
- Added backward-compatible inquiry priority metadata (`low`, `normal`, `high`, `urgent`) and private internal notes; existing inquiry records continue to load with default values.
- Added priority and internal-note editing to the inquiry detail panel, including a 5,000-character limit and clear indication that notes are internal only.
- Added high/urgent priority markers, status/priority filtering, and included priority/internal notes in CSV exports.
- Added a versioned JSON workspace backup containing content, preferences, and inquiries from IndexedDB.
- Added restore validation for file size, JSON shape, supported format/version, collection presence, and record identifiers.
- Restore merges records by their existing IDs/keys and does not clear unrelated local records.
- Added explicit confirmation and user feedback for restore operations.
- Tightened public inquiry form field limits and added a live message character counter.

### Limitations
- Backup files contain inquiry contact details and internal notes; store them securely and do not share them publicly.
- Restore is a local IndexedDB merge, not cloud synchronization. It cannot restore files that were never stored in these three IndexedDB stores.
- No server, email delivery, multi-device synchronization, or remote backup has been added.

### Validation
- Global TypeScript 5.8.3 is available, but a full project type-check/build is blocked because `vite/client` types and project dependencies are not installed (`TS2688`).
- Source syntax and relative import checks are run separately for this delivery; they do not replace a dependency-backed production build.

## Batch 07 — professional profile management

### Implemented
- Added an Admin Profile route and sidebar destination.
- Added a local professional profile editor for role, introduction, professional summary, skills, education, experience, and achievements.
- Extended the existing `site-profile` preference record with backward-compatible optional profile fields and safe defaults for older records.
- Connected the public About page to the managed introduction and professional summary, and conditionally renders education, experience, and achievements only when the administrator supplies them.
- Connected the Expertise page to the managed skills list while preserving the original capability examples as a fallback when no skills have been entered.
- The existing full-workspace backup already includes preferences, so the expanded profile is covered without a backup format change.

### Limitations
- Profile data is still stored in this browser's IndexedDB and is not shared across visitors or devices.
- No CV upload, generated résumé, public PDF download, or multi-version résumé management is included in this batch.
- No personal facts have been invented; profile sections remain empty until the administrator supplies accurate details.

### Validation
- TypeScript/TSX transpile syntax check: 56 source files, no syntax diagnostics.
- Relative import check: 109 imports checked, no missing relative modules.
- `tsc -p tsconfig.app.json --noEmit` was attempted but stops at the missing `vite/client` type package because project dependencies are not installed. Full Vite production build remains unverified.

## Batch 08 — résumé management and public profile page

### Implemented
- Added a browser-local résumé document hook and an Admin Résumé Manager.
- Added PDF-only upload validation with a 5 MB limit, PDF preview, replacement, download, and removal.
- Added a public `/resume` page that renders the managed professional profile and offers the uploaded PDF as a download when available.
- Added Résumé navigation links to the public header/footer and an Admin sidebar route.
- Added route-aware document titles and meta descriptions for public pages.
- Updated the privacy notice and README to disclose local PDF storage and backup implications.
- No database migration or new dependency was required; the existing preferences store and workspace backup cover the PDF record.

### Limitations
- The PDF is saved as a data URL in IndexedDB on the current browser only. It is not uploaded to a server, shared with other visitors, or synchronized across devices.
- Browser storage quotas vary. A 5 MB file cap reduces but does not eliminate storage-quota failures.
- The public résumé page shows only profile details entered by the administrator; it does not create or infer personal facts.
- A production deployment needs a server-backed media store and access-controlled upload workflow before a shared public PDF can be guaranteed.

### Validation
- Source syntax and relative-import checks are run for this delivery. A full dependency-backed Vite build remains unverified because project dependencies, including `vite/client`, are not installed in this environment.


## Batch 09 — deployment preparation, metadata, and mobile navigation

### Implemented
- Added Cloudflare Pages / Netlify SPA fallback rules and baseline static response headers.
- Added Vercel SPA rewrites and baseline security/cache headers.
- Added crawler rules that disallow the demo admin paths; no fictitious sitemap or canonical domain was added.
- Added Node.js runtime guidance (`.nvmrc` and package engine constraints) and a dedicated `typecheck` script.
- Added Open Graph and Twitter metadata defaults, with route-aware title/description updates during client-side navigation.
- Improved mobile navigation behavior: it closes after route changes and supports Escape-to-close with focus returned to the menu toggle.
- Documented Cloudflare Pages and Vercel deployment settings and the remaining production launch checklist.

### Limitations
- Deployment configuration has not been exercised against a live Cloudflare Pages or Vercel project.
- Social previews on some crawlers require server-rendered or prerendered metadata; client-side metadata updates alone may not be read by all crawlers.
- A canonical domain and sitemap are intentionally not fabricated because no production domain has been supplied.
- Baseline response headers are not a full Content Security Policy or production security audit.
- Demo authentication, contact submissions, profile data, and PDF storage remain browser-local.

### Validation
- Source syntax, import consistency, JSON parsing, and ZIP integrity are checked for this batch.
- A dependency-backed Vite build remains unverified in this environment because the project dependencies are not installed.


## Batch 10 — inquiry bulk actions and demo-session expiry

### Implemented
- Added select-all-visible and per-inquiry selection in the admin inquiry workspace.
- Added bulk status updates for selected inquiries, with loading state, error handling, and selection clearing after success.
- Added an 8-hour inactivity timeout and 24-hour absolute lifetime to the client-side demo admin session.
- Invalid, expired, or malformed session records are cleared on authentication checks.

### Limitations
- Bulk actions and authentication remain browser-local demo functionality.
- Client-side session expiry is not a security boundary; production requires server-issued sessions, secure cookies, authorization checks on every API request, and rate limiting.

### Validation
- TypeScript/TSX syntax and relative imports checked.
- Full dependency-backed build remains unverified until dependencies are installed.


## Batch 11 — API client foundation and database contract

### Implemented
- Added an opt-in typed API client with JSON request helpers, normalized errors, request timeout and `GET /api/health` support.
- Added `.env.example` and Vite environment typing for `VITE_API_BASE_URL`; no secret is placed in a client-exposed variable.
- Added an Admin Settings API connectivity panel with connection status, health-check result and explicit limitation messaging.
- Added a versioned API contract document for health, public inquiry creation, planned admin inquiry operations and planned content operations.
- Added a PostgreSQL starter migration for admin users, inquiries, studio settings, portfolio items and services, including basic indexes and constraints.
- Preserved existing IndexedDB workflows; the frontend does not silently send contact data to a configured but incomplete backend.

### Limitations
- No backend server, database connection, migration runner, production authentication, email delivery or cloud file storage is included.
- The API client currently provides infrastructure and health-check support only. Planned inquiry/content/admin endpoints must be implemented server-side before those workflows can be switched over.
- SQL schema is a starting point and requires security, retention, backup and operational review before production use.

### Validation
- Source syntax, relative imports, JSON configuration and ZIP integrity checked for this batch.
- A full dependency-backed Vite build remains unverified in this environment because dependencies are not installed.

## Batch 12 — runnable API and PostgreSQL inquiry workflow

### Implemented
- Added an Express 5 API server with PostgreSQL connection pooling and graceful shutdown.
- Added ordered SQL migration runner with migration tracking (`schema_migrations`).
- Added server-side admin bootstrap from environment variables; passwords are hashed with Node scrypt.
- Added database-backed sessions using random tokens, SHA-256 token digests, HttpOnly cookies, expiry, and revocation.
- Added origin allow-list enforcement, CORS credentials, Helmet, request-size limits, and basic in-memory rate limiting.
- Implemented health, admin login/session/logout, public inquiry creation, and authenticated inquiry list/update/delete endpoints.
- Connected frontend contact submissions to the API when `VITE_API_BASE_URL` is configured; local IndexedDB remains the fallback.
- Connected admin login/session validation and inquiry list/update/delete workflows to the API when configured.
- Added API server setup and production-readiness documentation.

### Limitations
- The package registry was unreachable during this batch (`EAI_AGAIN`), so new dependencies are declared in `package.json` but the lockfile could not be refreshed. Run `npm install` when network access is available before running either app.
- PostgreSQL and the API server have not been started in this environment; no live database integration test is claimed.
- Admin content CRUD, profile, résumé, media, and most dashboard aggregates remain browser-local; they are not yet synchronized to PostgreSQL.
- The frontend currently requests the first 100 server inquiries. Add a full pagination UI before expecting larger datasets.
- Rate limiting is process-memory based and must be replaced with a shared store for multi-instance production.
- MFA, password reset, audit logging, monitoring, backups, email delivery, media object storage, and a full security review remain outstanding.

### Validation
- Node server JavaScript syntax and TypeScript/TSX syntax are checked locally.
- Relative import paths, package JSON, migration SQL presence, and ZIP integrity are checked.
- Full frontend build and live PostgreSQL/API tests remain unverified because dependencies could not be installed and no database service is configured.


## Batch 13 — shared content and studio profile APIs

### Implemented
- Added public published-content read endpoints for portfolio and services.
- Added authenticated admin content list/create/update/delete endpoints with validation and duplicate-slug handling.
- Added public studio-profile read and authenticated profile-save endpoints using `studio_settings`.
- Added frontend content/profile service layers that select server-backed storage when `VITE_API_BASE_URL` is configured and preserve IndexedDB fallback otherwise.
- Updated public published-content loading, admin content CRUD, profile hook/settings, dashboard content counts, contact submission, inquiry list/status/priority/notes/delete, and inquiry statistics to use API-aware services.

### Still local-only
- Résumé PDF, interface preferences, and workspace backup/restore remain browser-local. Contacts and notifications are derived from inquiry records and follow the selected API/local data source. The main inquiry manager and contact submission use the API when configured.
- No remote media upload/object storage has been added; image URLs remain externally hosted URLs.

### Validation
- Server JavaScript syntax and JSON configuration are checked.
- TypeScript/TSX syntax and relative imports are checked.
- A live PostgreSQL integration test and full dependency-backed Vite build require installing dependencies and configuring a database.


## Batch 14 — server-backed résumé PDF

### Implemented
- Added PostgreSQL migration `003_resume_documents.sql` for a single active résumé PDF.
- Added public résumé metadata and PDF delivery endpoints.
- Added authenticated admin metadata, upload, and delete endpoints. Uploads are limited to 5 MB, require `application/pdf`, and verify the `%PDF-` signature.
- Added raw binary PDF upload support to the frontend API client.
- Updated the résumé hook, admin résumé manager, and public résumé page to use the API when configured and retain IndexedDB fallback otherwise.
- Updated API documentation and storage limitations.

### Limitations
- The starter stores one small PDF as PostgreSQL BYTEA; production should use private object storage, malware scanning, signed URLs, and tested backup/restore.
- Public PDF delivery is unauthenticated by design for the public résumé page.
- Database migration and live upload/download were not run here because no PostgreSQL service or installed dependencies are available.


## Batch 15 — server-side contacts, notifications, inquiry pagination, and audit log

### Implemented
- Added authenticated contacts aggregation endpoint, grouped by normalized email and derived from inquiries.
- Admin Contacts now reads through a service that selects API or IndexedDB mode.
- Added API-backed notifications derived from inquiries with `new` status; mark-reviewed continues to update inquiry status.
- Added `activity_logs` migration and paginated audit API. Audit events cover public inquiry submissions, admin inquiry updates/deletes, portfolio/service create-update-delete, profile updates, and résumé upload/delete.
- Added Admin Activity Log page with pagination.
- Inquiry manager now requests filtered 50-item pages from the API and supports server-side search/status/priority filtering; local mode uses the same paging behavior over IndexedDB.

### Limitations
- Contacts are a derived view of inquiry submitters, not a separately editable CRM or external contact sync.
- Notifications are in-app records derived from inquiry status, not push/email notifications.
- Activity history begins after migration 004 is applied; it does not reconstruct earlier actions. Some failures to write an audit event are logged server-side and do not block the primary operation.
- Live PostgreSQL execution and browser end-to-end tests were not available in this environment.

### Validation
- Server JavaScript syntax, TypeScript/TSX transpile syntax, relative import paths, JSON files, and ZIP integrity checked.
- Full dependency-backed TypeScript build and Vite production build remain unverified until dependencies are installed.


## Batch 16 — team access, password change, and analytics

### Implemented
- Admin-only API endpoints to list, create, promote/demote, activate/deactivate team accounts.
- Guardrails prevent self-demotion/self-deactivation and preserve at least one active administrator.
- Authenticated password change validates the current password, enforces a stronger new-password policy, updates the scrypt hash, and revokes other sessions.
- Added `/admin/team` management UI for server-backed accounts.
- Added inquiry analytics endpoint with 14-day daily counts, status distribution, and 7-/30-day totals; dashboard renders a responsive bar chart and local-mode fallback.

### Limitations
- Team account creation does not send invitation emails or password-reset links.
- Editor role is persisted but fine-grained editor authorization across all mutating API routes needs a dedicated policy pass before granting editor accounts production access.
- Analytics are based on inquiry counts, not revenue or conversion attribution.
- Live PostgreSQL and browser integration tests have not been run in this environment.

### Validation
- Node syntax checks, TypeScript/TSX syntax parsing, relative import checks, JSON parsing, and ZIP integrity are run for this batch.
- Full Vite typecheck/build remains unverified without installed project dependencies.


## Batch 17 — authorization, session controls, CSV export, and DB backup tooling

### Implemented
- Added explicit server-side Admin/Editor authorization: Editors can manage portfolio/service content, while inquiry data is read-only and team, profile, résumé, and inquiry mutations require Admin.
- Added self-service session listing, individual other-session revocation, and revoke-all-other-sessions endpoints; session tokens are never exposed.
- Added Admin-only filtered inquiry CSV export (up to 10,000 records) with spreadsheet formula-prefix escaping.
- Added `pg_dump` custom-format backup and guarded `pg_restore` scripts, npm commands, and git-ignored backup output.
- Added session management UI in Admin Settings.
- Bounded stale in-memory rate-limit bucket growth with opportunistic cleanup.

### Limitations
- PostgreSQL backup/restore scripts require locally installed PostgreSQL client tools and have not been run against a live database here.
- Backup files and CSV exports can contain personal data and internal notes; keep them encrypted and access-controlled.
- Rate limiting remains in-memory and per-process; production needs a shared store such as Redis.
- Full production build and live DB integration remain unverified without installed dependencies and a configured database.


## Batch 19 — release QA, sitemap, and accessibility

### Implemented
- Added a domain-configured sitemap generator for the known public routes. It validates the origin and excludes all admin routes.
- Added Node tests for sitemap URL validation, safe origin handling, and route coverage.
- Added global keyboard focus-visible styling and reduced-motion support.
- Updated robots guidance and release documentation.

### Validation performed
- `npm test`: all 15 tests pass (12 existing server tests + 3 sitemap tests).
- `npm run server:check`: passes.
- `npm run typecheck`: blocked because local `node_modules` is not installed (`vite/client` and `node` type definitions unavailable).
- Attempted offline package-lock refresh; npm cache does not contain metadata for the newly added backend packages. An online lockfile refresh timed out. The checked-in lockfile therefore remains stale relative to `package.json` and must be regenerated with registry access before `npm ci` or deployment.

### Production readiness status
Not production-ready yet. Live PostgreSQL testing, a dependency-backed frontend build, a regenerated lockfile, deployment verification, and a security review remain required.


## Batch 20 — route-level code splitting and runtime recovery

### Implemented
- Converted public pages, admin pages, layouts, auth guard, and not-found page to React lazy imports.
- Added a shared Suspense route-loading state so users receive feedback while route chunks load.
- Added a top-level React error boundary with a recovery/reload screen; detailed diagnostics remain in the browser console rather than being exposed in the UI.
- Added Node tests verifying route lazy-loading coverage and top-level error-boundary mounting.
- Documented the performance implications and the need for real bundle/Core Web Vitals measurements after build.

### Validation performed
- `npm test`: all 17 tests pass (15 existing tests + 2 route-resilience tests).
- `npm run server:check`: passes.
- TypeScript/TSX files were syntax-transpiled using the globally available TypeScript compiler API; this is a syntax check, not a full typecheck.
- Relative imports and ZIP integrity checked.
- `npm run typecheck` and `npm run build` remain blocked because project dependencies are not installed and `package-lock.json` does not yet include the backend dependencies declared in `package.json`.

### Remaining production work
- Regenerate and commit `package-lock.json` with registry access, then verify clean `npm ci`.
- Run full frontend typecheck, Vite production build, browser end-to-end tests, and Lighthouse/Core Web Vitals against a deployed preview.
- Complete live PostgreSQL integration tests and security review before production launch.


## Batch 21 — API contract checks and client response hardening

### Implemented
- Added automated frontend/backend API contract tests. The tests inventory frontend `apiClient` calls and verify that each HTTP method and route pattern is declared by the Express router, and verify that the router is mounted at `/api`.
- Hardened API response parsing so non-JSON error bodies and malformed JSON responses produce a controlled `ApiError` fallback instead of leaking a JSON parser exception. The same parser is used for JSON API requests and PDF upload responses.
- Normalized any number of trailing slashes from `VITE_API_BASE_URL`.
- Added two API contract tests to the standard Node test suite.

### Validation performed
- `npm test`: **19/19 tests pass**.
- `npm run server:check`: passes.
- TypeScript/TSX syntax transpile: **69 files, 0 syntax diagnostics** using the globally available TypeScript compiler API. This is not a full TypeScript typecheck.
- Relative import audit: **165 imports checked, 0 missing**.
- Frontend/backend route contract audit: all statically discoverable `apiClient` calls match a declared backend route and method.

### Release blockers (not resolved in this environment)
- `package.json` declares six backend runtime dependencies (`cookie-parser`, `cors`, `dotenv`, `express`, `helmet`, `pg`) that are absent from the root dependency list in `package-lock.json`.
- Offline lockfile regeneration fails because the npm cache has no registry metadata. Online regeneration also fails because DNS/network access to `registry.npmjs.org` is unavailable. The lockfile was deliberately not hand-edited or fabricated.
- `npm run typecheck` and `npm run build` cannot run because `node_modules` is absent (`vite/client` and `node` type definitions are missing). `npm run lint` cannot run because `oxlint` is not installed.
- No live PostgreSQL service or browser environment is available, so database-backed workflows and end-to-end UI behavior remain unverified.

### Required before deployment
- With npm registry access, run `npm install` to regenerate the lockfile, inspect the resulting diff, then verify a clean `npm ci`.
- Run `npm run typecheck`, `npm run lint`, `npm run build`, and browser end-to-end tests after dependency installation.
- Run migrations and API integration tests against a disposable PostgreSQL database, then complete deployment/security review.
- **Production readiness: not yet verified.**

## Batch 22 — Admin role-aware route protection

### Implemented
- Added a client-side `AdminRoleGuard` for the Team, Professional Profile, and Résumé administration routes.
- The authenticated Admin layout now shares the resolved account role and permission-check state with nested routes.
- Editor accounts are redirected to the admin overview if they manually enter an administrator-only route; failed role checks return to the login screen.
- The server-side `requireAdmin` checks remain the security boundary. This UI guard improves navigation and prevents editors from landing on screens whose API actions would be rejected.
- Added a regression test that checks the three protected routes are wrapped and receive the role context.

### Validation
- `npm test`: **20/20 tests pass**.
- `npm run server:check`: passes.
- Full TypeScript typecheck, Vite build, and lint remain unverified because dependencies are not installed.
- Lockfile regeneration was attempted online but timed out; the six backend runtime dependencies remain absent from the lockfile root. No incomplete lockfile was fabricated.
- No live PostgreSQL or browser end-to-end verification was available.

## Batch 23 — server-side role authorization regression coverage

### Implemented
- Extracted the shared `requireAdmin` authorization middleware into `server/src/authorization.js` so the access-control rule can be tested independently of Express and PostgreSQL.
- Kept the middleware applied to administrator-only account management, inquiry export and mutations, studio-profile updates, and résumé management endpoints.
- Added direct tests proving administrator access is allowed while editor, missing-role, and null-role requests receive a 403 `FORBIDDEN` response.
- Added a route-policy regression test to ensure sensitive endpoints retain both session authentication and administrator authorization middleware.

### Validation
- `npm test`: **23/23 tests pass**.
- `npm run server:check`: passes, including the new authorization module.
- TypeScript/TSX syntax transpile and relative-import checks are run for this delivery; these are not substitutes for the full typecheck or production build.
- ZIP integrity is checked before delivery.

### Unresolved release blockers
- `package-lock.json` remains stale because registry DNS lookup for `registry.npmjs.org` fails with `EAI_AGAIN`; npm cache is empty. The lockfile was not fabricated or manually patched.
- Dependencies are not installed, so full TypeScript typecheck, Oxlint, and Vite production build remain unverified.
- PostgreSQL-backed integration tests, browser end-to-end tests, and deployment checks remain outstanding.
- **Production readiness: not verified.**


## Batch 24 — server session lifecycle hardening

### Implemented
- Enforced a 30-minute idle timeout for connected PostgreSQL-backed admin sessions in addition to the existing 8-hour absolute expiry.
- Authenticated requests continue to refresh `last_seen_at`; sessions outside either expiry window are rejected.
- Invalid or expired session tokens are deleted from `admin_sessions` and their HttpOnly cookie is cleared.
- Made logout idempotent by allowing the logout endpoint to clear a cookie without requiring a currently valid session. The handler deletes a matching token hash when one exists and always clears the cookie.
- Added regression tests for idle/absolute expiry, stale-session cleanup, and logout behavior.

### Validation
- `npm test`: **26/26 tests pass**.
- `npm run server:check`: passes.
- TypeScript/TSX syntax transpile: **70 files, 0 syntax diagnostics**. This is not a full typecheck.
- Live PostgreSQL behavior is not exercised in this environment; the session lifecycle tests assert the implemented SQL and route policy, not a running database.

### Remaining release blockers
- `package-lock.json` remains stale and dependencies are not installed. Full TypeScript typecheck, Oxlint, and Vite production build remain unverified.
- Live PostgreSQL integration, browser end-to-end tests, and deployment/security review remain required.
- **Production readiness: not verified.**

## Batch 25 — rate-limit isolation and session-policy parity

### Implemented
- Changed rate-limit storage from one process-global IP map to a separate bucket map per limiter instance. Previously, unrelated routes using different limits could consume or overwrite one another's counters when requests came from the same IP.
- Kept per-client IP counting and bounded stale-bucket cleanup within each limiter.
- Ensure `Retry-After` is always at least one second when a request is rate limited.
- Aligned the browser-only demo session fallback with the backend session policy: 30-minute idle expiry and 8-hour absolute expiry.
- Added regression tests for limiter isolation across endpoints, per-IP separation, window reset, and frontend/backend timeout parity.

### Validation
- `npm test`: **29/29 tests pass**.
- `npm run server:check`: passes.
- `npm run typecheck`: remains blocked because `@types/node` and `vite/client` are not installed.
- `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` timed out while reaching the npm registry. The stale lockfile was not modified or fabricated.
- No live PostgreSQL or browser end-to-end test was run.

### Remaining release blockers
- Regenerate and validate `package-lock.json` with registry access, then confirm a clean `npm ci`.
- Run full typecheck, lint, Vite production build, and browser tests after dependencies are installed.
- Move rate limiting to a shared store (for example Redis) before multi-instance production deployment; current limiter state is process-local.
- **Production readiness: not verified.**
