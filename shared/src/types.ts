import type { BookingStatus, PriceUnit, Role } from './constants.js'

export interface AuthUser {
  id: string
  email: string
  fullName: string
  role: Role
  createdAt: string
}

export interface AuthResponse {
  user: AuthUser
  accessTokenExpiresAt: string
}

export interface Category {
  id: string
  slug: string
  name: string
  icon: string | null
}

export interface DestinationImage {
  id: string
  url: string
  alt: string
  sortOrder: number
}

export interface Destination {
  id: string
  slug: string
  title: string
  description: string
  category: Category
  city: string
  country: string
  address: string | null
  latitude: number | null
  longitude: number | null
  priceAmount: number
  priceUnit: PriceUnit
  currency: string
  durationDays: number
  maxGroupSize: number
  dailyCapacity: number
  coverImageUrl: string
  ratingAvg: number
  reviewCount: number
  isActive: boolean
  images: DestinationImage[]
  createdAt: string
}

export interface Review {
  id: string
  rating: number
  comment: string | null
  createdAt: string
  user: {
    id: string
    fullName: string
  }
  destination?: {
    id: string
    slug: string
    title: string
  }
}

export interface Booking {
  id: string
  reference: string
  startDate: string
  endDate: string
  guests: number
  nights: number
  unitPrice: number
  subtotal: number
  taxAmount: number
  totalAmount: number
  currency: string
  status: BookingStatus
  notes: string | null
  createdAt: string
  destination: {
    id: string
    slug: string
    title: string
    city: string
    country: string
    coverImageUrl: string
  }
  user?: {
    id: string
    fullName: string
    email: string
  }
}

export interface AvailabilityDay {
  date: string
  capacity: number
  reserved: number
  remaining: number
  available: boolean
}

export interface AvailabilityResponse {
  destinationId: string
  from: string
  to: string
  guests: number
  nights: number
  unitPrice: number
  subtotal: number
  taxAmount: number
  totalAmount: number
  currency: string
  taxRate: number
  available: boolean
  days: AvailabilityDay[]
}

export interface Paginated<T> {
  data: T[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export interface AdminStats {
  revenue: number
  bookingsTotal: number
  bookingsByStatus: Record<BookingStatus, number>
  usersTotal: number
  destinationsTotal: number
  activeDestinations: number
  upcomingBookings: number
  topDestinations: Array<{
    id: string
    title: string
    bookings: number
    revenue: number
  }>
}

export interface AdminUser {
  id: string
  email: string
  fullName: string
  role: Role
  isActive: boolean
  createdAt: string
  bookingsCount: number
}
