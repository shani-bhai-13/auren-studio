import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeAllowedOrigins, parseTrustProxy, validateServerEnvironment } from '../src/config-validation.js'

const validEnvironment = {
  NODE_ENV: 'development',
  PORT: '4000',
  DATABASE_URL: 'postgresql://auren:secret@localhost:5432/auren',
  ADMIN_EMAIL: 'admin@example.com',
  ADMIN_PASSWORD: 'AurenStrongPass2026!',
  ALLOWED_ORIGINS: 'http://localhost:5173',
  DATABASE_SSL: 'false',
  TRUST_PROXY: 'false',
}

test('valid development environment passes validation', () => {
  assert.deepEqual(validateServerEnvironment(validEnvironment), [])
})

test('production requires secure origins, TLS database transport, and stronger password', () => {
  const errors = validateServerEnvironment({
    ...validEnvironment,
    NODE_ENV: 'production',
    ADMIN_PASSWORD: 'AurenStrong12',
    ALLOWED_ORIGINS: 'http://studio.example.com',
    DATABASE_SSL: 'false',
  })
  assert.ok(errors.some((error) => error.includes('16–256 characters')))
  assert.ok(errors.some((error) => error.includes('HTTPS')))
  assert.ok(errors.some((error) => error.includes('DATABASE_SSL=true')))
})

test('invalid database URLs and wildcard origins are rejected', () => {
  const errors = validateServerEnvironment({
    ...validEnvironment,
    DATABASE_URL: 'https://example.com/database',
    ALLOWED_ORIGINS: '*',
  })
  assert.ok(errors.some((error) => error.includes('postgres://')))
  assert.ok(errors.some((error) => error.includes('invalid origin')))
})

test('allowed origins are normalized without empty entries', () => {
  assert.deepEqual(normalizeAllowedOrigins(' https://a.example , ,https://b.example '), [
    'https://a.example',
    'https://b.example',
  ])
})

test('trusted proxy configuration accepts explicit hop counts only', () => {
  assert.equal(parseTrustProxy('false'), false)
  assert.equal(parseTrustProxy('true'), 1)
  assert.equal(parseTrustProxy('2'), 2)
  assert.throws(() => parseTrustProxy('maybe'), /TRUST_PROXY/)
})
