import { Prisma } from '@prisma/client'
import type { NextFunction, Request, Response } from 'express'
import { ApiError } from '../lib/apiError.js'
import { isProduction } from '../config/env.js'

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new ApiError(404, 'NOT_FOUND', 'El recurso solicitado no existe'))
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    next(error)
    return
  }

  if (error instanceof ApiError) {
    if (error.status >= 500) {
      req.log?.error({ err: error }, error.message)
    }
    res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    })
    return
  }

  if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
    res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'El cuerpo de la petición no es un JSON válido' },
    })
    return
  }

  if (
    error &&
    typeof error === 'object' &&
    'type' in error &&
    error.type === 'entity.too.large'
  ) {
    res.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'El cuerpo de la petición es demasiado grande' },
    })
    return
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      res.status(409).json({
        error: {
          code: 'DUPLICATE',
          message: 'Ya existe un registro con esos datos',
        },
      })
      return
    }
    if (error.code === 'P2025') {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'El recurso solicitado no existe' },
      })
      return
    }
    if (error.code === 'P2003') {
      res.status(409).json({
        error: {
          code: 'RELATION_CONFLICT',
          message: 'El recurso está relacionado con otros registros y no se puede modificar',
        },
      })
      return
    }
  }

  req.log?.error({ err: error }, 'Error no controlado')
  if (!isProduction) {
    console.error(error)
  }
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ha ocurrido un error interno. Inténtalo de nuevo más tarde.',
    },
  })
}
