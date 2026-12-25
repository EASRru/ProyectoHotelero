import { useEffect, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { Category } from '@turismo/shared'
import { cn } from '../../lib/cn.ts'

export interface FilterState {
  q: string
  category: string
  minPrice: string
  maxPrice: string
  guests: string
  sort: string
}

interface DestinationFiltersProps {
  categories: Category[]
  value: FilterState
  onChange: (next: FilterState) => void
  total?: number
}

const sortOptions = [
  { value: 'recommended', label: 'Recomendados' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
  { value: 'rating', label: 'Mejor valorados' },
  { value: 'newest', label: 'Novedades' },
]

const priceOptions = [
  { label: 'Cualquier precio', min: '', max: '' },
  { label: 'Hasta 400 Bs', min: '', max: '400' },
  { label: '400 – 700 Bs', min: '400', max: '700' },
  { label: '700 – 1.000 Bs', min: '700', max: '1000' },
  { label: 'Más de 1.000 Bs', min: '1000', max: '' },
]

export function DestinationFilters({ categories, value, onChange, total }: DestinationFiltersProps) {
  const [search, setSearch] = useState(value.q)
  const [syncedQuery, setSyncedQuery] = useState(value.q)

  // Ajuste en render (patrón recomendado por React) para reflejar cambios
  // externos de la URL, por ejemplo al limpiar filtros desde el catálogo.
  if (value.q !== syncedQuery) {
    setSyncedQuery(value.q)
    setSearch(value.q)
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (search !== value.q) onChange({ ...value, q: search })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [search, value, onChange])

  const activePrice =
    priceOptions.find((option) => option.min === value.minPrice && option.max === value.maxPrice) ??
    priceOptions[0]

  const hasFilters =
    Boolean(value.q) ||
    Boolean(value.category) ||
    Boolean(value.minPrice) ||
    Boolean(value.maxPrice) ||
    Boolean(value.guests) ||
    value.sort !== 'recommended'

  return (
    <div className="surface rounded-3xl p-5 shadow-[0_18px_50px_-42px_rgba(20,43,36,0.5)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Busca por destino, ciudad o atractivo…"
            className="input-base pl-11"
            aria-label="Buscar destinos"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2">
            <span className="sr-only">Precio</span>
            <select
              value={`${activePrice.min}-${activePrice.max}`}
              onChange={(event) => {
                const selected = priceOptions.find(
                  (option) => `${option.min}-${option.max}` === event.target.value,
                )
                onChange({
                  ...value,
                  minPrice: selected?.min ?? '',
                  maxPrice: selected?.max ?? '',
                })
              }}
              className="input-base min-w-40 py-2.5"
            >
              {priceOptions.map((option) => (
                <option key={`${option.min}-${option.max}`} value={`${option.min}-${option.max}`}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2">
            <span className="sr-only">Viajeros</span>
            <select
              value={value.guests}
              onChange={(event) => onChange({ ...value, guests: event.target.value })}
              className="input-base min-w-32 py-2.5"
            >
              <option value="">Viajeros</option>
              {[1, 2, 3, 4, 5, 6, 8, 10].map((guests) => (
                <option key={guests} value={guests}>
                  {guests} {guests === 1 ? 'persona' : 'personas'}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2">
            <SlidersHorizontal className="size-4 text-muted" aria-hidden />
            <span className="sr-only">Ordenar</span>
            <select
              value={value.sort}
              onChange={(event) => onChange({ ...value, sort: event.target.value })}
              className="input-base min-w-44 py-2.5"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sand-100 pt-4">
        <button
          type="button"
          onClick={() => onChange({ ...value, category: '' })}
          className={cn(
            'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
            !value.category
              ? 'border-forest-700 bg-forest-700 text-white'
              : 'border-sand-200 bg-white text-forest-700 hover:border-forest-300',
          )}
        >
          Todas
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() =>
              onChange({
                ...value,
                category: value.category === category.slug ? '' : category.slug,
              })
            }
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
              value.category === category.slug
                ? 'border-forest-700 bg-forest-700 text-white'
                : 'border-sand-200 bg-white text-forest-700 hover:border-forest-300',
            )}
          >
            {category.name}
          </button>
        ))}

        <div className="ml-auto flex items-center gap-3">
          {typeof total === 'number' ? (
            <span className="text-xs font-medium text-muted">
              {total} {total === 1 ? 'destino' : 'destinos'}
            </span>
          ) : null}
          {hasFilters ? (
            <button
              type="button"
              onClick={() =>
                onChange({ q: '', category: '', minPrice: '', maxPrice: '', guests: '', sort: 'recommended' })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-clay-600 hover:text-clay-500"
            >
              <X className="size-3.5" /> Limpiar filtros
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
