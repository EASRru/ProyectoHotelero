import type { NextFunction, Request, Response } from 'express'
import { corsOrigins } from '../config/env.js'
import { ApiError } from '../lib/apiError.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Defensa en profundidad frente a CSRF: además de las cookies SameSite=Strict,
 * rechazamos peticiones mutables con un Origin que no esté en la allowlist.
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) {
    next()
    return
  }
  const origin = req.get('origin')
  if (origin && !corsOrigins.includes(origin)) {
    next(new ApiError(403, 'CSRF_BLOCKED', 'Origen de la petición no permitido'))
    return
  }
  next()
}
