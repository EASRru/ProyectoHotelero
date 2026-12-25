export class ApiClientError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
    this.details = details
  }
}

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

let refreshPromise: Promise<boolean> | null = null

async function refreshSession(): Promise<boolean> {
  refreshPromise ??= fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  skipRefresh?: boolean
}

async function execute(path: string, options: RequestOptions, retried = false): Promise<Response> {
  const { body, skipRefresh, headers, ...rest } = options
  const response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(headers ?? {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (
    response.status === 401 &&
    !retried &&
    !skipRefresh &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh')
  ) {
    const refreshed = await refreshSession()
    if (refreshed) return execute(path, options, true)
  }

  return response
}

async function parse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T
  const text = await response.text()
  const payload = text ? (JSON.parse(text) as unknown) : undefined

  if (!response.ok) {
    const error = (payload as { error?: { code?: string; message?: string; details?: unknown } })
      ?.error
    throw new ApiClientError(
      response.status,
      error?.code ?? 'UNKNOWN_ERROR',
      error?.message ?? 'Ha ocurrido un error inesperado',
      error?.details,
    )
  }

  return payload as T
}

export const api = {
  async get<T>(path: string, options: RequestOptions = {}): Promise<T> {
    return parse<T>(await execute(path, { ...options, method: 'GET' }))
  },
  async getData<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const payload = await this.get<{ data: T }>(path, options)
    return payload.data
  },
  async post<T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return parse<T>(await execute(path, { ...options, method: 'POST', body }))
  },
  async postData<T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    const payload = await this.post<{ data: T }>(path, body, options)
    return payload.data
  },
  async patch<T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    return parse<T>(await execute(path, { ...options, method: 'PATCH', body }))
  },
  async patchData<T>(path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
    const payload = await this.patch<{ data: T }>(path, body, options)
    return payload.data
  },
  async delete(path: string, options: RequestOptions = {}): Promise<void> {
    await parse<void>(await execute(path, { ...options, method: 'DELETE' }))
  },
  async upload<T>(path: string, file: File): Promise<T> {
    const formData = new FormData()
    formData.append('file', file)
    const response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    })
    const payload = await parse<{ data: T }>(response)
    return payload.data
  },
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiClientError) return error.message
  if (error instanceof Error) return error.message
  return 'Ha ocurrido un error inesperado'
}
