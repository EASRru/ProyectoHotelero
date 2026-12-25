import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../lib/cn.ts'

interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index).filter(
    (candidate) =>
      candidate === 0 ||
      candidate === totalPages - 1 ||
      Math.abs(candidate - (page - 1)) <= 1,
  )

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Paginación">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="flex size-10 items-center justify-center rounded-full border border-sand-200 bg-white text-forest-700 transition hover:border-forest-300 disabled:opacity-40"
        aria-label="Página anterior"
      >
        <ChevronLeft className="size-4" />
      </button>

      {pages.map((index, position) => {
        const previous = pages[position - 1]
        const gap = previous !== undefined && index - previous > 1
        return (
          <span key={index} className="flex items-center gap-2">
            {gap ? <span className="px-1 text-muted">…</span> : null}
            <button
              type="button"
              onClick={() => onChange(index + 1)}
              aria-current={index + 1 === page ? 'page' : undefined}
              className={cn(
                'flex size-10 items-center justify-center rounded-full border text-sm font-semibold transition',
                index + 1 === page
                  ? 'border-forest-700 bg-forest-700 text-white'
                  : 'border-sand-200 bg-white text-forest-700 hover:border-forest-300',
              )}
            >
              {index + 1}
            </button>
          </span>
        )
      })}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="flex size-10 items-center justify-center rounded-full border border-sand-200 bg-white text-forest-700 transition hover:border-forest-300 disabled:opacity-40"
        aria-label="Página siguiente"
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}
