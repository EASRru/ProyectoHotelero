import { createHash, randomUUID } from 'node:crypto'
import { jwtVerify, SignJWT } from 'jose'
import type { Role } from '@turismo/shared'
import { env } from '../config/env.js'

const ISSUER = 'terra-api'
const AUDIENCE = 'terra-web'
const accessSecret = new TextEncoder().encode(env.JWT_ACCESS_SECRET)
const refreshSecret = new TextEncoder().encode(env.JWT_REFRESH_SECRET)

export function parseDuration(value: string): number {
  const match = /^(\d+)([smhd])$/.exec(value.trim())
  if (!match) throw new Error(`Duración no válida: ${value}`)
  const amount = Number(match[1])
  const unit = match[2]
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 }
  return amount * multipliers[unit]
}

export interface AccessToken {
  token: string
  maxAge: number
  expiresAt: Date
}

export interface RefreshToken {
  token: string
  jti: string
  familyId: string
  maxAge: number
  expiresAt: Date
}

export async function signAccessToken(userId: string, role: Role): Promise<AccessToken> {
  const maxAge = parseDuration(env.ACCESS_TOKEN_TTL)
  const expiresAt = new Date(Date.now() + maxAge * 1000)
  const token = await new SignJWT({ role, type: 'access' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(accessSecret)
  return { token, maxAge, expiresAt }
}

export async function signRefreshToken(
  userId: string,
  familyId: string = randomUUID(),
): Promise<RefreshToken> {
  const maxAge = parseDuration(env.REFRESH_TOKEN_TTL)
  const expiresAt = new Date(Date.now() + maxAge * 1000)
  const jti = randomUUID()
  const token = await new SignJWT({ familyId, type: 'refresh' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(refreshSecret)
  return { token, jti, familyId, maxAge, expiresAt }
}

export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, accessSecret, {
    issuer: ISSUER,
    audience: AUDIENCE,
  })
  if (payload.type !== 'access' || !payload.sub) throw new Error('Token de acceso no válido')
  return payload as typeof payload & { sub: string; role: Role }
}

export async function verifyRefreshToken(token: string) {
  const { payload } = await jwtVerify(token, refreshSecret, {
    issuer: ISSUER,
    audience: AUDIENCE,
  })
  if (payload.type !== 'refresh' || !payload.sub || typeof payload.familyId !== 'string') {
    throw new Error('Token de refresco no válido')
  }
  return payload as typeof payload & { sub: string; familyId: string }
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}
