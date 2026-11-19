import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { requireAdmin } from '../src/authorization.js'

function responseRecorder() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this },
    json(body) { this.body = body; return this },
  }
}

test('administrator authorization permits an active admin role', () => {
  const response = responseRecorder()
  let nextCalls = 0
  requireAdmin({ admin: { role: 'admin' } }, response, () => { nextCalls += 1 })
  assert.equal(nextCalls, 1)
  assert.equal(response.statusCode, 200)
  assert.equal(response.body, null)
})

test('administrator authorization rejects editor and missing roles', () => {
  for (const admin of [{ role: 'editor' }, undefined, { role: null }]) {
    const response = responseRecorder()
    let nextCalls = 0
    requireAdmin({ admin }, response, () => { nextCalls += 1 })
    assert.equal(nextCalls, 0)
    assert.equal(response.statusCode, 403)
    assert.equal(response.body.code, 'FORBIDDEN')
  }
})

test('sensitive admin mutations retain server-side administrator middleware', async () => {
  const source = await readFile(new URL('../src/routes.js', import.meta.url), 'utf8')
  const protectedRoutes = [
    "router.get('/admin/users'",
    "router.post('/admin/users'",
    "router.patch('/admin/users/:id'",
    "router.get('/admin/inquiries/export.csv'",
    "router.patch('/admin/inquiries/:id'",
    "router.delete('/admin/inquiries/:id'",
    "router.put('/admin/settings/site-profile'",
    "router.get('/admin/resume'",
    "router.post('/admin/resume'",
    "router.delete('/admin/resume'",
  ]

  for (const route of protectedRoutes) {
    const start = source.indexOf(route)
    assert.notEqual(start, -1, `Expected route declaration: ${route}`)
    const declaration = source.slice(start, source.indexOf('\n', start))
    assert.match(declaration, /authenticate,\s*requireAdmin/, `${route} must require authentication and administrator role`)
  }
})
