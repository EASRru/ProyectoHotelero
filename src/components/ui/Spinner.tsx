import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn.ts'

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center py-16', className)}>
      <Loader2 className="size-7 animate-spin text-forest-500" aria-label="Cargando" />
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-sand-200 bg-white">
      <div className="h-56 animate-pulse bg-sand-100" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-24 animate-pulse rounded-full bg-sand-100" />
        <div className="h-5 w-3/4 animate-pulse rounded-full bg-sand-100" />
        <div className="h-3 w-1/2 animate-pulse rounded-full bg-sand-100" />
      </div>
    </div>
  )
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  )
}
