import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  CalendarDays,
  Check,
  ChevronDown,
  Loader2,
  ShieldCheck,
  TriangleAlert,
  Users,
} from 'lucide-react'
import type { Destination } from '@turismo/shared'
import { PRICE_UNIT_LABELS } from '@turismo/shared'
import { useAuth } from '../../providers/AuthProvider.tsx'
import { travelApi } from '../../lib/endpoints.ts'
import { errorMessage } from '../../lib/api.ts'
import { addDays, formatCurrency, formatShortDate, nightsBetween, today } from '../../lib/format.ts'
import { Button } from '../ui/Button.tsx'

interface BookingWidgetProps {
  destination: Destination
}

export function BookingWidget({ destination }: BookingWidgetProps) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const idempotencyKey = useRef(crypto.randomUUID())
  const [showBreakdown, setShowBreakdown] = useState(false)

  const [startDate, setStartDate] = useState(() => addDays(today(), 1))
  const [endDate, setEndDate] = useState(() =>
    addDays(today(), 1 + Math.max(1, destination.durationDays)),
  )
  const [guests, setGuests] = useState(2)

  const nights = nightsBetween(startDate, endDate)
  const datesValid = nights > 0 && startDate >= today() && nights <= 60

  const availability = useQuery({
    queryKey: ['availability', destination.id, startDate, endDate, guests],
    queryFn: () => travelApi.availability(destination.slug, { from: startDate, to: endDate, guests }),
    enabled: datesValid,
    retry: false,
  })

  const booking = useMutation({
    mutationFn: () =>
      travelApi.createBooking(
        {
          destinationId: destination.id,
          startDate,
          endDate,
          guests,
        },
        idempotencyKey.current,
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['availability'] })
      await queryClient.invalidateQueries({ queryKey: ['my-bookings'] })
      toast.success('¡Reserva creada! Te esperamos.', {
        description: `${destination.title} · ${formatShortDate(startDate)} – ${formatShortDate(endDate)}`,
      })
      navigate('/mis-reservas')
    },
    onError: (error) => {
      idempotencyKey.current = crypto.randomUUID()
      toast.error(errorMessage(error))
      void queryClient.invalidateQueries({ queryKey: ['availability'] })
    },
  })

  const data = availability.data
  const canBook = Boolean(data?.available) && datesValid && !booking.isPending
  const priceLabel = useMemo(
    () => `${formatCurrency(destination.priceAmount, destination.currency)} ${PRICE_UNIT_LABELS[destination.priceUnit]}`,
    [destination],
  )

  function handleStartChange(value: string) {
    setStartDate(value)
    if (value && endDate <= value) {
      setEndDate(addDays(value, Math.max(1, destination.durationDays)))
    }
  }

  function handleSubmit() {
    if (!user) {
      navigate('/login', { state: { from: `/destinos/${destination.slug}` } })
      return
    }
    booking.mutate()
  }

  return (
    <div className="surface overflow-hidden rounded-3xl shadow-[var(--shadow-card)]">
      <div className="bg-forest-900 px-6 py-5 text-sand-50">
        <p className="text-[11px] uppercase tracking-[0.18em] text-sand-200/70">Desde</p>
        <p className="mt-1 text-2xl font-semibold">
          {formatCurrency(destination.priceAmount, destination.currency)}
          <span className="ml-1.5 text-xs font-normal text-sand-200/70">
            {PRICE_UNIT_LABELS[destination.priceUnit]}
          </span>
        </p>
        <p className="mt-1 text-xs text-sand-200/60">{priceLabel}</p>
      </div>

      <div className="space-y-4 p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="label">Entrada</span>
            <div className="relative">
              <CalendarDays
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="date"
                value={startDate}
                min={today()}
                onChange={(event) => handleStartChange(event.target.value)}
                className="input-base pl-10"
              />
            </div>
          </label>
          <label className="block">
            <span className="label">Salida</span>
            <div className="relative">
              <CalendarDays
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                type="date"
                value={endDate}
                min={addDays(startDate, 1)}
                onChange={(event) => setEndDate(event.target.value)}
                className="input-base pl-10"
              />
            </div>
          </label>
        </div>

        <label className="block">
          <span className="label">Viajeros</span>
          <div className="relative">
            <Users
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
            <select
              value={guests}
              onChange={(event) => setGuests(Number(event.target.value))}
              className="input-base appearance-none pl-10 pr-10"
            >
              {Array.from({ length: destination.maxGroupSize }).map((_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1} {index === 0 ? 'persona' : 'personas'}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              aria-hidden
            />
          </div>
        </label>

        {!datesValid ? (
          <p className="flex items-start gap-2 rounded-2xl bg-amber-50 px-3.5 py-3 text-xs text-amber-800">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            Elige un rango válido. La salida debe ser posterior a la entrada y no superar 60 noches.
          </p>
        ) : null}

        <div className="rounded-2xl bg-sand-50 p-4">
          {availability.isPending && datesValid ? (
            <div className="flex items-center gap-2 py-2 text-sm text-muted">
              <Loader2 className="size-4 animate-spin" aria-hidden /> Comprobando disponibilidad…
            </div>
          ) : availability.isError ? (
            <p className="py-1 text-sm text-red-700">{errorMessage(availability.error)}</p>
          ) : data ? (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">
                  {data.nights} {data.nights === 1 ? 'noche' : 'noches'} · {data.guests}{' '}
                  {data.guests === 1 ? 'viajero' : 'viajeros'}
                </span>
                {data.available ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest-100 px-2.5 py-1 text-[11px] font-semibold text-forest-700">
                    <Check className="size-3" aria-hidden /> Disponible
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-semibold text-red-700">
                    <TriangleAlert className="size-3" aria-hidden /> Sin plazas
                  </span>
                )}
              </div>

              <div className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-muted">
                  <span>
                    {formatCurrency(data.unitPrice, data.currency)} × {data.guests}{' '}
                    {destination.priceUnit === 'PER_NIGHT' ? `× ${data.nights} noches` : ''}
                  </span>
                  <span>{formatCurrency(data.subtotal, data.currency)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>IVA ({Math.round(data.taxRate * 100)} %)</span>
                  <span>{formatCurrency(data.taxAmount, data.currency)}</span>
                </div>
                <div className="flex justify-between border-t border-sand-200 pt-2 text-base font-semibold text-forest-900">
                  <span>Total</span>
                  <span>{formatCurrency(data.totalAmount, data.currency)}</span>
                </div>
              </div>

              {!data.available ? (
                <p className="mt-3 text-xs leading-relaxed text-red-700">
                  Alguno de los días seleccionados ya no tiene plazas suficientes. Prueba otras
                  fechas o reduce el número de viajeros.
                </p>
              ) : null}
            </>
          ) : null}
        </div>

        <Button
          type="button"
          size="lg"
          className="w-full"
          onClick={handleSubmit}
          disabled={!canBook}
          loading={booking.isPending}
        >
          {user ? 'Reservar ahora' : 'Inicia sesión para reservar'}
        </Button>

        <button
          type="button"
          onClick={() => setShowBreakdown((open) => !open)}
          className="flex w-full items-center justify-between text-xs font-semibold text-forest-700"
          aria-expanded={showBreakdown}
        >
          ¿Qué incluye la reserva?
          <ChevronDown className={showBreakdown ? 'size-4 rotate-180 transition' : 'size-4 transition'} />
        </button>
        {showBreakdown ? (
          <ul className="space-y-2 text-xs leading-relaxed text-muted">
            <li className="flex gap-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-forest-500" aria-hidden />
              Alojamiento y experiencia según descripción del destino.
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-forest-500" aria-hidden />
              Impuestos incluidos en el total mostrado. Sin cargos ocultos.
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-forest-500" aria-hidden />
              Cancelación gratuita antes de la llegada, desde tu panel de reservas.
            </li>
          </ul>
        ) : null}

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
          <ShieldCheck className="size-3.5 text-forest-500" aria-hidden />
          Pago seguro. No se realizará ningún cargo en esta demo.
        </p>
      </div>
    </div>
  )
}
