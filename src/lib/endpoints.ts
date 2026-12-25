import type {
  AdminStats,
  AdminUser,
  AuthUser,
  AvailabilityResponse,
  Booking,
  Category,
  Destination,
  DestinationInput,
  DestinationUpdateInput,
  Paginated,
  Review,
} from '@turismo/shared'
import { api } from './api.ts'

export interface DestinationQuery {
  q?: string
  category?: string
  city?: string
  country?: string
  minPrice?: number
  maxPrice?: number
  guests?: number
  sort?: string
  page?: number
  limit?: number
}

export interface ReviewQuery {
  page?: number
  limit?: number
}

function queryString(params: Record<string, string | number | undefined | null>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  }
  const result = search.toString()
  return result ? `?${result}` : ''
}

export const travelApi = {
  destinations(params: DestinationQuery = {}) {
    return api.get<Paginated<Destination>>(`/destinations${queryString({ ...params })}`)
  },
  destination(slug: string) {
    return api.getData<Destination>(`/destinations/${encodeURIComponent(slug)}`)
  },
  categories() {
    return api.getData<Category[]>('/categories')
  },
  availability(
    slug: string,
    params: { from?: string; to?: string; guests?: number } = {},
  ) {
    return api.getData<AvailabilityResponse>(
      `/destinations/${encodeURIComponent(slug)}/availability${queryString({ ...params })}`,
    )
  },
  reviews(slug: string, params: ReviewQuery = {}) {
    return api.get<Paginated<Review>>(
      `/destinations/${encodeURIComponent(slug)}/reviews${queryString({ ...params })}`,
    )
  },
  createReview(slug: string, input: { rating: number; comment?: string }) {
    return api.postData<Review>(`/destinations/${encodeURIComponent(slug)}/reviews`, input)
  },
  myReviews() {
    return api.getData<Review[]>('/reviews/me')
  },
  updateReview(id: string, input: { rating?: number; comment?: string }) {
    return api.patchData<Review>(`/reviews/${id}`, input)
  },
  deleteReview(id: string) {
    return api.delete(`/reviews/${id}`)
  },
  myBookings() {
    return api.getData<Booking[]>('/bookings/me')
  },
  booking(id: string) {
    return api.getData<Booking>(`/bookings/${id}`)
  },
  createBooking(
    input: {
      destinationId: string
      startDate: string
      endDate: string
      guests: number
      notes?: string
    },
    idempotencyKey: string,
  ) {
    return api.postData<Booking>('/bookings', input, {
      headers: { 'Idempotency-Key': idempotencyKey },
    })
  },
  cancelBooking(id: string) {
    return api.postData<Booking>(`/bookings/${id}/cancel`)
  },
  me() {
    return api.getData<AuthUser>('/auth/me')
  },
}

export interface AdminBookingsQuery {
  status?: string
  q?: string
  page?: number
  limit?: number
}

export const adminApi = {
  stats() {
    return api.getData<AdminStats>('/admin/stats')
  },
  destinations(params: DestinationQuery = {}) {
    return api.get<Paginated<Destination>>(`/admin/destinations${queryString({ ...params })}`)
  },
  destination(id: string) {
    return api.getData<Destination>(`/admin/destinations/${id}`)
  },
  createDestination(input: DestinationInput) {
    return api.postData<Destination>('/admin/destinations', input)
  },
  updateDestination(id: string, input: DestinationUpdateInput) {
    return api.patchData<Destination>(`/admin/destinations/${id}`, input)
  },
  deleteDestination(id: string) {
    return api.delete(`/admin/destinations/${id}`)
  },
  bookings(params: AdminBookingsQuery = {}) {
    return api.get<Paginated<Booking>>(`/admin/bookings${queryString({ ...params })}`)
  },
  updateBookingStatus(id: string, status: string) {
    return api.patchData<Booking>(`/admin/bookings/${id}`, { status })
  },
  users() {
    return api.getData<AdminUser[]>('/admin/users')
  },
  updateUserRole(id: string, role: 'USER' | 'ADMIN') {
    return api.patchData<AdminUser>(`/admin/users/${id}/role`, { role })
  },
  updateUserStatus(id: string, isActive: boolean) {
    return api.patchData<AdminUser>(`/admin/users/${id}/status`, { isActive })
  },
  upload(file: File) {
    return api.upload<{ url: string }>('/admin/uploads', file)
  },
}
