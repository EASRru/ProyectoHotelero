import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { CalendarX2, Search } from 'lucide-react'
import {
  BOOKING_STATUSES,
  BOOKING_STATUS_LABELS,
  type BookingStatus,
} from '@turismo/shared'
import { adminApi } from '../../lib/endpoints.ts'
import { errorMessage } from '../../lib/api.ts'
import { formatCurrency, formatShortDate } from '../../lib/format.ts'
import { Button } from '../../components/ui/Button.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Spinner } from '../../components/ui/Spinner.tsx'
import { Pagination } from '../../components/ui/Pagination.tsx'
import { cn } from '../../lib/cn.ts'

const statusStyles: Record<BookingStatus, string> = {
  PENDING: 'border-amber-200 bg-amber-50 text-amber-800',
  CONFIRMED: 'border-forest-200 bg-forest-50 text-forest-700',
  CANCELLED: 'border-red-200 bg-red-50 text-red-700',
  COMPLETED: 'border-sky-200 bg-sky-50 text-sky-700',
}

export function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const status = searchParams.get('status') ?? ''
  const q = searchParams.get('q') ?? ''
  const [search, setSearch] = useState(q)

  const bookings = useQuery({
    queryKey: ['admin', 'bookings', page, status, q],
    queryFn: () =>
      adminApi.bookings({
        page,
        status: status || undefined,
        q: q || undefined,
        limit: 10,
      }),
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, nextStatus }: { id: string; nextStatus: BookingStatus }) =>
      adminApi.updateBookingStatus(id, nextStatus),
    onSuccess: async (booking) => {
      toast.success(`Reserva ${booking.reference} → ${BOOKING_STATUS_LABELS[booking.status]}`)
      await queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const setParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams)
      if (value) params.set(key, value)
      else params.delete(key)
      if (key !== 'page') params.delete('page')
      setSearchParams(params, { replace: true })
    },
    [searchParams, setSearchParams],
  )

  return (
    <div>
      <div>
        <h2 className="text-2xl font-semibold text-forest-900">Reservas</h2>
        <p className="mt-1 text-sm text-muted">
          Revisa todas las reservas y actualiza su estado. Los cambios afectan a la disponibilidad.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setParam('q', event.target.value)
            }}
            placeholder="Buscar por referencia, email o destino…"
            className="input-base pl-11"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setParam('status', '')}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
              !status
                ? 'border-forest-700 bg-forest-700 text-white'
                : 'border-sand-200 bg-white text-forest-700',
            )}
          >
            Todas
          </button>
          {BOOKING_STATUSES.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setParam('status', value)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
                status === value
                  ? 'border-forest-700 bg-forest-700 text-white'
                  : 'border-sand-200 bg-white text-forest-700',
              )}
            >
              {BOOKING_STATUS_LABELS[value]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-sand-200 bg-white">
        {bookings.isPending ? (
          <Spinner />
        ) : bookings.isError ? (
          <div className="p-6">
            <EmptyState
              icon={CalendarX2}
              title="No se pudieron cargar las reservas"
              description={errorMessage(bookings.error)}
              action={<Button onClick={() => bookings.refetch()}>Reintentar</Button>}
            />
          </div>
        ) : bookings.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[62rem] text-left text-sm">
              <thead className="border-b border-sand-200 bg-sand-50 text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Referencia</th>
                  <th className="px-5 py-3 font-semibold">Destino</th>
                  <th className="px-5 py-3 font-semibold">Viajero</th>
                  <th className="px-5 py-3 font-semibold">Fechas</th>
                  <th className="px-5 py-3 font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {bookings.data.data.map((booking) => (
                  <tr key={booking.id}>
                    <td className="px-5 py-3">
                      <p className="font-semibold text-forest-900">{booking.reference}</p>
                      <p className="text-xs text-muted">
                        {booking.guests} {booking.guests === 1 ? 'viajero' : 'viajeros'} ·{' '}
                        {booking.nights} {booking.nights === 1 ? 'noche' : 'noches'}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={booking.destination.coverImageUrl}
                          alt=""
                          className="size-10 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="max-w-52 truncate font-medium text-forest-900">
                            {booking.destination.title}
                          </p>
                          <p className="text-xs text-muted">
                            {booking.destination.city}, {booking.destination.country}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-forest-800">{booking.user?.fullName ?? '—'}</p>
                      <p className="text-xs text-muted">{booking.user?.email ?? ''}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted">
                      {formatShortDate(booking.startDate)} → {formatShortDate(booking.endDate)}
                    </td>
                    <td className="px-5 py-3 font-semibold text-forest-900">
                      {formatCurrency(booking.totalAmount, booking.currency)}
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={booking.status}
                        disabled={
                          updateStatus.isPending && updateStatus.variables?.id === booking.id
                        }
                        onChange={(event) =>
                          updateStatus.mutate({
                            id: booking.id,
                            nextStatus: event.target.value as BookingStatus,
                          })
                        }
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-semibold',
                          statusStyles[booking.status],
                        )}
                        aria-label={`Estado de ${booking.reference}`}
                      >
                        {BOOKING_STATUSES.map((value) => (
                          <option key={value} value={value}>
                            {BOOKING_STATUS_LABELS[value]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={CalendarX2}
              title="No hay reservas con esos filtros"
              description="Prueba con otro estado o limpia la búsqueda."
            />
          </div>
        )}
      </div>

      {bookings.data ? (
        <Pagination
          page={bookings.data.meta.page}
          totalPages={bookings.data.meta.totalPages}
          onChange={(nextPage) => setParam('page', nextPage <= 1 ? '' : String(nextPage))}
        />
      ) : null}
    </div>
  )
}
