import type { Prisma } from '@prisma/client'
import type {
  AdminUser,
  AuthUser,
  Booking,
  Destination,
  Review,
} from '@turismo/shared'

export function dateOnly(value: Date): string {
  return value.toISOString().slice(0, 10)
}

export function iso(value: Date): string {
  return value.toISOString()
}

type DestinationPayload = Prisma.DestinationGetPayload<{
  include: { category: true; images: true }
}>

export function toDestination(destination: DestinationPayload): Destination {
  return {
    id: destination.id,
    slug: destination.slug,
    title: destination.title,
    description: destination.description,
    category: {
      id: destination.category.id,
      slug: destination.category.slug,
      name: destination.category.name,
      icon: destination.category.icon,
    },
    city: destination.city,
    country: destination.country,
    address: destination.address,
    latitude: destination.latitude === null ? null : Number(destination.latitude),
    longitude: destination.longitude === null ? null : Number(destination.longitude),
    priceAmount: Number(destination.priceAmount),
    priceUnit: destination.priceUnit,
    currency: destination.currency,
    durationDays: destination.durationDays,
    maxGroupSize: destination.maxGroupSize,
    dailyCapacity: destination.dailyCapacity,
    coverImageUrl: destination.coverImageUrl,
    ratingAvg: Number(destination.ratingAvg),
    reviewCount: destination.reviewCount,
    isActive: destination.isActive,
    images: [...destination.images]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((image) => ({
        id: image.id,
        url: image.url,
        alt: image.alt,
        sortOrder: image.sortOrder,
      })),
    createdAt: iso(destination.createdAt),
  }
}

type BookingPayload = Prisma.BookingGetPayload<{
  include: {
    destination: true
    user: { select: { id: true; fullName: true; email: true } }
  }
}>

export function toBooking(booking: BookingPayload): Booking {
  return {
    id: booking.id,
    reference: booking.reference,
    startDate: dateOnly(booking.startDate),
    endDate: dateOnly(booking.endDate),
    guests: booking.guests,
    nights: booking.nights,
    unitPrice: Number(booking.unitPrice),
    subtotal: Number(booking.subtotal),
    taxAmount: Number(booking.taxAmount),
    totalAmount: Number(booking.totalAmount),
    currency: booking.currency,
    status: booking.status,
    notes: booking.notes,
    createdAt: iso(booking.createdAt),
    destination: {
      id: booking.destination.id,
      slug: booking.destination.slug,
      title: booking.destination.title,
      city: booking.destination.city,
      country: booking.destination.country,
      coverImageUrl: booking.destination.coverImageUrl,
    },
    user: {
      id: booking.user.id,
      fullName: booking.user.fullName,
      email: booking.user.email,
    },
  }
}

type ReviewPayload = Prisma.ReviewGetPayload<{
  include: {
    user: { select: { id: true; fullName: true } }
    destination: { select: { id: true; slug: true; title: true } }
  }
}>

export function toReview(review: ReviewPayload): Review {
  return {
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    createdAt: iso(review.createdAt),
    user: {
      id: review.user.id,
      fullName: review.user.fullName,
    },
    destination: {
      id: review.destination.id,
      slug: review.destination.slug,
      title: review.destination.title,
    },
  }
}

type UserPayload = Prisma.UserGetPayload<Record<string, never>>

export function toAuthUser(user: UserPayload): AuthUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    createdAt: iso(user.createdAt),
  }
}

type AdminUserPayload = Prisma.UserGetPayload<{ include: { _count: { select: { bookings: true } } } }>

export function toAdminUser(user: AdminUserPayload): AdminUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isActive: user.isActive,
    createdAt: iso(user.createdAt),
    bookingsCount: user._count.bookings,
  }
}
