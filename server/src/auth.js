import { pool } from './database.js'
import { config } from './config.js'
import { createSessionToken, digestToken, hashPassword, verifyPassword } from './security.js'

const COOKIE_NAME = 'auren_session'
const SESSION_MS = config.sessionHours * 60 * 60 * 1000

function cookieOptions() {
  return {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_MS,
  }
}

export async function ensureAdminUser() {
  const existing = await pool.query('SELECT id FROM admin_users WHERE email = $1', [config.adminEmail])
  if (existing.rowCount) return
  const passwordHash = await hashPassword(config.adminPassword)
  await pool.query(
    `INSERT INTO admin_users (email, password_hash, display_name, role)
     VALUES ($1, $2, 'AUREN Administrator', 'admin')
     ON CONFLICT (email) DO NOTHING`,
    [config.adminEmail, passwordHash],
  )
  console.info(`Bootstrapped admin account for ${config.adminEmail}`)
}

export async function login(req, res) {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!email || !password || password.length > 256) {
    return res.status(400).json({ message: 'Enter a valid email and password.', code: 'INVALID_CREDENTIALS' })
  }

  const result = await pool.query(
    'SELECT id, email, display_name, role, password_hash FROM admin_users WHERE email = $1 AND is_active = TRUE',
    [email],
  )
  const user = result.rows[0]
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ message: 'Email or password is incorrect.', code: 'INVALID_CREDENTIALS' })
  }

  await pool.query('DELETE FROM admin_sessions WHERE expires_at <= NOW()')
  const token = createSessionToken()
  const expiresAt = new Date(Date.now() + SESSION_MS)
  await pool.query(
    'INSERT INTO admin_sessions (admin_user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
    [user.id, digestToken(token), expiresAt],
  )
  res.cookie(COOKIE_NAME, token, cookieOptions())
  return res.json({ data: { id: user.id, email: user.email, displayName: user.display_name, role: user.role, expiresAt } })
}

export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME]
    if (!token) return res.status(401).json({ message: 'Authentication required.', code: 'UNAUTHENTICATED' })
    const result = await pool.query(
      `SELECT u.id, u.email, u.display_name, u.role, s.id AS session_id
       FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_user_id
       WHERE s.token_hash = $1
         AND s.expires_at > NOW()
         AND s.last_seen_at > NOW() - ($2 * INTERVAL '1 minute')
         AND u.is_active = TRUE`,
      [digestToken(token), config.sessionIdleMinutes],
    )
    if (!result.rowCount) {
      await pool.query('DELETE FROM admin_sessions WHERE token_hash = $1', [digestToken(token)])
      res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined })
      return res.status(401).json({ message: 'Session expired. Please sign in again.', code: 'SESSION_EXPIRED' })
    }
    req.admin = result.rows[0]
    await pool.query('UPDATE admin_sessions SET last_seen_at = NOW() WHERE id = $1', [req.admin.session_id])
    next()
  } catch (error) {
    next(error)
  }
}

export async function logout(req, res) {
  const token = req.cookies?.[COOKIE_NAME]
  if (token) await pool.query('DELETE FROM admin_sessions WHERE token_hash = $1', [digestToken(token)])
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined })
  res.status(204).end()
}

export async function changePassword(req, res) {
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : ''
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : ''
  if (newPassword.length < 12 || newPassword.length > 256 || !/[a-z]/.test(newPassword) || !/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    return res.status(400).json({ message: 'New password must be 12–256 characters and include upper-case, lower-case, and a number.', code: 'WEAK_PASSWORD' })
  }
  const result = await pool.query('SELECT password_hash FROM admin_users WHERE id = $1 AND is_active = TRUE', [req.admin.id])
  if (!result.rowCount || !(await verifyPassword(currentPassword, result.rows[0].password_hash))) {
    return res.status(400).json({ message: 'Current password is incorrect.', code: 'CURRENT_PASSWORD_INCORRECT' })
  }
  const passwordHash = await hashPassword(newPassword)
  await pool.query('UPDATE admin_users SET password_hash = $2, updated_at = NOW() WHERE id = $1', [req.admin.id, passwordHash])
  const token = req.cookies?.[COOKIE_NAME]
  await pool.query('DELETE FROM admin_sessions WHERE admin_user_id = $1 AND token_hash <> $2', [req.admin.id, digestToken(token ?? '')])
  return res.json({ message: 'Password updated. Other active sessions have been signed out.' })
}

export function currentUser(req, res) {
  const { id, email, display_name: displayName, role } = req.admin
  res.json({ data: { id, email, displayName, role } })
}
