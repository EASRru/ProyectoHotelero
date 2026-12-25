import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Compass, SearchX } from 'lucide-react'
import { travelApi } from '../lib/endpoints.ts'
import { DestinationCard } from '../components/destinations/DestinationCard.tsx'
import {
  DestinationFilters,
  type FilterState,
} from '../components/destinations/DestinationFilters.tsx'
import { GridSkeleton } from '../components/ui/Spinner.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { Pagination } from '../components/ui/Pagination.tsx'
import { Button } from '../components/ui/Button.tsx'

const emptyFilters: FilterState = {
  q: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  guests: '',
  sort: 'recommended',
}

export function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const filters = useMemo<FilterState>(
    () => ({
      q: searchParams.get('q') ?? '',
      category: searchParams.get('category') ?? '',
      minPrice: searchParams.get('minPrice') ?? '',
      maxPrice: searchParams.get('maxPrice') ?? '',
      guests: searchParams.get('guests') ?? '',
      sort: searchParams.get('sort') ?? 'recommended',
    }),
    [searchParams],
  )

  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)

  const queryParams = useMemo(
    () => ({
      q: filters.q || undefined,
      category: filters.category || undefined,
      minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
      maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
      guests: filters.guests ? Number(filters.guests) : undefined,
      sort: filters.sort,
      page,
      limit: 9,
    }),
    [filters, page],
  )

  const destinations = useQuery({
    queryKey: ['destinations', queryParams],
    queryFn: () => travelApi.destinations(queryParams),
  })

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: travelApi.categories,
  })

  const applyFilters = useCallback(
    (next: FilterState) => {
      const params = new URLSearchParams()
      if (next.q) params.set('q', next.q)
      if (next.category) params.set('category', next.category)
      if (next.minPrice) params.set('minPrice', next.minPrice)
      if (next.maxPrice) params.set('maxPrice', next.maxPrice)
      if (next.guests) params.set('guests', next.guests)
      if (next.sort && next.sort !== 'recommended') params.set('sort', next.sort)
      setSearchParams(params, { replace: true })
    },
    [setSearchParams],
  )

  const goToPage = useCallback(
    (nextPage: number) => {
      const params = new URLSearchParams(searchParams)
      if (nextPage <= 1) params.delete('page')
      else params.set('page', String(nextPage))
      setSearchParams(params)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [searchParams, setSearchParams],
  )

  return (
    <>
      <section className="border-b border-sand-200 bg-sand-100/60">
        <div className="container-page py-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay-600">
            Paquetes turísticos · Lion Palace La Paz
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-semibold text-forest-900 sm:text-5xl">
            Elige tu paquete y reserva al instante
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Filtra por categoría, presupuesto en bolivianos o número de viajeros. Cada paquete
            incluye disponibilidad en tiempo real y precio final con impuestos.
          </p>
        </div>
      </section>

      <section className="container-page -mt-6 pb-4">
        <DestinationFilters
          categories={categories.data ?? []}
          value={filters}
          onChange={applyFilters}
          total={destinations.data?.meta.total}
        />

        <div className="mt-10">
          {destinations.isPending ? (
            <GridSkeleton count={6} />
          ) : destinations.isError ? (
            <EmptyState
              icon={Compass}
              title="No hemos podido cargar los paquetes"
              description="Revisa tu conexión e inténtalo de nuevo en unos segundos."
              action={
                <Button onClick={() => destinations.refetch()} variant="outline">
                  Reintentar
                </Button>
              }
            />
          ) : destinations.data?.data.length ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {destinations.data.data.map((destination, index) => (
                  <DestinationCard key={destination.id} destination={destination} index={index} />
                ))}
              </div>
              <Pagination
                page={destinations.data.meta.page}
                totalPages={destinations.data.meta.totalPages}
                onChange={goToPage}
              />
            </>
          ) : (
            <EmptyState
              icon={SearchX}
              title="Ningún destino coincide con esos filtros"
              description="Prueba a ampliar el rango de precio, cambiar de categoría o buscar otra ciudad."
              action={
                <Button variant="outline" onClick={() => applyFilters(emptyFilters)}>
                  Limpiar todos los filtros
                </Button>
              }
            />
          )}
        </div>
      </section>
    </>
  )
}
