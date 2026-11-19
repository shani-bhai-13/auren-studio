import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { config, assertServerConfig } from './config.js'
import { pool, checkDatabase } from './database.js'
import { ensureAdminUser } from './auth.js'
import router from './routes.js'
import { errorHandler, notFound, requestContext, requireAllowedOrigin } from './middleware.js'

assertServerConfig()
const app = express()
app.locals.allowedOrigins = new Set(config.allowedOrigins)

app.disable('x-powered-by')
app.set('trust proxy', config.trustProxy)
app.use(requestContext)
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
app.use(cors({
  origin(origin, callback) {
    if (!origin || app.locals.allowedOrigins.has(origin)) return callback(null, true)
    const error = new Error('Origin is not allowed by CORS.')
    error.status = 403
    error.code = 'ORIGIN_NOT_ALLOWED'
    return callback(error)
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-File-Name'],
}))
app.use(express.json({ limit: '32kb', strict: true }))
app.use(cookieParser())
app.use(requireAllowedOrigin)
app.use('/api', router)
app.use(notFound)
app.use(errorHandler)

await checkDatabase()
await ensureAdminUser()

const server = app.listen(config.port, () => {
  console.info(JSON.stringify({ level: 'info', event: 'server.started', port: config.port, environment: config.nodeEnv, allowedOrigins: config.allowedOrigins }))
})
server.requestTimeout = 30_000
server.headersTimeout = 35_000
server.keepAliveTimeout = 5_000

let isShuttingDown = false
async function shutdown(signal) {
  if (isShuttingDown) return
  isShuttingDown = true
  console.info(JSON.stringify({ level: 'info', event: 'server.shutdown', signal }))
  const forceExit = setTimeout(() => {
    console.error('Graceful shutdown timed out; forcing process exit.')
    process.exit(1)
  }, 10_000)
  forceExit.unref()
  server.close(async (error) => {
    try {
      await pool.end()
      clearTimeout(forceExit)
      if (error) {
        console.error('HTTP server shutdown error:', error.message)
        process.exitCode = 1
      }
    } catch (poolError) {
      console.error('Database pool shutdown error:', poolError.message)
      process.exitCode = 1
    }
  })
  server.closeIdleConnections?.()
}
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
