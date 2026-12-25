import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  CalendarDays,
  CalendarX2,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageSquareQuote,
  Users,
} from 'lucide-react'
import type { Booking, BookingStatus } from '@turismo/shared'
import { BOOKING_STATUS_LABELS } from '@turismo/shared'
import { travelApi } from '../lib/endpoints.ts'
import { errorMessage } from '../lib/api.ts'
import { formatCurrency, formatDate, today } from '../lib/format.ts'
import { useAuth } from '../providers/AuthProvider.tsx'
import { Button, ButtonLink } from '../components/ui/Button.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { Spinner } from '../components/ui/Spinner.tsx'
import { cn } from '../lib/cn.ts'

const statusStyles: Record<BookingStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  CONFIRMED: 'bg-forest-50 text-forest-700 border-forest-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
  COMPLETED: 'bg-sky-50 text-sky-700 border-sky-200',
}

type Tab = 'upcoming' | 'past'

export function MyBookingsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<Tab>('upcoming')

  const bookings = useQuery({
    queryKey: ['my-bookings'],
    queryFn: travelApi.myBookings,
  })

  const cancel = useMutation({
    mutationFn: (id: string) => travelApi.cancelBooking(id),
    onSuccess: async () => {
      toast.success('Reserva cancelada')
      await queryClient.invalidateQueries({ queryKey: ['my-bookings'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const { upcoming, past } = useMemo(() => {
    const list = bookings.data ?? []
    return {
      upcoming: list.filter(
        (booking) =>
          booking.endDate >= today() &&
          booking.status !== 'CANCELLED' &&
          booking.status !== 'COMPLETED',
      ),
      past: list.filter(
        (booking) =>
          booking.endDate < today() ||
          booking.status === 'CANCELLED' ||
          booking.status === 'COMPLETED',
      ),
    }
  }, [bookings.data])

  const visible = tab === 'upcoming' ? upcoming : past

  return (
    <div className="container-page py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay-600">
            Tu espacio viajero
          </p>
          <h1 className="mt-2 text-4xl font-semibold text-forest-900">Mis reservas</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Hola {user?.fullName.split(' ')[0]}, aquí tienes tus viajes reservados. Puedes cancelar
            sin coste antes de la llegada, directamente desde aquí.
          </p>
        </div>
        <ButtonLink to="/destinos" variant="outline">
          Buscar otro destino
        </ButtonLink>
      </div>

      <div className="mt-8 flex gap-2">
        {([
          { key: 'upcoming', label: `Próximos (${upcoming.length})` },
          { key: 'past', label: `Historial (${past.length})` },
        ] as Array<{ key: Tab; label: string }>).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-semibold transition',
              tab === item.key
                ? 'border-forest-700 bg-forest-700 text-white'
                : 'border-sand-200 bg-white text-forest-700 hover:border-forest-300',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {bookings.isPending ? (
          <Spinner />
        ) : bookings.isError ? (
          <EmptyState
            icon={CalendarX2}
            title="No hemos podido cargar tus reservas"
            description={errorMessage(bookings.error)}
            action={
              <Button variant="outline" onClick={() => bookings.refetch()}>
                Reintentar
              </Button>
            }
          />
        ) : visible.length ? (
          <div className="grid gap-5">
            {visible.map((booking) => (
              <BookingRow
                key={booking.id}
                booking={booking}
                cancelling={cancel.isPending && cancel.variables === booking.id}
                onCancel={() => {
                  if (
                    window.confirm(
                      `¿Cancelar la reserva ${booking.reference}? Esta acción no se puede deshacer.`,
                    )
                  ) {
                    cancel.mutate(booking.id)
                  }
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={tab === 'upcoming' ? CalendarDays : Clock3}
            title={tab === 'upcoming' ? 'Todavía no tienes viajes próximos' : 'Tu historial está vacío'}
            description={
              tab === 'upcoming'
                ? 'Cuando reserves un destino, aparecerá aquí con todos los detalles.'
                : 'Los viajes completados y las reservas canceladas se guardan en esta sección.'
            }
            action={<ButtonLink to="/destinos">Explorar destinos</ButtonLink>}
          />
        )}
      </div>
    </div>
  )
}

function BookingRow({
  booking,
  cancelling,
  onCancel,
}: {
  booking: Booking
  cancelling: boolean
  onCancel: () => void
}) {
  const canCancel =
    booking.status === 'PENDING' || (booking.status === 'CONFIRMED' && booking.startDate > today())
  const canReview = booking.status === 'COMPLETED'

  return (
    <article className="overflow-hidden rounded-3xl border border-sand-200 bg-white">
      <div className="flex flex-col sm:flex-row">
        <Link
          to={`/destinos/${booking.destination.slug}`}
          className="relative block h-48 shrink-0 overflow-hidden sm:h-auto sm:w-56"
        >
          <img
            src={booking.destination.coverImageUrl}
            alt={booking.destination.title}
            className="size-full object-cover transition duration-500 hover:scale-105"
          />
        </Link>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                    statusStyles[booking.status],
                  )}
                >
                  {BOOKING_STATUS_LABELS[booking.status]}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                  {booking.reference}
                </span>
              </div>
              <h2 className="mt-2 text-xl font-semibold text-forest-900">
                <Link to={`/destinos/${booking.destination.slug}`} className="hover:text-forest-600">
                  {booking.destination.title}
                </Link>
              </h2>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                <MapPin className="size-3.5 text-clay-500" aria-hidden />
                {booking.destination.city}, {booking.destination.country}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Total</p>
              <p className="text-xl font-semibold text-forest-900">
                {formatCurrency(booking.totalAmount, booking.currency)}
              </p>
              <p className="text-[11px] text-muted">IVA (13 %) incluido</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 border-t border-sand-100 pt-4 text-sm text-muted sm:grid-cols-3">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="size-4 text-forest-500" aria-hidden />
              {formatDate(booking.startDate)} → {formatDate(booking.endDate)}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock3 className="size-4 text-forest-500" aria-hidden />
              {booking.nights} {booking.nights === 1 ? 'noche' : 'noches'}
            </span>
            <span className="inline-flex items-center gap-2">
              <Users className="size-4 text-forest-500" aria-hidden />
              {booking.guests} {booking.guests === 1 ? 'viajero' : 'viajeros'}
            </span>
          </div>

          {(canCancel || canReview) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {canCancel ? (
                <Button variant="outline" size="sm" onClick={onCancel} loading={cancelling}>
                  Cancelar reserva
                </Button>
              ) : null}
              {canReview ? (
                <Link
                  to={`/destinos/${booking.destination.slug}#resenas`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-forest-800"
                >
                  <MessageSquareQuote className="size-3.5" aria-hidden /> Dejar una reseña
                </Link>
              ) : null}
              {booking.status === 'COMPLETED' ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-600">
                  <CheckCircle2 className="size-4" aria-hidden /> Viaje completado
                </span>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
