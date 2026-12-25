import type { AdminStats, AdminUser, Role } from '@turismo/shared'
import { prisma } from '../../db/prisma.js'
import { conflict, notFound } from '../../lib/apiError.js'
import { toAdminUser } from '../../lib/serializers.js'
import { revokeAllSessions } from '../auth/auth.service.js'
import { toUtcDate, todayString } from '../bookings/availability.service.js'

export async function getStats(): Promise<AdminStats> {
  const [revenue, byStatus, usersTotal, destinationsTotal, activeDestinations, upcoming, top] =
    await Promise.all([
      prisma.booking.aggregate({
        where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
        _sum: { totalAmount: true },
      }),
      prisma.booking.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      prisma.user.count(),
      prisma.destination.count(),
      prisma.destination.count({ where: { isActive: true } }),
      prisma.booking.count({
        where: {
          status: 'CONFIRMED',
          startDate: { gte: toUtcDate(todayString()) },
        },
      }),
      prisma.booking.groupBy({
        by: ['destinationId'],
        where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
        _sum: { totalAmount: true },
        _count: { _all: true },
        orderBy: { _sum: { totalAmount: 'desc' } },
        take: 5,
      }),
    ])

  const bookingsByStatus = {
    PENDING: 0,
    CONFIRMED: 0,
    CANCELLED: 0,
    COMPLETED: 0,
  }
  for (const row of byStatus) {
    bookingsByStatus[row.status] = row._count._all
  }

  const destinationIds = top.map((row) => row.destinationId)
  const destinations = await prisma.destination.findMany({
    where: { id: { in: destinationIds } },
    select: { id: true, title: true },
  })
  const titleById = new Map(destinations.map((d) => [d.id, d.title]))

  return {
    revenue: Number(revenue._sum.totalAmount ?? 0),
    bookingsTotal: Object.values(bookingsByStatus).reduce((sum, value) => sum + value, 0),
    bookingsByStatus,
    usersTotal,
    destinationsTotal,
    activeDestinations,
    upcomingBookings: upcoming,
    topDestinations: top.map((row) => ({
      id: row.destinationId,
      title: titleById.get(row.destinationId) ?? 'Destino eliminado',
      bookings: row._count._all,
      revenue: Number(row._sum.totalAmount ?? 0),
    })),
  }
}

export async function listUsers(): Promise<AdminUser[]> {
  const users = await prisma.user.findMany({
    include: { _count: { select: { bookings: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  })
  return users.map(toAdminUser)
}

export async function updateUserRole(actorId: string, id: string, role: Role) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) throw notFound('Usuario no encontrado')

  if (user.id === actorId && role !== 'ADMIN') {
    throw conflict('No puedes quitarte a ti mismo los permisos de administrador')
  }

  if (user.role === 'ADMIN' && role !== 'ADMIN') {
    const activeAdmins = await prisma.user.count({
      where: { role: 'ADMIN', isActive: true },
    })
    if (activeAdmins <= 1) {
      throw conflict('Debe existir al menos un administrador activo')
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { role },
    include: { _count: { select: { bookings: true } } },
  })

  if (role !== 'ADMIN') {
    await revokeAllSessions(id)
  }

  return toAdminUser(updated)
}

export async function updateUserStatus(actorId: string, id: string, isActive: boolean) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) throw notFound('Usuario no encontrado')

  if (user.id === actorId && !isActive) {
    throw conflict('No puedes desactivar tu propia cuenta')
  }

  if (!isActive && user.role === 'ADMIN') {
    const activeAdmins = await prisma.user.count({
      where: { role: 'ADMIN', isActive: true },
    })
    if (activeAdmins <= 1) {
      throw conflict('Debe existir al menos un administrador activo')
    }
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive },
    include: { _count: { select: { bookings: true } } },
  })

  if (!isActive) {
    await revokeAllSessions(id)
  }

  return toAdminUser(updated)
}
