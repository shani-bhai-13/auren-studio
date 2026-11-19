const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PLACEHOLDER_PASSWORD_PARTS = ['replace-with', 'change-me', 'password123', 'admin123']

export function normalizeAllowedOrigins(value = '') {
  return String(value)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export function parseTrustProxy(value = 'false') {
  const normalized = String(value).trim().toLowerCase()
  if (!normalized || normalized === 'false' || normalized === '0') return false
  if (normalized === 'true') return 1
  const hops = Number.parseInt(normalized, 10)
  if (Number.isInteger(hops) && hops > 0 && String(hops) === normalized) return hops
  throw new Error('TRUST_PROXY must be false, true, or a positive integer hop count.')
}

export function validateServerEnvironment(env = process.env) {
  const errors = []
  const nodeEnv = env.NODE_ENV ?? 'development'
  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    errors.push('NODE_ENV must be development, test, or production.')
  }

  const port = Number(env.PORT ?? 4000)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push('PORT must be an integer between 1 and 65535.')
  }

  for (const key of ['DATABASE_URL', 'ADMIN_EMAIL', 'ADMIN_PASSWORD']) {
    if (!String(env[key] ?? '').trim()) errors.push(`${key} is required.`)
  }

  if (env.DATABASE_URL) {
    try {
      const databaseUrl = new URL(env.DATABASE_URL)
      if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
        errors.push('DATABASE_URL must use the postgres:// or postgresql:// protocol.')
      }
    } catch {
      errors.push('DATABASE_URL must be a valid PostgreSQL connection URL.')
    }
  }

  const email = String(env.ADMIN_EMAIL ?? '').trim()
  if (email && (email.length > 254 || !EMAIL_PATTERN.test(email))) {
    errors.push('ADMIN_EMAIL must be a valid email address.')
  }

  const password = String(env.ADMIN_PASSWORD ?? '')
  if (password) {
    const minimumLength = nodeEnv === 'production' ? 16 : 12
    if (password.length < minimumLength || password.length > 256) {
      errors.push(`ADMIN_PASSWORD must be ${minimumLength}–256 characters for ${nodeEnv}.`)
    }
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      errors.push('ADMIN_PASSWORD must include upper-case, lower-case, and numeric characters.')
    }
    if (PLACEHOLDER_PASSWORD_PARTS.some((part) => password.toLowerCase().includes(part))) {
      errors.push('ADMIN_PASSWORD must not contain a common or placeholder password phrase.')
    }
  }

  const origins = normalizeAllowedOrigins(env.ALLOWED_ORIGINS ?? 'http://localhost:5173')
  for (const origin of origins) {
    try {
      const parsed = new URL(origin)
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.origin !== origin || parsed.username || parsed.password) {
        errors.push(`ALLOWED_ORIGINS contains an invalid origin: ${origin}`)
      }
      if (nodeEnv === 'production' && parsed.protocol !== 'https:') {
        errors.push(`Production browser origins must use HTTPS: ${origin}`)
      }
    } catch {
      errors.push(`ALLOWED_ORIGINS contains an invalid origin: ${origin}`)
    }
  }
  if (nodeEnv === 'production' && origins.length === 0) {
    errors.push('ALLOWED_ORIGINS must contain at least one trusted HTTPS origin in production.')
  }
  if (nodeEnv === 'production' && env.DATABASE_SSL !== 'true') {
    errors.push('DATABASE_SSL=true is required in production.')
  }

  try {
    parseTrustProxy(env.TRUST_PROXY ?? 'false')
  } catch (error) {
    errors.push(error.message)
  }

  return errors
}
