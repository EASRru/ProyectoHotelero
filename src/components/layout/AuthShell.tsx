import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Quote } from 'lucide-react'

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
  image: string
  quote: string
  author: string
}

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  image,
  quote,
  author,
}: AuthShellProps) {
  return (
    <div className="container-page py-10 lg:py-16">
      <div className="grid overflow-hidden rounded-[2rem] border border-sand-200 bg-white shadow-[var(--shadow-soft)] lg:grid-cols-2">
        <div className="relative hidden min-h-[34rem] lg:block">
          <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-900/30 to-forest-900/10" />
          <div className="relative flex h-full flex-col justify-between p-10 text-sand-50">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-sand-100 text-forest-900">
                <Compass className="size-5" aria-hidden />
              </span>
              <span className="font-display text-2xl font-semibold">Silva Industrias</span>
            </Link>
            <div>
              <Quote className="size-8 text-gold-300" aria-hidden />
              <p className="mt-4 max-w-sm font-display text-2xl leading-snug">{quote}</p>
              <p className="mt-4 text-sm text-sand-200/70">{author}</p>
            </div>
          </div>
        </div>

        <div className="p-7 sm:p-10 lg:p-12">
          <h1 className="text-3xl font-semibold text-forest-900">{title}</h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 text-sm text-muted">{footer}</div>
        </div>
      </div>
    </div>
  )
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1.5 text-xs font-medium text-red-600">{message}</p>
}
