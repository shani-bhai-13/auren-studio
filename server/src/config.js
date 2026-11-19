import 'dotenv/config'
import { normalizeAllowedOrigins, parseTrustProxy, validateServerEnvironment } from './config-validation.js'

export function assertServerConfig() {
  const errors = validateServerEnvironment(process.env)
  if (errors.length) throw new Error(`Invalid AUREN API configuration:\n- ${errors.join('\n- ')}`)
}

export const config = {
  port: Number.parseInt(process.env.PORT ?? '4000', 10),
  databaseUrl: process.env.DATABASE_URL ?? '',
  databaseSsl: process.env.DATABASE_SSL === 'true',
  adminEmail: (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD ?? '',
  allowedOrigins: normalizeAllowedOrigins(process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173'),
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY ?? 'false'),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  sessionHours: 8,
  sessionIdleMinutes: 30,
}
