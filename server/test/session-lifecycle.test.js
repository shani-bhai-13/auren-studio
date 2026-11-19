import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const authSource = await readFile(new URL('../src/auth.js', import.meta.url), 'utf8')
const routeSource = await readFile(new URL('../src/routes.js', import.meta.url), 'utf8')
const configSource = await readFile(new URL('../src/config.js', import.meta.url), 'utf8')

test('server sessions enforce both absolute and idle expiration', () => {
  assert.match(authSource, /s\.expires_at > NOW\(\)/)
  assert.match(authSource, /s\.last_seen_at > NOW\(\) - \(\$2 \* INTERVAL '1 minute'\)/)
  assert.match(authSource, /\[digestToken\(token\), config\.sessionIdleMinutes\]/)
  assert.match(configSource, /sessionIdleMinutes:\s*30/)
})

test('expired or invalid session tokens are deleted and their cookies cleared', () => {
  assert.match(authSource, /DELETE FROM admin_sessions WHERE token_hash = \$1/)
  assert.match(authSource, /res\.clearCookie\(COOKIE_NAME/)
})

test('logout is idempotent and can clear an expired session cookie', () => {
  assert.match(routeSource, /router\.post\('\/auth\/logout',\s*logout\)/)
  assert.doesNotMatch(routeSource, /router\.post\('\/auth\/logout',\s*authenticate/)
})

test('local demo session expiry matches the server session policy', async () => {
  const frontendAuth = await readFile(new URL('../../src/services/auth/AuthService.ts', import.meta.url), 'utf8')
  assert.match(frontendAuth, /IDLE_TIMEOUT_MS\s*=\s*30\s*\*\s*60\s*\*\s*1000/)
  assert.match(frontendAuth, /ABSOLUTE_TIMEOUT_MS\s*=\s*8\s*\*\s*60\s*\*\s*60\s*\*\s*1000/)
})
