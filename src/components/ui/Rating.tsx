import { Star } from 'lucide-react'
import { cn } from '../../lib/cn.ts'

interface RatingProps {
  value: number
  count?: number
  size?: 'sm' | 'md'
  showValue?: boolean
  className?: string
}

export function Rating({ value, count, size = 'sm', showValue = true, className }: RatingProps) {
  const starSize = size === 'sm' ? 'size-3.5' : 'size-4'
  const rounded = Math.round(value)

  return (
    <div className={cn('flex items-center gap-1.5', className)} aria-label={`${value} de 5`}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              starSize,
              index < rounded ? 'fill-gold-400 text-gold-400' : 'text-sand-300',
            )}
            aria-hidden
          />
        ))}
      </div>
      {showValue ? (
        <span className="text-xs font-medium text-muted">
          {value.toFixed(1)}
          {count !== undefined ? ` (${count})` : ''}
        </span>
      ) : null}
    </div>
  )
}

interface InteractiveRatingProps {
  value: number
  onChange: (value: number) => void
}

export function InteractiveRating({ value, onChange }: InteractiveRatingProps) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, index) => {
        const rating = index + 1
        return (
          <button
            key={rating}
            type="button"
            onClick={() => onChange(rating)}
            className="rounded p-0.5 transition hover:scale-110"
            aria-label={`${rating} estrellas`}
            aria-pressed={value === rating}
          >
            <Star
              className={cn(
                'size-7 transition',
                rating <= value ? 'fill-gold-400 text-gold-400' : 'text-sand-300',
              )}
            />
          </button>
        )
      })}
    </div>
  )
}
