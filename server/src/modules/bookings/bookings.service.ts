import { createHash, randomBytes } from 'node:crypto'
import type { AdminBookingsQuery, BookingStatus, CreateBookingInput, Paginated, Role } from '@turismo/shared'
import { prisma } from '../../db/prisma.js'
import { badRequest, conflict, forbidden, notFound } from '../../lib/apiError.js'
import { toBooking } from '../../lib/serializers.js'
import {
  assertAvailability,
  calculatePricing,
  toUtcDate,
  todayString,
} from './availability.service.js'

const bookingInclude = {
  destination: true,
  user: { select: { id: true, fullName: true, email: true } },
} as const

function reference() {
  return `TRV-${randomBytes(4).toString('hex').toUpperCase()}`
}

function idempotencyHash(userId: string, key: string) {
  return createHash('sha256').update(`${userId}:${key}`).digest('hex')
}

export async function createBooking(
  userId: string,
  input: CreateBookingInput,
  idempotencyKey?: string,
) {
  const scopedKey = idempotencyKey ? idempotencyHash(userId, idempotencyKey) : undefined

  if (scopedKey) {
    const existing = await prisma.booking.findUnique({
      where: { idempotencyKey: scopedKey },
      include: bookingInclude,
    })
    if (existing) return toBooking(existing)
  }

  const booking = await prisma.$transaction(
    async (tx) => {
      // Serializa las reservas concurrentes del mismo destino.
      await tx.$queryRaw`SELECT id FROM destinations WHERE id = ${input.destinationId}::uuid FOR UPDATE`

      const destination = await tx.destination.findUnique({
        where: { id: input.destinationId },
      })
      if (!destination || !destination.isActive) {
        throw notFound('El destino no existe o ya no está disponible')
      }

      const { nights } = await assertAvailability(
        tx,
        destination,
        input.startDate,
        input.endDate,
        input.guests,
      )

      const pricing = calculatePricing(destination, nights, input.guests)

      const created = await tx.booking.create({
        data: {
          reference: reference(),
          idempotencyKey: scopedKey ?? null,
          userId,
          destinationId: destination.id,
          startDate: toUtcDate(input.startDate),
          endDate: toUtcDate(input.endDate),
          guests: input.guests,
          nights,
          unitPrice: pricing.unitPrice,
          subtotal: pricing.subtotal,
          taxAmount: pricing.taxAmount,
          totalAmount: pricing.totalAmount,
          currency: destination.currency,
          status: 'CONFIRMED',
          notes: input.notes?.trim() || null,
        },
        include: bookingInclude,
      })

      return created
    },
    { timeout: 20_000 },
  )

  return toBooking(booking)
}

export async function listOwnBookings(userId: string) {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: bookingInclude,
    orderBy: [{ startDate: 'desc' }, { createdAt: 'desc' }],
    take: 100,
  })
  return bookings.map(toBooking)
}

export async function getBookingById(
  id: string,
  actor: { id: string; role: Role },
) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: bookingInclude,
  })
  if (!booking) throw notFound('Reserva no encontrada')
  if (actor.role !== 'ADMIN' && booking.userId !== actor.id) {
    throw notFound('Reserva no encontrada')
  }
  return toBooking(booking)
}

export async function cancelBooking(
  id: string,
  actor: { id: string; role: Role },
) {
  const booking = await prisma.booking.findUnique({ where: { id } })
  if (!booking) throw notFound('Reserva no encontrada')
  if (actor.role !== 'ADMIN' && booking.userId !== actor.id) {
    throw notFound('Reserva no encontrada')
  }
  if (booking.status === 'CANCELLED') {
    throw conflict('La reserva ya está cancelada')
  }
  if (booking.status === 'COMPLETED') {
    throw conflict('No se puede cancelar una reserva ya completada')
  }
  if (actor.role !== 'ADMIN' && booking.startDate.toISOString().slice(0, 10) <= todayString()) {
    throw badRequest('Solo puedes cancelar reservas que aún no han comenzado')
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { status: 'CANCELLED', cancelledAt: new Date() },
    include: bookingInclude,
  })
  return toBooking(updated)
}

export async function listAllBookings(
  query: AdminBookingsQuery,
): Promise<Paginated<ReturnType<typeof toBooking>>> {
  const where = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.q
      ? {
          OR: [
            { reference: { contains: query.q, mode: 'insensitive' as const } },
            {
              destination: {
                is: { title: { contains: query.q, mode: 'insensitive' as const } },
              },
            },
            {
              user: {
                is: { email: { contains: query.q, mode: 'insensitive' as const } },
              },
            },
            {
              user: {
                is: { fullName: { contains: query.q, mode: 'insensitive' as const } },
              },
            },
          ],
        }
      : {}),
  }

  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      include: bookingInclude,
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
  ])

  return {
    data: bookings.map(toBooking),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  }
}

export async function updateBookingStatus(id: string, status: BookingStatus) {
  const booking = await prisma.booking.findUnique({ where: { id } })
  if (!booking) throw notFound('Reserva no encontrada')

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      status,
      cancelledAt: status === 'CANCELLED' ? new Date() : null,
    },
    include: bookingInclude,
  })
  return toBooking(updated)
}

export async function assertBookingOwner(id: string, userId: string) {
  const booking = await prisma.booking.findUnique({ where: { id }, select: { userId: true } })
  if (!booking || booking.userId !== userId) throw forbidden()
}
