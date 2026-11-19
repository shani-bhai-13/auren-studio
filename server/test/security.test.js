import test from 'node:test'
import assert from 'node:assert/strict'
import { createSessionToken, digestToken, hashPassword, verifyPassword } from '../src/security.js'

test('password hashes verify only the original password', async () => {
  const encoded = await hashPassword('A strong test password 2026!')
  assert.match(encoded, /^scrypt\$/)
  assert.equal(await verifyPassword('A strong test password 2026!', encoded), true)
  assert.equal(await verifyPassword('a different password', encoded), false)
})

test('malformed password hashes fail closed', async () => {
  assert.equal(await verifyPassword('anything', 'plain-text-password'), false)
  assert.equal(await verifyPassword('anything', 'scrypt$not-hex$'), false)
})

test('session tokens are random and only their digest is stable', () => {
  const first = createSessionToken()
  const second = createSessionToken()
  assert.notEqual(first, second)
  assert.equal(digestToken(first), digestToken(first))
  assert.notEqual(digestToken(first), first)
  assert.notEqual(digestToken(first), digestToken(second))
})
