import { Prisma } from '@prisma/client'
import type { CreateReviewInput, Role, UpdateReviewInput } from '@turismo/shared'
import { prisma } from '../../db/prisma.js'
import { conflict, forbidden, notFound } from '../../lib/apiError.js'
import { toReview } from '../../lib/serializers.js'
import { toUtcDate, todayString, type Db } from '../bookings/availability.service.js'

const reviewInclude = {
  user: { select: { id: true, fullName: true } },
  destination: { select: { id: true, slug: true, title: true } },
} as const

async function recalculateRating(db: Db, destinationId: string) {
  const aggregate = await db.review.aggregate({
    where: { destinationId },
    _avg: { rating: true },
    _count: { _all: true },
  })
  await db.destination.update({
    where: { id: destinationId },
    data: {
      ratingAvg: new Prisma.Decimal(aggregate._avg.rating ?? 0).toDecimalPlaces(2),
      reviewCount: aggregate._count._all,
    },
  })
}

export async function createReview(
  userId: string,
  slug: string,
  input: CreateReviewInput,
) {
  const destination = await prisma.destination.findUnique({ where: { slug } })
  if (!destination || !destination.isActive) throw notFound('El destino no existe')

  const existing = await prisma.review.findUnique({
    where: { userId_destinationId: { userId, destinationId: destination.id } },
  })
  if (existing) throw conflict('Ya has publicado una reseña para este destino')

  const booking = await prisma.booking.findFirst({
    where: {
      userId,
      destinationId: destination.id,
      status: { in: ['CONFIRMED', 'COMPLETED'] },
      endDate: { lte: toUtcDate(todayString()) },
    },
    orderBy: { endDate: 'desc' },
  })
  if (!booking) {
    throw forbidden('Solo puedes reseñar destinos que ya hayas visitado con una reserva confirmada')
  }

  const review = await prisma.$transaction(async (tx) => {
    const created = await tx.review.create({
      data: {
        userId,
        destinationId: destination.id,
        bookingId: booking.id,
        rating: input.rating,
        comment: input.comment?.trim() || null,
      },
      include: reviewInclude,
    })
    await recalculateRating(tx, destination.id)
    return created
  })

  return toReview(review)
}

export async function updateReview(
  id: string,
  actor: { id: string; role: Role },
  input: UpdateReviewInput,
) {
  const review = await prisma.review.findUnique({ where: { id } })
  if (!review) throw notFound('Reseña no encontrada')
  if (review.userId !== actor.id) throw forbidden('Solo puedes editar tus propias reseñas')

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.review.update({
      where: { id },
      data: {
        ...(input.rating !== undefined ? { rating: input.rating } : {}),
        ...(input.comment !== undefined ? { comment: input.comment?.trim() || null } : {}),
      },
      include: reviewInclude,
    })
    await recalculateRating(tx, review.destinationId)
    return result
  })

  return toReview(updated)
}

export async function deleteReview(id: string, actor: { id: string; role: Role }) {
  const review = await prisma.review.findUnique({ where: { id } })
  if (!review) throw notFound('Reseña no encontrada')
  if (actor.role !== 'ADMIN' && review.userId !== actor.id) {
    throw forbidden('No puedes eliminar esta reseña')
  }

  await prisma.$transaction(async (tx) => {
    await tx.review.delete({ where: { id } })
    await recalculateRating(tx, review.destinationId)
  })

  return { id }
}

export async function listOwnReviews(userId: string) {
  const reviews = await prisma.review.findMany({
    where: { userId },
    include: reviewInclude,
    orderBy: { createdAt: 'desc' },
  })
  return reviews.map(toReview)
}
