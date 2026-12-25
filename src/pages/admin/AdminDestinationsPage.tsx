import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Eye, EyeOff, MapPinned, Pencil, Plus, Search } from 'lucide-react'
import type { Destination } from '@turismo/shared'
import { adminApi } from '../../lib/endpoints.ts'
import { errorMessage } from '../../lib/api.ts'
import { formatCurrency } from '../../lib/format.ts'
import { Button, ButtonLink } from '../../components/ui/Button.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { Spinner } from '../../components/ui/Spinner.tsx'
import { Pagination } from '../../components/ui/Pagination.tsx'

export function AdminDestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryClient = useQueryClient()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const q = searchParams.get('q') ?? ''
  const [search, setSearch] = useState(q)

  const destinations = useQuery({
    queryKey: ['admin', 'destinations', page, q],
    queryFn: () => adminApi.destinations({ page, q: q || undefined, limit: 8 }),
  })

  const toggleActive = useMutation({
    mutationFn: (destination: Destination) =>
      adminApi.updateDestination(destination.id, { isActive: !destination.isActive }),
    onSuccess: async (_result, destination) => {
      toast.success(destination.isActive ? 'Destino desactivado' : 'Destino reactivado')
      await queryClient.invalidateQueries({ queryKey: ['admin', 'destinations'] })
      await queryClient.invalidateQueries({ queryKey: ['destinations'] })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  const applySearch = useCallback(
    (value: string) => {
      setSearch(value)
      const params = new URLSearchParams()
      if (value) params.set('q', value)
      setSearchParams(params, { replace: true })
    },
    [setSearchParams],
  )

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-forest-900">Destinos</h2>
          <p className="mt-1 text-sm text-muted">
            Crea, edita y publica las experiencias del catálogo.
          </p>
        </div>
        <ButtonLink to="/admin/destinos/nuevo">
          <Plus className="size-4" aria-hidden /> Nuevo destino
        </ButtonLink>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(event) => applySearch(event.target.value)}
            placeholder="Buscar por título o ciudad…"
            className="input-base pl-11"
          />
        </label>
        <span className="text-xs text-muted">{destinations.data?.meta.total ?? 0} destinos</span>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-sand-200 bg-white">
        {destinations.isPending ? (
          <Spinner />
        ) : destinations.isError ? (
          <div className="p-6">
            <EmptyState
              icon={MapPinned}
              title="No se pudieron cargar los destinos"
              description={errorMessage(destinations.error)}
              action={<Button onClick={() => destinations.refetch()}>Reintentar</Button>}
            />
          </div>
        ) : destinations.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead className="border-b border-sand-200 bg-sand-50 text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Destino</th>
                  <th className="px-5 py-3 font-semibold">Categoría</th>
                  <th className="px-5 py-3 font-semibold">Precio</th>
                  <th className="px-5 py-3 font-semibold">Valoración</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                  <th className="px-5 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-100">
                {destinations.data.data.map((destination) => (
                  <tr key={destination.id} className="align-middle">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={destination.coverImageUrl}
                          alt=""
                          className="size-12 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="max-w-64 truncate font-semibold text-forest-900">
                            {destination.title}
                          </p>
                          <p className="text-xs text-muted">
                            {destination.city}, {destination.country}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted">{destination.category.name}</td>
                    <td className="px-5 py-3 font-medium text-forest-800">
                      {formatCurrency(destination.priceAmount, destination.currency)}
                    </td>
                    <td className="px-5 py-3 text-muted">
                      {destination.ratingAvg.toFixed(1)} ({destination.reviewCount})
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={
                          destination.isActive
                            ? 'rounded-full bg-forest-50 px-2.5 py-1 text-[11px] font-semibold text-forest-700'
                            : 'rounded-full bg-sand-100 px-2.5 py-1 text-[11px] font-semibold text-muted'
                        }
                      >
                        {destination.isActive ? 'Publicado' : 'Oculto'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/admin/destinos/${destination.id}/editar`}
                          className="flex size-8 items-center justify-center rounded-full border border-sand-200 text-forest-700 transition hover:border-forest-300"
                          aria-label={`Editar ${destination.title}`}
                        >
                          <Pencil className="size-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleActive.mutate(destination)}
                          disabled={
                            toggleActive.isPending &&
                            toggleActive.variables?.id === destination.id
                          }
                          className="flex size-8 items-center justify-center rounded-full border border-sand-200 text-forest-700 transition hover:border-forest-300 disabled:opacity-40"
                          aria-label={
                            destination.isActive
                              ? `Desactivar ${destination.title}`
                              : `Reactivar ${destination.title}`
                          }
                        >
                          {destination.isActive ? (
                            <EyeOff className="size-3.5" />
                          ) : (
                            <Eye className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6">
            <EmptyState
              icon={MapPinned}
              title="No hay destinos que coincidan"
              description="Prueba otra búsqueda o crea una nueva experiencia."
              action={<ButtonLink to="/admin/destinos/nuevo">Crear destino</ButtonLink>}
            />
          </div>
        )}
      </div>

      {destinations.data ? (
        <Pagination
          page={destinations.data.meta.page}
          totalPages={destinations.data.meta.totalPages}
          onChange={(nextPage) => {
            const params = new URLSearchParams(searchParams)
            if (nextPage <= 1) params.delete('page')
            else params.set('page', String(nextPage))
            setSearchParams(params)
          }}
        />
      ) : null}
    </div>
  )
}
