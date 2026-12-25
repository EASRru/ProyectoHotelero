import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-sand-300 bg-white/60 px-6 py-16 text-center',
        className,
      )}
    >
      <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-forest-50 text-forest-600">
        <Icon className="size-6" aria-hidden />
      </div>
      <h3 className="text-xl font-semibold text-forest-900">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
