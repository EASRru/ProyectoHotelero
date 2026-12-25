import type { Request, Response } from 'express'
import type { changePasswordSchema, loginSchema, registerSchema } from '@turismo/shared'
import { REFRESH_COOKIE, clearAuthCookies, setAccessCookie, setRefreshCookie } from '../../config/cookies.js'
import { unauthorized } from '../../lib/apiError.js'
import { validated } from '../../middleware/validate.js'
import {
  changePassword,
  loginUser,
  logoutSession,
  registerUser,
  rotateSession,
  type SessionMeta,
  type SessionTokens,
} from './auth.service.js'

function meta(req: Request): SessionMeta {
  return {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  }
}

function applyCookies(res: Response, tokens: SessionTokens) {
  setAccessCookie(res, tokens.accessToken, tokens.accessMaxAge)
  setRefreshCookie(res, tokens.refreshToken, tokens.refreshMaxAge)
}

export async function register(req: Request, res: Response) {
  const body = validated<typeof registerSchema>(req, 'body')
  const { user, tokens } = await registerUser(body, meta(req))
  applyCookies(res, tokens)
  res.status(201).json({
    data: { user, accessTokenExpiresAt: tokens.accessExpiresAt.toISOString() },
  })
}

export async function login(req: Request, res: Response) {
  const body = validated<typeof loginSchema>(req, 'body')
  const { user, tokens } = await loginUser(body, meta(req))
  applyCookies(res, tokens)
  res.json({
    data: { user, accessTokenExpiresAt: tokens.accessExpiresAt.toISOString() },
  })
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE] as string | undefined
  if (!token) throw unauthorized('No hay una sesión activa')
  const { user, tokens } = await rotateSession(token, meta(req))
  applyCookies(res, tokens)
  res.json({
    data: { user, accessTokenExpiresAt: tokens.accessExpiresAt.toISOString() },
  })
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE] as string | undefined
  await logoutSession(token)
  clearAuthCookies(res)
  res.status(204).end()
}

export async function me(req: Request, res: Response) {
  res.json({ data: req.user })
}

export async function updatePassword(req: Request, res: Response) {
  const body = validated<typeof changePasswordSchema>(req, 'body')
  await changePassword(req.user!.id, body.currentPassword, body.newPassword)
  clearAuthCookies(res)
  res.json({ data: { message: 'Contraseña actualizada. Inicia sesión de nuevo.' } })
}
