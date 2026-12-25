import type { NextFunction, Request, Response } from 'express'
import { ACCESS_COOKIE } from '../config/cookies.js'
import { prisma } from '../db/prisma.js'
import { ApiError, unauthorized } from '../lib/apiError.js'
import { verifyAccessToken } from '../lib/jwt.js'
import { toAuthUser } from '../lib/serializers.js'

async function resolveUser(req: Request) {
  const token = req.cookies?.[ACCESS_COOKIE] as string | undefined
  if (!token) return null
  try {
    const payload = await verifyAccessToken(token)
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user || !user.isActive) return null
    return toAuthUser(user)
  } catch {
    return null
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const user = await resolveUser(req)
  if (!user) {
    next(new ApiError(401, 'TOKEN_EXPIRED', 'Tu sesión ha caducado o no es válida'))
    return
  }
  req.user = user
  next()
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const user = await resolveUser(req)
  if (user) req.user = user
  next()
}

export function requireVerifiedUser(req: Request) {
  if (!req.user) throw unauthorized()
  return req.user
}
