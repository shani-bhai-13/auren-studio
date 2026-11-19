import { Router } from 'express'
import { pool } from './database.js'
import { authenticate, changePassword, currentUser, login, logout } from './auth.js'
import { hashPassword } from './security.js'
import { rateLimit } from './middleware.js'
import { requireAdmin } from './authorization.js'

const router = Router()
const statuses = new Set(['new', 'reviewing', 'accepted', 'completed', 'archived'])
const priorities = new Set(['low', 'normal', 'high', 'urgent'])
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function logActivity(req, action, entityType, entityId, summary, metadata = {}) {
  try {
    await pool.query(
      `INSERT INTO activity_logs (admin_user_id, action, entity_type, entity_id, summary, metadata) VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [req.admin?.id ?? null, action, entityType, String(entityId ?? ''), summary.slice(0, 500), JSON.stringify(metadata)],
    )
  } catch (error) {
    console.error('Could not write activity log:', error.message)
  }
}

// Liveness is intentionally independent of PostgreSQL so orchestrators can distinguish
// a live process from a process whose database dependency is temporarily unavailable.
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'auren-studio-api', timestamp: new Date().toISOString(), version: '1.0.0' })
})

router.get('/ready', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ready', service: 'auren-studio-api', dependencies: { database: 'ok' }, timestamp: new Date().toISOString() })
  } catch {
    res.status(503).json({ status: 'not_ready', service: 'auren-studio-api', dependencies: { database: 'unavailable' }, timestamp: new Date().toISOString() })
  }
})

router.post('/auth/login', rateLimit({ windowMs: 15 * 60_000, max: 8 }), login)
router.post('/auth/logout', logout)
router.get('/auth/me', authenticate, currentUser)
router.post('/auth/change-password', authenticate, rateLimit({ windowMs: 15 * 60_000, max: 5 }), changePassword)


// Users may inspect and revoke only their own sessions. Session tokens are never returned.
router.get('/auth/sessions', authenticate, async (req, res) => {
  const result = await pool.query(
    `SELECT id, created_at AS "createdAt", last_seen_at AS "lastSeenAt", expires_at AS "expiresAt"
     FROM admin_sessions WHERE admin_user_id = $1 ORDER BY last_seen_at DESC`,
    [req.admin.id],
  )
  res.json({ data: result.rows.map((session) => ({ ...session, isCurrent: session.id === req.admin.session_id })) })
})

router.delete('/auth/sessions/:id', authenticate, async (req, res) => {
  if (req.params.id === req.admin.session_id) return res.status(400).json({ message: 'Use the sign-out action to end your current session.', code: 'CURRENT_SESSION' })
  const result = await pool.query('DELETE FROM admin_sessions WHERE id = $1 AND admin_user_id = $2 RETURNING id', [req.params.id, req.admin.id])
  if (!result.rowCount) return res.status(404).json({ message: 'Session not found.', code: 'NOT_FOUND' })
  res.status(204).end()
})

router.post('/auth/sessions/revoke-others', authenticate, async (req, res) => {
  const result = await pool.query('DELETE FROM admin_sessions WHERE admin_user_id = $1 AND id <> $2', [req.admin.id, req.admin.session_id])
  res.json({ data: { revoked: result.rowCount } })
})

router.get('/admin/users', authenticate, requireAdmin, async (_req, res) => {
  const result = await pool.query(`SELECT id, email, display_name AS "displayName", role, is_active AS "isActive", created_at AS "createdAt", updated_at AS "updatedAt" FROM admin_users ORDER BY created_at ASC`)
  res.json({ data: result.rows })
})

router.post('/admin/users', authenticate, requireAdmin, rateLimit({ windowMs: 60 * 60_000, max: 10 }), async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const displayName = typeof req.body?.displayName === 'string' ? req.body.displayName.trim() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  const role = req.body?.role
  if (!emailPattern.test(email) || email.length > 254 || !displayName || displayName.length > 120 || !['admin', 'editor'].includes(role) || password.length < 12 || password.length > 256 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return res.status(400).json({ message: 'Provide a valid email, display name, role, and a password of at least 12 characters with upper-case, lower-case, and a number.', code: 'VALIDATION_ERROR' })
  }
  const passwordHash = await hashPassword(password)
  try {
    const result = await pool.query(`INSERT INTO admin_users (email, password_hash, display_name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, display_name AS "displayName", role, is_active AS "isActive", created_at AS "createdAt"`, [email, passwordHash, displayName, role])
    await logActivity(req, 'admin_user.created', 'admin_user', result.rows[0].id, `Created ${role} account`, { email })
    return res.status(201).json({ data: result.rows[0] })
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'An account with this email already exists.', code: 'EMAIL_EXISTS' })
    throw error
  }
})

router.patch('/admin/users/:id', authenticate, requireAdmin, async (req, res) => {
  const { role, isActive } = req.body ?? {}
  if (role !== undefined && !['admin', 'editor'].includes(role)) return res.status(400).json({ message: 'Invalid account role.', code: 'VALIDATION_ERROR' })
  if (isActive !== undefined && typeof isActive !== 'boolean') return res.status(400).json({ message: 'isActive must be a boolean.', code: 'VALIDATION_ERROR' })
  if (role === undefined && isActive === undefined) return res.status(400).json({ message: 'No account changes supplied.', code: 'EMPTY_UPDATE' })
  if (req.params.id === req.admin.id && (isActive === false || role === 'editor')) return res.status(400).json({ message: 'You cannot deactivate or demote your own account.', code: 'SELF_PROTECTION' })
  const target = await pool.query('SELECT id, role, is_active FROM admin_users WHERE id = $1', [req.params.id])
  if (!target.rowCount) return res.status(404).json({ message: 'Account not found.', code: 'NOT_FOUND' })
  const losesAdmin = target.rows[0].role === 'admin' && (role === 'editor' || isActive === false) && target.rows[0].is_active
  if (losesAdmin) {
    const count = await pool.query("SELECT COUNT(*)::int AS total FROM admin_users WHERE role = 'admin' AND is_active = TRUE")
    if (count.rows[0].total <= 1) return res.status(409).json({ message: 'At least one active administrator must remain.', code: 'LAST_ADMIN' })
  }
  const result = await pool.query(`UPDATE admin_users SET role = COALESCE($2, role), is_active = COALESCE($3, is_active), updated_at = NOW() WHERE id = $1 RETURNING id, email, display_name AS "displayName", role, is_active AS "isActive", created_at AS "createdAt", updated_at AS "updatedAt"`, [req.params.id, role ?? null, isActive ?? null])
  if (isActive === false) await pool.query('DELETE FROM admin_sessions WHERE admin_user_id = $1', [req.params.id])
  await logActivity(req, 'admin_user.updated', 'admin_user', req.params.id, 'Updated an admin account', { role: result.rows[0].role, isActive: result.rows[0].isActive })
  res.json({ data: result.rows[0] })
})

router.get('/admin/analytics', authenticate, async (_req, res) => {
  const [daily, statuses, totals] = await Promise.all([
    pool.query(`SELECT day::date::text AS date, COUNT(i.id)::int AS count FROM generate_series(CURRENT_DATE - INTERVAL '13 days', CURRENT_DATE, INTERVAL '1 day') AS day LEFT JOIN inquiries i ON i.created_at >= day AND i.created_at < day + INTERVAL '1 day' GROUP BY day ORDER BY day`),
    pool.query(`SELECT status, COUNT(*)::int AS count FROM inquiries GROUP BY status ORDER BY status`),
    pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS last30Days, COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS last7Days FROM inquiries`),
  ])
  res.json({ data: { daily: daily.rows, statuses: statuses.rows, totals: totals.rows[0] } })
})

