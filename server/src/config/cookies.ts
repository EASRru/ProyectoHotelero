import type { CookieOptions, Response } from 'express'
import { env } from './env.js'

export const ACCESS_COOKIE = 'terra_access'
export const REFRESH_COOKIE = 'terra_refresh'

const shared: CookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: 'strict',
  domain: env.COOKIE_DOMAIN || undefined,
}

export function setAccessCookie(res: Response, token: string, maxAge: number): void {
  res.cookie(ACCESS_COOKIE, token, {
    ...shared,
    path: '/api',
    maxAge: maxAge * 1000,
  })
}

export function setRefreshCookie(res: Response, token: string, maxAge: number): void {
  res.cookie(REFRESH_COOKIE, token, {
    ...shared,
    path: '/api/v1/auth',
    maxAge: maxAge * 1000,
  })
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, { ...shared, path: '/api' })
  res.clearCookie(REFRESH_COOKIE, { ...shared, path: '/api/v1/auth' })
}
