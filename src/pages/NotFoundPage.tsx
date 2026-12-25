import { Link } from 'react-router-dom'
import { Compass, Home, Search } from 'lucide-react'
import { ButtonLink } from '../components/ui/Button.tsx'

export function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[62vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex size-16 items-center justify-center rounded-3xl bg-forest-50 text-forest-600">
        <Compass className="size-8" aria-hidden />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-clay-600">Error 404</p>
      <h1 className="mt-3 max-w-lg text-4xl font-semibold text-forest-900">
        Te has desviado del mapa
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        La página que buscas no existe o ha cambiado de lugar. Vuelve al inicio y sigue explorando
        nuevos horizontes.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">
          <Home className="size-4" /> Volver al inicio
        </ButtonLink>
        <ButtonLink to="/destinos" variant="outline">
          <Search className="size-4" /> Explorar destinos
        </ButtonLink>
      </div>
      <Link to="/nosotros" className="mt-6 text-sm text-muted underline-offset-4 hover:underline">
        ¿Quieres conocernos mejor?
      </Link>
    </div>
  )
}