router.post('/inquiries', rateLimit({ windowMs: 60 * 60_000, max: 8 }), async (req, res) => {
  const { name, email, company = '', projectType, budget = '', message } = req.body ?? {}
  if (
    typeof name !== 'string' || name.trim().length < 2 || name.length > 120 ||
    typeof email !== 'string' || !emailPattern.test(email) || email.length > 254 ||
    typeof company !== 'string' || company.length > 160 ||
    typeof projectType !== 'string' || !projectType.trim() || projectType.length > 120 ||
    typeof budget !== 'string' || budget.length > 80 ||
    typeof message !== 'string' || message.trim().length < 20 || message.length > 5000
  ) {
    return res.status(400).json({ message: 'Please check the inquiry fields and try again.', code: 'VALIDATION_ERROR' })
  }
  const result = await pool.query(
    `INSERT INTO inquiries (name, email, company, project_type, budget, message)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, name, email, company, project_type AS "projectType", budget, message,
       status, priority, created_at AS "createdAt", updated_at AS "updatedAt"`,
    [name.trim(), email.trim().toLowerCase(), company.trim(), projectType.trim(), budget.trim(), message.trim()],
  )
  await logActivity(req, 'inquiry.created', 'inquiry', result.rows[0].id, 'Received a new project inquiry', { projectType: result.rows[0].projectType })
  res.status(201).json({ data: result.rows[0] })
})

