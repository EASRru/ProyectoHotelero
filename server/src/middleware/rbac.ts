import type { NextFunction, Request, Response } from 'express'
import type { Role } from '@turismo/shared'
import { forbidden, unauthorized } from '../lib/apiError.js'

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(unauthorized())
      return
    }
    if (!roles.includes(req.user.role)) {
      next(forbidden('Esta sección requiere permisos de administrador'))
      return
    }
    next()
  }
}

export const requireAdmin = requireRole('ADMIN')
