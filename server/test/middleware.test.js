import test from 'node:test'
import assert from 'node:assert/strict'
import { errorHandler, rateLimit, requireAllowedOrigin } from '../src/middleware.js'

function responseMock() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this },
    json(value) { this.body = value; return this },
  }
}

test('unsafe requests require an explicitly allowed origin', () => {
  const req = {
    method: 'POST',
    get: () => 'https://untrusted.example',
    app: { locals: { allowedOrigins: new Set(['https://studio.example']) } },
  }
  const res = responseMock()
  let continued = false
  requireAllowedOrigin(req, res, () => { continued = true })
  assert.equal(continued, false)
  assert.equal(res.statusCode, 403)
  assert.equal(res.body.code, 'ORIGIN_NOT_ALLOWED')
})

test('safe GET requests do not require an Origin header', () => {
  const req = { method: 'GET', get: () => undefined }
  let continued = false
  requireAllowedOrigin(req, responseMock(), () => { continued = true })
  assert.equal(continued, true)
})

test('malformed JSON is reported as a client error with a request id', () => {
  const res = responseMock()
  errorHandler({ type: 'entity.parse.failed', message: 'bad json' }, { requestId: 'test-request-id' }, res, () => {})
  assert.equal(res.statusCode, 400)
  assert.equal(res.body.code, 'INVALID_JSON')
  assert.equal(res.body.requestId, 'test-request-id')
})

test('oversized request bodies are reported as 413', () => {
  const res = responseMock()
  errorHandler({ type: 'entity.too.large', message: 'too large' }, { requestId: 'test-request-id' }, res, () => {})
  assert.equal(res.statusCode, 413)
  assert.equal(res.body.code, 'PAYLOAD_TOO_LARGE')
})

test('rate limits are isolated per endpoint and per client IP', async () => {
  const firstEndpoint = rateLimit({ windowMs: 60_000, max: 1 })
  const secondEndpoint = rateLimit({ windowMs: 60_000, max: 1 })
  const invoke = (limiter, ip) => {
    const res = responseMock()
    const headers = {}
    res.setHeader = (name, value) => { headers[name] = value }
    let continued = false
    limiter({ ip }, res, () => { continued = true })
    return { res, headers, continued }
  }

  assert.equal(invoke(firstEndpoint, '203.0.113.4').continued, true)
  assert.equal(invoke(secondEndpoint, '203.0.113.4').continued, true)
  const blocked = invoke(firstEndpoint, '203.0.113.4')
  assert.equal(blocked.continued, false)
  assert.equal(blocked.res.statusCode, 429)
  assert.equal(blocked.res.body.code, 'RATE_LIMITED')
  assert.equal(blocked.headers['RateLimit-Remaining'], '0')
  assert.equal(invoke(firstEndpoint, '203.0.113.5').continued, true)
})

test('rate limit windows reset after their configured duration', () => {
  const originalNow = Date.now
  let now = 1_000_000
  Date.now = () => now
  try {
    // Import is static at module level; each factory call creates a fresh bucket map.
    const limiter = rateLimit({ windowMs: 1_000, max: 1 })
    const invoke = () => {
      const res = responseMock()
      res.setHeader = () => {}
      let continued = false
      limiter({ ip: '198.51.100.8' }, res, () => { continued = true })
      return { res, continued }
    }
    assert.equal(invoke().continued, true)
    assert.equal(invoke().res.statusCode, 429)
    now += 1_001
    assert.equal(invoke().continued, true)
  } finally {
    Date.now = originalNow
  }
})
