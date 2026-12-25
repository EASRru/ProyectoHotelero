import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  CalendarCheck,
  CircleDollarSign,
  MapPinned,
  TrendingUp,
  UsersRound,
} from 'lucide-react'
import { BOOKING_STATUS_LABELS } from '@turismo/shared'
import { adminApi } from '../../lib/endpoints.ts'
import { formatCurrency } from '../../lib/format.ts'
import { Spinner } from '../../components/ui/Spinner.tsx'
import { errorMessage } from '../../lib/api.ts'
import { EmptyState } from '../../components/ui/EmptyState.tsx'

const statusOrder = ['CONFIRMED', 'PENDING', 'COMPLETED', 'CANCELLED'] as const

export function AdminDashboardPage() {
  const stats = useQuery({ queryKey: ['admin', 'stats'], queryFn: adminApi.stats })

  if (stats.isPending) return <Spinner />
  if (stats.isError || !stats.data) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No se pudieron cargar las métricas"
        description={errorMessage(stats.error)}
      />
    )
  }

  const data = stats.data
  const maxStatus = Math.max(1, ...statusOrder.map((status) => data.bookingsByStatus[status]))

  const cards = [
    {
      label: 'Ingresos confirmados',
      value: formatCurrency(data.revenue),
      icon: CircleDollarSign,
      hint: 'Reservas confirmadas y completadas',
    },
    {
      label: 'Reservas totales',
      value: String(data.bookingsTotal),
      icon: CalendarCheck,
      hint: `${data.upcomingBookings} próximas`,
    },
    {
      label: 'Usuarios registrados',
      value: String(data.usersTotal),
      icon: UsersRound,
      hint: 'Cuentas activas e inactivas',
    },
    {
      label: 'Destinos',
      value: `${data.activeDestinations}/${data.destinationsTotal}`,
      icon: MapPinned,
      hint: 'Activos sobre el total',
    },
  ]

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-3xl border border-sand-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-forest-50 text-forest-600">
                <card.icon className="size-5" aria-hidden />
              </span>
              <ArrowUpRight className="size-4 text-sand-300" aria-hidden />
            </div>
            <p className="mt-4 text-2xl font-semibold text-forest-900">{card.value}</p>
            <p className="mt-1 text-xs font-medium text-forest-700">{card.label}</p>
            <p className="mt-0.5 text-[11px] text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="rounded-3xl border border-sand-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-forest-900">Reservas por estado</h2>
          <p className="mt-1 text-xs text-muted">Distribución actual de todas las reservas.</p>
          <div className="mt-6 space-y-4">
            {statusOrder.map((status) => {
              const value = data.bookingsByStatus[status]
              const percent = Math.round((value / maxStatus) * 100)
              return (
                <div key={status}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-forest-800">
                      {BOOKING_STATUS_LABELS[status]}
                    </span>
                    <span className="text-muted">{value}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand-100">
                    <div
                      className={
                        status === 'CANCELLED'
                          ? 'h-full rounded-full bg-red-400'
                          : status === 'COMPLETED'
                            ? 'h-full rounded-full bg-sky-400'
                            : status === 'PENDING'
                              ? 'h-full rounded-full bg-amber-400'
                              : 'h-full rounded-full bg-forest-500'
                      }
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-sand-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-forest-900">Destinos top</h2>
              <p className="mt-1 text-xs text-muted">Por ingresos confirmados.</p>
            </div>
            <Link
              to="/admin/destinos"
              className="text-xs font-semibold text-forest-700 hover:text-forest-900"
            >
              Gestionar
            </Link>
          </div>
          <div className="mt-5 divide-y divide-sand-100">
            {data.topDestinations.length ? (
              data.topDestinations.map((destination, index) => (
                <div key={destination.id} className="flex items-center gap-3 py-3">
                  <span className="flex size-7 items-center justify-center rounded-full bg-sand-100 text-xs font-bold text-forest-700">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-forest-900">{destination.title}</p>
                    <p className="text-[11px] text-muted">{destination.bookings} reservas</p>
                  </div>
                  <span className="text-sm font-semibold text-forest-800">
                    {formatCurrency(destination.revenue)}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-sm text-muted">Todavía no hay datos de reservas.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { to: '/admin/destinos', label: 'Añadir un destino', text: 'Publica una nueva experiencia.' },
          { to: '/admin/reservas', label: 'Revisar reservas', text: 'Confirma o cancela reservas.' },
          { to: '/admin/usuarios', label: 'Gestionar usuarios', text: 'Roles y accesos.' },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="group rounded-2xl border border-sand-200 bg-white p-5 transition hover:border-forest-300"
          >
            <p className="text-sm font-semibold text-forest-900">{link.label}</p>
            <p className="mt-1 text-xs text-muted">{link.text}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-forest-600">
              Ir <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
