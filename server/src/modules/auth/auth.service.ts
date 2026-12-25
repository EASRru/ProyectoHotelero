import type { AuthUser, Role } from '@turismo/shared'
import { prisma } from '../../db/prisma.js'
import { conflict, unauthorized } from '../../lib/apiError.js'
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../lib/jwt.js'
import { hashPassword, verifyPassword } from '../../lib/password.js'
import { toAuthUser } from '../../lib/serializers.js'

export interface SessionMeta {
  ip?: string
  userAgent?: string
}

export interface SessionTokens {
  accessToken: string
  accessMaxAge: number
  accessExpiresAt: Date
  refreshToken: string
  refreshMaxAge: number
}

interface SessionUser {
  id: string
  role: Role
}

let dummyHashPromise: Promise<string> | null = null

async function dummyHash() {
  dummyHashPromise ??= hashPassword('timing-attack-mitigation-123')
  return dummyHashPromise
}

async function issueSession(
  user: SessionUser,
  meta: SessionMeta,
  familyId?: string,
): Promise<SessionTokens> {
  const access = await signAccessToken(user.id, user.role)
  const refresh = await signRefreshToken(user.id, familyId)
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refresh.token),
      familyId: refresh.familyId,
      expiresAt: refresh.expiresAt,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    },
  })
  return {
    accessToken: access.token,
    accessMaxAge: access.maxAge,
    accessExpiresAt: access.expiresAt,
    refreshToken: refresh.token,
    refreshMaxAge: refresh.maxAge,
  }
}

export async function registerUser(
  input: { fullName: string; email: string; password: string },
  meta: SessionMeta,
): Promise<{ user: AuthUser; tokens: SessionTokens }> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) throw conflict('Ya existe una cuenta con ese correo electrónico')

  const passwordHash = await hashPassword(input.password)
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      passwordHash,
      role: 'USER',
    },
  })

  const tokens = await issueSession(user, meta)
  return { user: toAuthUser(user), tokens }
}

export async function loginUser(
  input: { email: string; password: string },
  meta: SessionMeta,
): Promise<{ user: AuthUser; tokens: SessionTokens }> {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  const validPassword = await verifyPassword(
    user?.passwordHash ?? (await dummyHash()),
    input.password,
  )

  if (!user || !validPassword) {
    throw unauthorized('Correo electrónico o contraseña incorrectos')
  }
  if (!user.isActive) {
    throw unauthorized('Esta cuenta está desactivada. Contacta con soporte.')
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  })

  const tokens = await issueSession(user, meta)
  return { user: toAuthUser(user), tokens }
}

export async function rotateSession(
  token: string | undefined,
  meta: SessionMeta,
): Promise<{ user: AuthUser; tokens: SessionTokens }> {
  if (!token) throw unauthorized('No hay una sesión activa')

  let payload: Awaited<ReturnType<typeof verifyRefreshToken>>
  try {
    payload = await verifyRefreshToken(token)
  } catch {
    throw unauthorized('La sesión ha caducado. Inicia sesión de nuevo.')
  }

  const tokenHash = hashToken(token)
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } })
  if (!stored) throw unauthorized('La sesión ya no es válida')

  if (stored.revokedAt) {
    // Posible reutilización de un token rotado: revocamos toda la familia.
    await prisma.refreshToken.updateMany({
      where: { familyId: stored.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    })
    throw unauthorized('Detectamos un uso no válido de la sesión. Inicia sesión de nuevo.')
  }

  if (stored.expiresAt.getTime() <= Date.now()) {
    throw unauthorized('La sesión ha caducado. Inicia sesión de nuevo.')
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } })
  if (!user || !user.isActive) throw unauthorized('La cuenta no está disponible')

  const tokens = await issueSession(user, meta, stored.familyId)
  const newHash = hashToken(tokens.refreshToken)
  const newRecord = await prisma.refreshToken.findUnique({
    where: { tokenHash: newHash },
    select: { id: true },
  })

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: {
      revokedAt: new Date(),
      replacedByTokenId: newRecord?.id ?? null,
    },
  })

  return { user: toAuthUser(user), tokens }
}

export async function logoutSession(token: string | undefined) {
  if (!token) return
  const tokenHash = hashToken(token)
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  })
}

export async function revokeAllSessions(userId: string) {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  })
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw unauthorized()

  const valid = await verifyPassword(user.passwordHash, currentPassword)
  if (!valid) throw unauthorized('La contraseña actual no es correcta')

  const passwordHash = await hashPassword(newPassword)
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } })
  await revokeAllSessions(userId)
}