router.get('/admin/inquiries/stats', authenticate, async (_req, res) => {
  const result = await pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status='new')::int AS new, COUNT(*) FILTER (WHERE status='reviewing')::int AS reviewing, COUNT(*) FILTER (WHERE status='accepted')::int AS accepted, COUNT(*) FILTER (WHERE status='completed')::int AS completed FROM inquiries`)
  res.json({ data: result.rows[0] })
})

router.get('/admin/inquiries/export.csv', authenticate, requireAdmin, async (req, res) => {
  const status = typeof req.query.status === 'string' && statuses.has(req.query.status) ? req.query.status : null
  const priority = typeof req.query.priority === 'string' && priorities.has(req.query.priority) ? req.query.priority : null
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 120) : ''
  const result = await pool.query(
    `SELECT id, name, email, company, project_type AS "projectType", budget, message, status, priority,
      internal_notes AS "internalNotes", created_at AS "createdAt", updated_at AS "updatedAt"
     FROM inquiries WHERE ($1::text IS NULL OR status=$1) AND ($2::text IS NULL OR priority=$2)
       AND ($3='' OR name ILIKE '%' || $3 || '%' OR email ILIKE '%' || $3 || '%' OR company ILIKE '%' || $3 || '%')
     ORDER BY created_at DESC LIMIT 10000`, [status, priority, search],
  )
  const columns = ['id','name','email','company','projectType','budget','message','status','priority','internalNotes','createdAt','updatedAt']
  const safe = (value) => {
    let text = value == null ? '' : String(value)
    if (/^[\s]*[=+@\-]/.test(text)) text = `'${text}`
    return `"${text.replaceAll('\"', '\"\"')}"`
  }
  const csv = [columns.join(','), ...result.rows.map((row) => columns.map((key) => safe(row[key])).join(','))].join('\r\n')
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename=auren-inquiries-${new Date().toISOString().slice(0,10)}.csv`)
  res.send('\uFEFF' + csv)
})

router.get('/admin/inquiries', authenticate, async (req, res) => {
  const status = typeof req.query.status === 'string' && statuses.has(req.query.status) ? req.query.status : null
  const priority = typeof req.query.priority === 'string' && priorities.has(req.query.priority) ? req.query.priority : null
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 120) : ''
  const page = Math.max(1, Math.min(10000, Number.parseInt(String(req.query.page ?? '1'), 10) || 1))
  const limit = Math.max(1, Math.min(500, Number.parseInt(String(req.query.limit ?? '100'), 10) || 100))
  const result = await pool.query(
    `SELECT id, name, email, company, project_type AS "projectType", budget, message,
      status, priority, internal_notes AS "internalNotes", created_at AS "createdAt", updated_at AS "updatedAt"
     FROM inquiries
     WHERE ($1::text IS NULL OR status = $1)
       AND ($2::text IS NULL OR priority = $2)
       AND ($3 = '' OR name ILIKE '%' || $3 || '%' OR email ILIKE '%' || $3 || '%' OR company ILIKE '%' || $3 || '%')
     ORDER BY created_at DESC LIMIT $4 OFFSET $5`,
    [status, priority, search, limit, (page - 1) * limit],
  )
  const count = await pool.query(
    `SELECT COUNT(*)::int AS total FROM inquiries
     WHERE ($1::text IS NULL OR status = $1) AND ($2::text IS NULL OR priority = $2)
       AND ($3 = '' OR name ILIKE '%' || $3 || '%' OR email ILIKE '%' || $3 || '%' OR company ILIKE '%' || $3 || '%')`,
    [status, priority, search],
  )
  res.json({ data: result.rows, pagination: { page, limit, total: count.rows[0].total } })
})

router.patch('/admin/inquiries/:id', authenticate, requireAdmin, async (req, res) => {
  const { status, priority, internalNotes } = req.body ?? {}
  if (status !== undefined && !statuses.has(status)) return res.status(400).json({ message: 'Invalid inquiry status.', code: 'VALIDATION_ERROR' })
  if (priority !== undefined && !priorities.has(priority)) return res.status(400).json({ message: 'Invalid inquiry priority.', code: 'VALIDATION_ERROR' })
  if (internalNotes !== undefined && (typeof internalNotes !== 'string' || internalNotes.length > 5000)) {
    return res.status(400).json({ message: 'Internal notes must be 5,000 characters or fewer.', code: 'VALIDATION_ERROR' })
  }
  if (status === undefined && priority === undefined && internalNotes === undefined) {
    return res.status(400).json({ message: 'No editable fields were supplied.', code: 'EMPTY_UPDATE' })
  }
  const result = await pool.query(
    `UPDATE inquiries SET
       status = COALESCE($2, status), priority = COALESCE($3, priority),
       internal_notes = COALESCE($4, internal_notes), updated_at = NOW()
     WHERE id = $1
     RETURNING id, name, email, company, project_type AS "projectType", budget, message,
       status, priority, internal_notes AS "internalNotes", created_at AS "createdAt", updated_at AS "updatedAt"`,
    [req.params.id, status ?? null, priority ?? null, internalNotes?.trim() ?? null],
  )
  if (!result.rowCount) return res.status(404).json({ message: 'Inquiry not found.', code: 'NOT_FOUND' })
  await logActivity(req, 'inquiry.updated', 'inquiry', req.params.id, `Updated inquiry for ${result.rows[0].name}`, { status: result.rows[0].status, priority: result.rows[0].priority })
  res.json({ data: result.rows[0] })
})

router.delete('/admin/inquiries/:id', authenticate, requireAdmin, async (req, res) => {
  const result = await pool.query('DELETE FROM inquiries WHERE id = $1 RETURNING id', [req.params.id])
  if (!result.rowCount) return res.status(404).json({ message: 'Inquiry not found.', code: 'NOT_FOUND' })
  await logActivity(req, 'inquiry.deleted', 'inquiry', req.params.id, 'Deleted an inquiry')
  res.status(204).end()
})

// Contacts are aggregated from inquiry records; this is not an external address book.
router.get('/admin/contacts', authenticate, async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 120) : ''
  const result = await pool.query(
    `SELECT LOWER(email) AS email, (ARRAY_AGG(name ORDER BY created_at DESC))[1] AS name,
      COALESCE((ARRAY_AGG(company ORDER BY created_at DESC) FILTER (WHERE company <> ''))[1], '') AS company,
      COUNT(*)::int AS count, MAX(created_at) AS latest,
      (ARRAY_AGG(status ORDER BY created_at DESC))[1] AS latest_status
     FROM inquiries WHERE ($1 = '' OR name ILIKE '%' || $1 || '%' OR email ILIKE '%' || $1 || '%' OR company ILIKE '%' || $1 || '%')
     GROUP BY LOWER(email) ORDER BY MAX(created_at) DESC LIMIT 500`, [search],
  )
  res.json({ data: result.rows })
})

// Notifications are derived from new inquiries; mark-reviewed updates inquiry status.
router.get('/admin/notifications', authenticate, async (_req, res) => {
  const result = await pool.query(`SELECT id, name, email, project_type AS "projectType", message, created_at AS "createdAt" FROM inquiries WHERE status='new' ORDER BY created_at DESC LIMIT 100`)
  res.json({ data: result.rows, unread: result.rowCount })
})

router.get('/admin/activity', authenticate, async (req, res) => {
  const page = Math.max(1, Math.min(10000, Number.parseInt(String(req.query.page ?? '1'), 10) || 1))
  const limit = Math.max(1, Math.min(100, Number.parseInt(String(req.query.limit ?? '30'), 10) || 30))
  const result = await pool.query(`SELECT id, action, entity_type AS "entityType", entity_id AS "entityId", summary, metadata, created_at AS "createdAt" FROM activity_logs ORDER BY created_at DESC LIMIT $1 OFFSET $2`, [limit, (page - 1) * limit])
  const count = await pool.query('SELECT COUNT(*)::int AS total FROM activity_logs')
  res.json({ data: result.rows, pagination: { page, limit, total: count.rows[0].total } })
})


const contentKinds = new Set(['portfolio', 'service'])
const contentTable = (kind) => kind === 'portfolio' ? 'portfolio_items' : 'services'
const mapContent = (row, kind) => ({
  id: row.id, kind, title: row.title, slug: row.slug, summary: row.summary,
  category: row.content?.category ?? '', technologies: Array.isArray(row.content?.technologies) ? row.content.technologies : [],
  url: row.content?.url ?? '', imageUrl: row.content?.imageUrl ?? '',
  isPublished: row.is_published, isFeatured: Boolean(row.content?.isFeatured),
  createdAt: row.created_at, updatedAt: row.updated_at,
})
const contentPayload = (body) => {
  const { title, slug, summary, category = '', technologies = [], url = '', imageUrl = '', isPublished = false, isFeatured = false } = body ?? {}
  if (typeof title !== 'string' || !title.trim() || title.length > 180 ||
      typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 180 ||
      typeof summary !== 'string' || !summary.trim() || summary.length > 1000 ||
      typeof category !== 'string' || category.length > 120 ||
      !Array.isArray(technologies) || technologies.length > 30 || technologies.some((item) => typeof item !== 'string' || item.length > 60) ||
      typeof url !== 'string' || url.length > 2048 || (url && !/^https?:\/\//i.test(url)) ||
      typeof imageUrl !== 'string' || imageUrl.length > 2048 || (imageUrl && !/^https?:\/\//i.test(imageUrl)) ||
      typeof isPublished !== 'boolean' || typeof isFeatured !== 'boolean') return null
  return { title: title.trim(), slug, summary: summary.trim(), content: { category: category.trim(), technologies: technologies.map((item) => item.trim()).filter(Boolean), url: url.trim(), imageUrl: imageUrl.trim(), isFeatured }, isPublished }
}

router.get('/content/:kind', async (req, res) => {
  const { kind } = req.params
  if (!contentKinds.has(kind)) return res.status(400).json({ message: 'Unknown content collection.', code: 'VALIDATION_ERROR' })
  const result = await pool.query(`SELECT id, title, slug, summary, content, is_published, created_at, updated_at FROM ${contentTable(kind)} WHERE is_published = TRUE ORDER BY updated_at DESC`)
  res.json({ data: result.rows.map((row) => mapContent(row, kind)) })
})

router.get('/admin/content/:kind', authenticate, async (req, res) => {
  const { kind } = req.params
  if (!contentKinds.has(kind)) return res.status(400).json({ message: 'Unknown content collection.', code: 'VALIDATION_ERROR' })
  const result = await pool.query(`SELECT id, title, slug, summary, content, is_published, created_at, updated_at FROM ${contentTable(kind)} ORDER BY updated_at DESC`)
  res.json({ data: result.rows.map((row) => mapContent(row, kind)) })
})

router.post('/admin/content/:kind', authenticate, async (req, res) => {
  const { kind } = req.params
  if (!contentKinds.has(kind)) return res.status(400).json({ message: 'Unknown content collection.', code: 'VALIDATION_ERROR' })
  const payload = contentPayload(req.body)
  if (!payload) return res.status(400).json({ message: 'Please check the content fields and try again.', code: 'VALIDATION_ERROR' })
  try {
    const result = await pool.query(`INSERT INTO ${contentTable(kind)} (slug, title, summary, content, is_published) VALUES ($1, $2, $3, $4::jsonb, $5) RETURNING id, title, slug, summary, content, is_published, created_at, updated_at`, [payload.slug, payload.title, payload.summary, JSON.stringify(payload.content), payload.isPublished])
    await logActivity(req, `${kind}.created`, kind, result.rows[0].id, `Created ${kind}: ${payload.title}`, { published: payload.isPublished })
    res.status(201).json({ data: mapContent(result.rows[0], kind) })
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'That slug is already in use.', code: 'DUPLICATE_SLUG' })
    throw error
  }
})

router.put('/admin/content/:kind/:id', authenticate, async (req, res) => {
  const { kind, id } = req.params
  if (!contentKinds.has(kind)) return res.status(400).json({ message: 'Unknown content collection.', code: 'VALIDATION_ERROR' })
  const payload = contentPayload(req.body)
  if (!payload) return res.status(400).json({ message: 'Please check the content fields and try again.', code: 'VALIDATION_ERROR' })
  try {
    const result = await pool.query(`UPDATE ${contentTable(kind)} SET slug=$2, title=$3, summary=$4, content=$5::jsonb, is_published=$6, updated_at=NOW() WHERE id=$1 RETURNING id, title, slug, summary, content, is_published, created_at, updated_at`, [id, payload.slug, payload.title, payload.summary, JSON.stringify(payload.content), payload.isPublished])
    if (!result.rowCount) return res.status(404).json({ message: 'Content record not found.', code: 'NOT_FOUND' })
    await logActivity(req, `${kind}.updated`, kind, id, `Updated ${kind}: ${payload.title}`, { published: payload.isPublished })
    res.json({ data: mapContent(result.rows[0], kind) })
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'That slug is already in use.', code: 'DUPLICATE_SLUG' })
    throw error
  }
})

router.delete('/admin/content/:kind/:id', authenticate, async (req, res) => {
  const { kind, id } = req.params
  if (!contentKinds.has(kind)) return res.status(400).json({ message: 'Unknown content collection.', code: 'VALIDATION_ERROR' })
  const result = await pool.query(`DELETE FROM ${contentTable(kind)} WHERE id=$1 RETURNING id`, [id])
  if (!result.rowCount) return res.status(404).json({ message: 'Content record not found.', code: 'NOT_FOUND' })
  await logActivity(req, `${kind}.deleted`, kind, id, `Deleted a ${kind} record`)
  res.status(204).end()
})

router.get('/settings/site-profile', async (_req, res) => {
  const result = await pool.query("SELECT value FROM studio_settings WHERE key='site-profile'")
  res.json({ data: result.rows[0]?.value ?? null })
})

router.put('/admin/settings/site-profile', authenticate, requireAdmin, async (req, res) => {
  const profile = req.body?.profile
  if (!profile || typeof profile !== 'object' || Array.isArray(profile)) return res.status(400).json({ message: 'A valid profile object is required.', code: 'VALIDATION_ERROR' })
  const allowedStrings = ['brandName', 'tagline', 'contactEmail', 'phone', 'location', 'instagram', 'linkedin', 'behance', 'professionalRole', 'introduction', 'professionalSummary']
  const allowedArrays = ['skills', 'education', 'experience', 'achievements']
  for (const key of allowedStrings) if (profile[key] !== undefined && (typeof profile[key] !== 'string' || profile[key].length > 2000)) return res.status(400).json({ message: `Invalid profile field: ${key}.`, code: 'VALIDATION_ERROR' })
  for (const key of allowedArrays) if (profile[key] !== undefined && (!Array.isArray(profile[key]) || profile[key].length > 100 || profile[key].some((item) => typeof item !== 'string' || item.length > 500))) return res.status(400).json({ message: `Invalid profile field: ${key}.`, code: 'VALIDATION_ERROR' })
  const result = await pool.query("INSERT INTO studio_settings (key, value, updated_at) VALUES ('site-profile', $1::jsonb, NOW()) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=NOW() RETURNING value", [JSON.stringify(profile)])
  await logActivity(req, 'profile.updated', 'settings', 'site-profile', 'Updated studio profile')
  res.json({ data: result.rows[0].value })
})


// Public résumé metadata and PDF delivery. Only the published active document is exposed.
router.get('/resume', async (_req, res) => {
  const result = await pool.query(`SELECT file_name AS "name", file_size AS "size", uploaded_at AS "uploadedAt" FROM resume_documents WHERE is_published = TRUE ORDER BY uploaded_at DESC LIMIT 1`)
  res.json({ data: result.rows[0] ?? null })
})

router.get('/resume/file', async (_req, res) => {
  const result = await pool.query(`SELECT file_name, file_data FROM resume_documents WHERE is_published = TRUE ORDER BY uploaded_at DESC LIMIT 1`)
  if (!result.rowCount) return res.status(404).json({ message: 'No public résumé is available.', code: 'NOT_FOUND' })
  const filename = String(result.rows[0].file_name).replace(/[\\"\r\n]/g, '_')
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `${_req.query.download === '1' ? 'attachment' : 'inline'}; filename="${filename}"`, 'Content-Length': String(result.rows[0].file_data.length), 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' })
  res.send(result.rows[0].file_data)
})

router.get('/admin/resume', authenticate, requireAdmin, async (_req, res) => {
  const result = await pool.query(`SELECT file_name AS "name", file_size AS "size", uploaded_at AS "uploadedAt" FROM resume_documents ORDER BY uploaded_at DESC LIMIT 1`)
  res.json({ data: result.rows[0] ?? null })
})

router.post('/admin/resume', authenticate, requireAdmin, async (req, res) => {
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > 5 * 1024 * 1024) return res.status(413).json({ message: 'PDF must be 5 MB or smaller.', code: 'FILE_TOO_LARGE' })
    chunks.push(chunk)
  }
  const file = Buffer.concat(chunks)
  if (req.headers['content-type'] !== 'application/pdf' || file.length < 8 || file.subarray(0, 5).toString('ascii') !== '%PDF-') return res.status(400).json({ message: 'Upload a valid PDF document.', code: 'INVALID_PDF' })
  let rawName = String(req.headers['x-file-name'] ?? 'auren-resume.pdf')
  try { rawName = decodeURIComponent(rawName) } catch {}
  const fileName = rawName.replace(/[^a-zA-Z0-9._ -]/g, '_').trim().slice(0, 180) || 'auren-resume.pdf'
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('DELETE FROM resume_documents')
    const result = await client.query(`INSERT INTO resume_documents (file_name, file_size, file_data, is_published) VALUES ($1, $2, $3, TRUE) RETURNING file_name AS "name", file_size AS "size", uploaded_at AS "uploadedAt"`, [fileName, file.length, file])
    await client.query('COMMIT')
    await logActivity(req, 'resume.uploaded', 'resume', 'active', `Uploaded résumé: ${fileName}`, { size: file.length })
    res.status(201).json({ data: result.rows[0] })
  } catch (error) { await client.query('ROLLBACK'); throw error }
  finally { client.release() }
})

router.delete('/admin/resume', authenticate, requireAdmin, async (req, res) => {
  await pool.query('DELETE FROM resume_documents')
  await logActivity(req, 'resume.deleted', 'resume', 'active', 'Deleted résumé document')
  res.status(204).end()
})

export default router
