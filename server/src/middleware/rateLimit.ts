import { rateLimit } from 'express-rate-limit'
import { env } from '../config/env.js'

const isDev = env.NODE_ENV === 'development' || env.NODE_ENV === 'test'

function limiter(windowMs: number, limit: number, message: string) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    handler: (_req, res) => {
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message,
        },
      })
    },
  })
}

export const apiLimiter = limiter(
  15 * 60 * 1000,
  isDev ? 2000 : 300,
  'Demasiadas peticiones. Espera unos minutos antes de volver a intentarlo.',
)

export const authLimiter = limiter(
  15 * 60 * 1000,
  isDev ? 100 : 10,
  'Demasiados intentos de acceso. Vuelve a intentarlo en 15 minutos.',
)

export const registerLimiter = limiter(
  60 * 60 * 1000,
  isDev ? 50 : 5,
  'Demasiados registros desde esta conexión. Inténtalo más tarde.',
)

export const bookingLimiter = limiter(
  10 * 60 * 1000,
  isDev ? 100 : 20,
  'Has realizado demasiadas reservas seguidas. Espera unos minutos.',
)
