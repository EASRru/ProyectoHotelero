import type { Prisma } from '@prisma/client'
import type {
  DestinationFilters,
  DestinationInput,
  DestinationUpdateInput,
  Paginated,
  Review,
} from '@turismo/shared'
import { prisma } from '../../db/prisma.js'
import { conflict, notFound } from '../../lib/apiError.js'
import { toDestination, toReview } from '../../lib/serializers.js'

const destinationInclude = {
  category: true,
  images: { orderBy: { sortOrder: 'asc' as const } },
} as const

function orderBy(sort: DestinationFilters['sort']): Prisma.DestinationOrderByWithRelationInput[] {
  switch (sort) {
    case 'price_asc':
      return [{ priceAmount: 'asc' }]
    case 'price_desc':
      return [{ priceAmount: 'desc' }]
    case 'rating':
      return [{ ratingAvg: 'desc' }, { reviewCount: 'desc' }]
    case 'newest':
      return [{ createdAt: 'desc' }]
    default:
      return [{ reviewCount: 'desc' }, { ratingAvg: 'desc' }, { createdAt: 'desc' }]
  }
}

function buildWhere(filters: DestinationFilters, includeInactive = false): Prisma.DestinationWhereInput {
  return {
    ...(includeInactive ? {} : { isActive: true }),
    ...(filters.category
      ? { category: { is: { slug: filters.category } } }
      : {}),
    ...(filters.city
      ? { city: { contains: filters.city, mode: 'insensitive' } }
      : {}),
    ...(filters.country
      ? { country: { contains: filters.country, mode: 'insensitive' } }
      : {}),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? {
          priceAmount: {
            ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
            ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
          },
        }
      : {}),
    ...(filters.guests ? { maxGroupSize: { gte: filters.guests } } : {}),
    ...(filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: 'insensitive' } },
            { description: { contains: filters.q, mode: 'insensitive' } },
            { city: { contains: filters.q, mode: 'insensitive' } },
            { country: { contains: filters.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  }
}

export async function listDestinations(
  filters: DestinationFilters,
): Promise<Paginated<ReturnType<typeof toDestination>>> {
  const where = buildWhere(filters)
  const [total, destinations] = await Promise.all([
    prisma.destination.count({ where }),
    prisma.destination.findMany({
      where,
      include: destinationInclude,
      orderBy: orderBy(filters.sort),
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
  ])

  return {
    data: destinations.map(toDestination),
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.limit)),
    },
  }
}

export async function listAdminDestinations(
  filters: DestinationFilters,
): Promise<Paginated<ReturnType<typeof toDestination>>> {
  const where = buildWhere(filters, true)
  const [total, destinations] = await Promise.all([
    prisma.destination.count({ where }),
    prisma.destination.findMany({
      where,
      include: destinationInclude,
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
  ])

  return {
    data: destinations.map(toDestination),
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.limit)),
    },
  }
}

export async function getDestinationBySlug(slug: string, includeInactive = false) {
  const destination = await prisma.destination.findUnique({
    where: { slug },
    include: destinationInclude,
  })
  if (!destination || (!includeInactive && !destination.isActive)) {
    throw notFound('El destino no existe o ya no está disponible')
  }
  return toDestination(destination)
}

export async function getDestinationById(id: string) {
  const destination = await prisma.destination.findUnique({
    where: { id },
    include: destinationInclude,
  })
  if (!destination) throw notFound('Destino no encontrado')
  return toDestination(destination)
}

export async function listDestinationReviews(
  slug: string,
  page: number,
  limit: number,
): Promise<Paginated<Review>> {
  const destination = await prisma.destination.findUnique({
    where: { slug },
    select: { id: true },
  })
  if (!destination) throw notFound('El destino no existe')

  const [total, reviews] = await Promise.all([
    prisma.review.count({ where: { destinationId: destination.id } }),
    prisma.review.findMany({
      where: { destinationId: destination.id },
      include: {
        user: { select: { id: true, fullName: true } },
        destination: { select: { id: true, slug: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ])

  return {
    data: reviews.map(toReview),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 150)
}

async function ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
  let candidate = base || 'destino'
  let suffix = 2
  for (;;) {
    const existing = await prisma.destination.findUnique({
      where: { slug: candidate },
      select: { id: true },
    })
    if (!existing || existing.id === excludeId) return candidate
    candidate = `${base}-${suffix}`
    suffix += 1
  }
}

export async function createDestination(input: DestinationInput, adminId: string) {
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } })
  if (!category) throw notFound('La categoría seleccionada no existe')

  let slug: string
  if (input.slug) {
    const existing = await prisma.destination.findUnique({ where: { slug: input.slug } })
    if (existing) throw conflict('Ya existe un destino con ese slug')
    slug = input.slug
  } else {
    slug = await ensureUniqueSlug(slugify(input.title))
  }

  const destination = await prisma.destination.create({
    data: {
      slug,
      title: input.title,
      description: input.description,
      categoryId: input.categoryId,
      city: input.city,
      country: input.country,
      address: input.address || null,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      priceAmount: input.priceAmount,
      priceUnit: input.priceUnit,
      currency: input.currency.toUpperCase(),
      durationDays: input.durationDays,
      maxGroupSize: input.maxGroupSize,
      dailyCapacity: input.dailyCapacity,
      coverImageUrl: input.coverImageUrl,
      isActive: input.isActive,
      createdBy: adminId,
      images: {
        create: input.images.map((image, index) => ({
          url: image.url,
          alt: image.alt || input.title,
          sortOrder: index,
        })),
      },
    },
    include: destinationInclude,
  })

  return toDestination(destination)
}

export async function updateDestination(id: string, input: DestinationUpdateInput) {
  const existing = await prisma.destination.findUnique({ where: { id } })
  if (!existing) throw notFound('Destino no encontrado')

  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } })
    if (!category) throw notFound('La categoría seleccionada no existe')
  }

  let slug: string | undefined
  if (input.slug && input.slug !== existing.slug) {
    const duplicate = await prisma.destination.findUnique({ where: { slug: input.slug } })
    if (duplicate && duplicate.id !== id) throw conflict('Ya existe un destino con ese slug')
    slug = input.slug
  }

  const { images, currency, ...rest } = input

  const destination = await prisma.destination.update({
    where: { id },
    data: {
      ...rest,
      ...(slug ? { slug } : {}),
      ...(currency ? { currency: currency.toUpperCase() } : {}),
      ...(input.address !== undefined ? { address: input.address || null } : {}),
      ...(input.latitude !== undefined ? { latitude: input.latitude } : {}),
      ...(input.longitude !== undefined ? { longitude: input.longitude } : {}),
      ...(images
        ? {
            images: {
              deleteMany: {},
              create: images.map((image, index) => ({
                url: image.url,
                alt: image.alt || input.title || existing.title,
                sortOrder: index,
              })),
            },
          }
        : {}),
    },
    include: destinationInclude,
  })

  return toDestination(destination)
}

export async function softDeleteDestination(id: string) {
  const existing = await prisma.destination.findUnique({ where: { id } })
  if (!existing) throw notFound('Destino no encontrado')
  await prisma.destination.update({ where: { id }, data: { isActive: false } })
  return { id }
}

export async function listCategories() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  return categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    icon: category.icon,
  }))
}
