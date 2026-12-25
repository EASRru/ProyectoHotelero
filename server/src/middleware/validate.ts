import type { NextFunction, Request, Response } from 'express'
import type { ZodTypeAny, z } from 'zod'
import { ApiError } from '../lib/apiError.js'

type Source = 'body' | 'query' | 'params'

export function validate(schema: ZodTypeAny, source: Source) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      next(
        new ApiError(
          422,
          'VALIDATION_ERROR',
          'Los datos enviados no son válidos',
          result.error.flatten(),
        ),
      )
      return
    }
    req.validated[source] = result.data
    next()
  }
}

export function validated<T extends ZodTypeAny>(req: Request, source: Source): z.infer<T> {
  return req.validated[source] as z.infer<T>
}
