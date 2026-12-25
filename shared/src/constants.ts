export const ROLES = ['USER', 'ADMIN'] as const
export type Role = (typeof ROLES)[number]

export const BOOKING_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
  'COMPLETED',
] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const PRICE_UNITS = ['PER_NIGHT', 'PER_TRIP'] as const
export type PriceUnit = (typeof PRICE_UNITS)[number]

export const DESTINATION_SORTS = [
  'recommended',
  'price_asc',
  'price_desc',
  'rating',
  'newest',
] as const
export type DestinationSort = (typeof DESTINATION_SORTS)[number]

export const DEFAULT_PAGE_SIZE = 9
export const MAX_PAGE_SIZE = 50

/** Moneda y localización del catálogo: La Paz, Bolivia. */
export const DEFAULT_CURRENCY = 'BOB'
export const CURRENCY_SYMBOL = 'Bs'
export const DEFAULT_LOCALE = 'es-BO'
/** IVA boliviano (13 %). */
export const DEFAULT_TAX_RATE = 0.13

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmada',
  CANCELLED: 'Cancelada',
  COMPLETED: 'Completada',
}

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  PER_NIGHT: 'por persona / noche',
  PER_TRIP: 'por persona / experiencia',
}
