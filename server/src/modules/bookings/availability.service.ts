import { Prisma, type PrismaClient } from '@prisma/client'
import type { AvailabilityDay, AvailabilityResponse } from '@turismo/shared'
import { env } from '../../config/env.js'
import { prisma } from '../../db/prisma.js'
import { badRequest, conflict } from '../../lib/apiError.js'
import { dateOnly } from '../../lib/serializers.js'

export type Db = PrismaClient | Prisma.TransactionClient

export const ACTIVE_BOOKING_STATUSES = ['PENDING', 'CONFIRMED'] as const
export const MAX_NIGHTS = 60

export function todayString(): string {
  return new Date().toISOString().slice(0, 10)
}

export function toUtcDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`)
}

export function addDays(value: string, days: number): string {
  const date = toUtcDate(value)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function eachDay(start: string, end: string): string[] {
  const days: string[] = []
  const cursor = toUtcDate(start)
  const limit = toUtcDate(end)
  while (cursor < limit && days.length <= MAX_NIGHTS) {
    days.push(cursor.toISOString().slice(0, 10))
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return days
}

export function calculatePricing(
  destination: {
    priceAmount: Prisma.Decimal | number | string
    priceUnit: 'PER_NIGHT' | 'PER_TRIP'
    currency: string
  },
  nights: number,
  guests: number,
) {
  const unit = new Prisma.Decimal(destination.priceAmount)
  const subtotal =
    destination.priceUnit === 'PER_NIGHT'
      ? unit.mul(guests).mul(nights)
      : unit.mul(guests)
  const subtotalRounded = subtotal.toDecimalPlaces(2)
  const taxAmount = subtotalRounded.mul(env.TAX_RATE).toDecimalPlaces(2)
  const totalAmount = subtotalRounded.add(taxAmount).toDecimalPlaces(2)
  return {
    unitPrice: unit.toDecimalPlaces(2),
    subtotal: subtotalRounded,
    taxAmount,
    totalAmount,
  }
}

type AvailabilityDestination = {
  id: string
  dailyCapacity: number
  maxGroupSize: number
  priceAmount: Prisma.Decimal | number | string
  priceUnit: 'PER_NIGHT' | 'PER_TRIP'
  currency: string
}

async function occupancyByDay(
  db: Db,
  destinationId: string,
  start: string,
  end: string,
): Promise<Map<string, number>> {
  const bookings = await db.booking.findMany({
    where: {
      destinationId,
      status: { in: [...ACTIVE_BOOKING_STATUSES] },
      startDate: { lt: toUtcDate(end) },
      endDate: { gt: toUtcDate(start) },
    },
    select: { startDate: true, endDate: true, guests: true },
  })

  const occupancy = new Map<string, number>()
  for (const day of eachDay(start, end)) {
    occupancy.set(day, 0)
  }
  for (const booking of bookings) {
    const bookingStart = dateOnly(booking.startDate)
    const bookingEnd = dateOnly(booking.endDate)
    for (const [day] of occupancy) {
      if (day >= bookingStart && day < bookingEnd) {
        occupancy.set(day, (occupancy.get(day) ?? 0) + booking.guests)
      }
    }
  }
  return occupancy
}

export async function getAvailability(
  destination: AvailabilityDestination,
  from: string,
  to: string,
  guests: number,
  db: Db = prisma,
): Promise<AvailabilityResponse> {
  const nights = eachDay(from, to).length
  if (nights === 0) throw badRequest('El rango de fechas no es válido')
  if (nights > MAX_NIGHTS) {
    throw badRequest(`No se pueden reservar más de ${MAX_NIGHTS} noches de una vez`)
  }
  if (guests > destination.maxGroupSize) {
    throw badRequest(
      `Este destino admite un máximo de ${destination.maxGroupSize} personas por reserva`,
    )
  }

  const occupancy = await occupancyByDay(db, destination.id, from, to)
  const today = todayString()

  const days: AvailabilityDay[] = [...occupancy.entries()].map(([date, reserved]) => {
    const remaining = Math.max(0, destination.dailyCapacity - reserved)
    const isPast = date < today
    return {
      date,
      capacity: destination.dailyCapacity,
      reserved,
      remaining,
      available: !isPast && remaining >= guests,
    }
  })

  const pricing = calculatePricing(destination, nights, guests)
  const available = days.every((day) => day.available)

  return {
    destinationId: destination.id,
    from,
    to,
    guests,
    nights,
    unitPrice: Number(pricing.unitPrice),
    subtotal: Number(pricing.subtotal),
    taxAmount: Number(pricing.taxAmount),
    totalAmount: Number(pricing.totalAmount),
    currency: destination.currency,
    taxRate: env.TAX_RATE,
    available,
    days,
  }
}

export async function assertAvailability(
  db: Db,
  destination: AvailabilityDestination,
  start: string,
  end: string,
  guests: number,
) {
  const nights = eachDay(start, end).length
  if (start < todayString()) {
    throw badRequest('La fecha de entrada no puede estar en el pasado')
  }
  if (nights === 0) throw badRequest('La fecha de salida debe ser posterior a la entrada')
  if (nights > MAX_NIGHTS) {
    throw badRequest(`No se pueden reservar más de ${MAX_NIGHTS} noches de una vez`)
  }
  if (guests > destination.maxGroupSize) {
    throw badRequest(
      `Este destino admite un máximo de ${destination.maxGroupSize} personas por reserva`,
    )
  }

  const occupancy = await occupancyByDay(db, destination.id, start, end)
  for (const [date, reserved] of occupancy) {
    const remaining = destination.dailyCapacity - reserved
    if (remaining < guests) {
      throw conflict(
        `No hay disponibilidad suficiente para el ${date}. Quedan ${Math.max(0, remaining)} plazas.`,
        { date, remaining: Math.max(0, remaining) },
      )
    }
  }

  return { nights }
}
