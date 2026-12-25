import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { corsOrigins, env, isProduction } from './config/env.js'
import { logger } from './config/logger.js'
import { prisma } from './db/prisma.js'
import { csrfProtection } from './middleware/csrf.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { apiLimiter } from './middleware/rateLimit.js'
import { adminRouter } from './modules/admin/admin.routes.js'
import { uploadDir } from './modules/admin/upload.js'
import { authRouter } from './modules/auth/auth.routes.js'
import { bookingsRouter } from './modules/bookings/bookings.routes.js'
import {
  categoriesRouter,
  destinationsRouter,
} from './modules/destinations/destinations.routes.js'
import {
  destinationReviewsRouter,
  reviewsRouter,
} from './modules/reviews/reviews.routes.js'

export const app = express()

if (isProduction) {
  app.set('trust proxy', 1)
}

app.disable('x-powered-by')

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    strictTransportSecurity: isProduction ? undefined : false,
  }),
)

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Idempotency-Key', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 86_400,
  }),
)

app.use(
  pinoHttp({
    logger,
    genReqId: (req, res) => {
      const header = req.headers['x-request-id']
      const id = typeof header === 'string' && header.length <= 100 ? header : randomUUID()
      res.setHeader('X-Request-Id', id)
      return id
    },
    autoLogging: {
      ignore: (req) => req.url === '/api/health' || req.url === '/api/health/ready',
    },
    customLogLevel: (_req, res, error) => {
      if (error || res.statusCode >= 500) return 'error'
      if (res.statusCode >= 400) return 'warn'
      return 'info'
    },
  }),
)

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: false, limit: '1mb' }))
app.use(cookieParser())
app.use(csrfProtection)

app.use((req, _res, next) => {
  req.validated = {}
  next()
})

app.use(
  '/uploads',
  express.static(uploadDir, {
    maxAge: isProduction ? '7d' : 0,
    immutable: isProduction,
  }),
)

app.get('/api/health', (_req, res) => {
  res.json({ data: { status: 'ok', timestamp: new Date().toISOString() } })
})

app.get('/api/health/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ data: { status: 'ready' } })
  } catch {
    res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Base de datos no disponible' } })
  }
})

app.use('/api', apiLimiter)

app.use('/api/v1/auth', authRouter)
app.use('/api/v1/categories', categoriesRouter)
app.use('/api/v1/destinations', destinationsRouter)
app.use('/api/v1/destinations', destinationReviewsRouter)
app.use('/api/v1/bookings', bookingsRouter)
app.use('/api/v1/reviews', reviewsRouter)
app.use('/api/v1/admin', adminRouter)

const webDistCandidates = [
  path.resolve(process.cwd(), 'dist'),
  path.resolve(process.cwd(), '..', 'dist'),
]
const webDist = webDistCandidates.find((candidate) =>
  fs.existsSync(path.join(candidate, 'index.html')),
)

if (webDist) {
  app.use(
    express.static(webDist, {
      index: false,
      maxAge: isProduction ? '1d' : 0,
    }),
  )
  app.get(/^\/(?!api(?:\/|$)|uploads(?:\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(webDist, 'index.html'))
  })
}

app.use(notFoundHandler)
app.use(errorHandler)

export { env }
