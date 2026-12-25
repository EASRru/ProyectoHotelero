import { z } from 'zod'
import {
  BOOKING_STATUSES,
  DEFAULT_CURRENCY,
  DESTINATION_SORTS,
  MAX_PAGE_SIZE,
  PRICE_UNITS,
} from './constants.js'

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato AAAA-MM-DD')

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email('Introduce un correo electrónico válido')
  .max(255)

const imageUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (value) => /^https?:\/\/\S+$/i.test(value) || /^\/uploads\/[\w./-]+$/i.test(value),
    'URL de imagen no válida',
  )

export const passwordSchema = z
  .string()
  .min(10, 'La contraseña debe tener al menos 10 caracteres')
  .max(128, 'La contraseña es demasiado larga')
  .regex(/[a-z]/, 'La contraseña debe incluir una minúscula')
  .regex(/[A-Z]/, 'La contraseña debe incluir una mayúscula')
  .regex(/[0-9]/, 'La contraseña debe incluir un número')

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'El nombre es demasiado corto')
    .max(120, 'El nombre es demasiado largo'),
  email,
  password: passwordSchema,
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Introduce tu contraseña').max(128),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: passwordSchema,
})

export const destinationFiltersSchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  city: z.string().trim().max(100).optional(),
  country: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().min(0).max(1_000_000).optional(),
  maxPrice: z.coerce.number().min(0).max(1_000_000).optional(),
  guests: z.coerce.number().int().min(1).max(50).optional(),
  sort: z.enum(DESTINATION_SORTS).default('recommended'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(9),
})

export const destinationInputSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug no válido')
    .min(3)
    .max(160)
    .optional(),
  description: z.string().trim().min(20).max(5000),
  categoryId: z.string().uuid('Categoría no válida'),
  city: z.string().trim().min(2).max(100),
  country: z.string().trim().min(2).max(100),
  address: z.string().trim().max(255).optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  priceAmount: z.number().min(0).max(1_000_000),
  priceUnit: z.enum(PRICE_UNITS).default('PER_NIGHT'),
  currency: z.string().length(3).default(DEFAULT_CURRENCY),
  durationDays: z.number().int().min(1).max(365),
  maxGroupSize: z.number().int().min(1).max(100),
  dailyCapacity: z.number().int().min(1).max(500),
  coverImageUrl: imageUrlSchema,
  isActive: z.boolean().default(true),
  images: z
    .array(
      z.object({
        url: imageUrlSchema,
        alt: z.string().trim().max(160).optional().default(''),
      }),
    )
    .max(10)
    .default([]),
})

export const destinationUpdateSchema = destinationInputSchema.partial().extend({
  images: destinationInputSchema.shape.images.optional(),
})

export const availabilityQuerySchema = z
  .object({
    from: isoDate.optional(),
    to: isoDate.optional(),
    guests: z.coerce.number().int().min(1).max(50).default(1),
  })
  .refine(
    (value) => {
      if (!value.from || !value.to) return true
      return value.to > value.from
    },
    { message: 'La fecha de salida debe ser posterior a la de entrada', path: ['to'] },
  )

export const createBookingSchema = z
  .object({
    destinationId: z.string().uuid('Destino no válido'),
    startDate: isoDate,
    endDate: isoDate,
    guests: z.number().int().min(1).max(50),
    notes: z.string().trim().max(1000).optional(),
  })
  .refine((value) => value.endDate > value.startDate, {
    message: 'La fecha de salida debe ser posterior a la de entrada',
    path: ['endDate'],
  })

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1500).optional(),
})

export const updateReviewSchema = createReviewSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'No hay cambios que guardar' },
)

export const adminBookingsQuerySchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
})

export const updateBookingStatusSchema = z.object({
  status: z.enum(BOOKING_STATUSES),
})

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(10),
})

export const updateRoleSchema = z.object({
  role: z.enum(['USER', 'ADMIN']),
})

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type DestinationFilters = z.infer<typeof destinationFiltersSchema>
export type DestinationInput = z.infer<typeof destinationInputSchema>
export type DestinationUpdateInput = z.infer<typeof destinationUpdateSchema>
export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>
export type CreateBookingInput = z.infer<typeof createBookingSchema>
export type CreateReviewInput = z.infer<typeof createReviewSchema>
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>
export type AdminBookingsQuery = z.infer<typeof adminBookingsQuerySchema>
