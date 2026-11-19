import { randomUUID } from 'node:crypto'

export function requestContext(req, res, next) {
  const requestId = randomUUID()
  const startedAt = process.hrtime.bigint()
  req.requestId = requestId
  res.setHeader('X-Request-Id', requestId)
  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000
    // Do not log query strings, request bodies, cookies, or personal data.
    console.info(JSON.stringify({
      level: 'info',
      event: 'http.request',
      requestId,
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Math.round(elapsedMs * 100) / 100,
    }))
  })
  next()
}

export function rateLimit({ windowMs = 60_000, max = 30, key = (req) => req.ip } = {}) {
  // Each mounted limiter owns its own buckets. A process-global map keyed only
  // by IP makes unrelated endpoints consume one another's limits.
  const buckets = new Map()

  return (req, res, next) => {
    const now = Date.now()
    if (buckets.size > 10_000) {
      for (const [bucketId, bucketValue] of buckets) {
        if (bucketValue.resetAt <= now) buckets.delete(bucketId)
        if (buckets.size <= 8_000) break
      }
    }
    const id = String(key(req) ?? 'unknown')
    const current = buckets.get(id)
    const bucket = !current || current.resetAt <= now
      ? { count: 0, resetAt: now + windowMs }
      : current
    bucket.count += 1
    buckets.set(id, bucket)
    res.setHeader('RateLimit-Limit', String(max))
    res.setHeader('RateLimit-Remaining', String(Math.max(0, max - bucket.count)))
    if (bucket.count > max) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))))
      return res.status(429).json({ message: 'Too many requests. Please try again shortly.', code: 'RATE_LIMITED' })
    }
    next()
  }
}

export function requireAllowedOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
  const origin = req.get('origin')
  if (!origin || !req.app.locals.allowedOrigins.has(origin)) {
    return res.status(403).json({ message: 'Request origin is not allowed.', code: 'ORIGIN_NOT_ALLOWED' })
  }
  next()
}

export function notFound(_req, res) {
  res.status(404).json({ message: 'Route not found.', code: 'NOT_FOUND' })
}

export function errorHandler(error, req, res, _next) {
  if (res.headersSent) return
  const knownBodyError = error?.type === 'entity.too.large' || error?.type === 'entity.parse.failed'
  const status = error?.type === 'entity.too.large'
    ? 413
    : error?.type === 'entity.parse.failed'
      ? 400
      : Number.isInteger(error?.status) ? error.status : 500
  const code = error?.type === 'entity.too.large'
    ? 'PAYLOAD_TOO_LARGE'
    : error?.type === 'entity.parse.failed'
      ? 'INVALID_JSON'
      : error?.code ?? 'INTERNAL_ERROR'
  console.error(JSON.stringify({
    level: 'error',
    event: 'http.error',
    requestId: req?.requestId,
    status,
    code,
    message: status >= 500 || knownBodyError ? error?.message : undefined,
  }))
  res.status(status).json({
    message: status >= 500
      ? 'An unexpected server error occurred.'
      : status === 413
        ? 'Request body is too large.'
        : status === 400 && code === 'INVALID_JSON'
          ? 'Request body must contain valid JSON.'
          : error.message,
    code,
    requestId: req?.requestId,
  })
}
