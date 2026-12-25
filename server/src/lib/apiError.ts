export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export const badRequest = (message: string, details?: unknown) =>
  new ApiError(400, 'BAD_REQUEST', message, details)

export const unauthorized = (message = 'No autenticado') =>
  new ApiError(401, 'UNAUTHORIZED', message)

export const forbidden = (message = 'No tienes permisos para esta acción') =>
  new ApiError(403, 'FORBIDDEN', message)

export const notFound = (message = 'Recurso no encontrado') =>
  new ApiError(404, 'NOT_FOUND', message)

export const conflict = (message: string, details?: unknown) =>
  new ApiError(409, 'CONFLICT', message, details)
