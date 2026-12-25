import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  Crown,
  HeartHandshake,
  MapPin,
  Search,
  Sparkles,
  Star,
} from 'lucide-react'
import { travelApi } from '../lib/endpoints.ts'
import { DestinationCard } from '../components/destinations/DestinationCard.tsx'
import { GridSkeleton } from '../components/ui/Spinner.tsx'
import { Button, ButtonLink } from '../components/ui/Button.tsx'

const categoryArtwork: Record<string, string> = {
  lago: 'from-forest-800/90 to-forest-600/70',
  montana: 'from-forest-900/90 to-forest-500/70',
  ciudad: 'from-forest-800/90 to-clay-600/70',
  cultura: 'from-clay-600/90 to-gold-500/70',
  aventura: 'from-forest-900/90 to-forest-400/70',
  naturaleza: 'from-forest-700/90 to-forest-400/70',
  gastronomia: 'from-clay-600/90 to-clay-400/70',
  bienestar: 'from-forest-800/90 to-gold-500/70',
}

const values = [
  {
    icon: Crown,
    title: 'Estancia con carácter',
    text: 'La calidez de un hotel boutique en La Paz como punto de partida de cada paquete.',
  },
  {
    icon: HeartHandshake,
    title: 'Paquetes a tu medida',
    text: 'Titicaca, Cordillera Real, Yungas y Amazonía con guías locales y grupos reducidos.',
  },
  {
    icon: BadgeCheck,
    title: 'Reserva sin sorpresas',
    text: 'Precios finales en bolivianos con impuestos incluidos y disponibilidad confirmada al instante.',
  },
]

export function HomePage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: travelApi.categories,
  })

  const featured = useQuery({
    queryKey: ['destinations', 'featured'],
    queryFn: () => travelApi.destinations({ sort: 'rating', limit: 6 }),
  })

  function search(event: React.FormEvent) {
    event.preventDefault()
    navigate(query.trim() ? `/destinos?q=${encodeURIComponent(query.trim())}` : '/destinos')
  }

  return (
    <>
      {/* Hero principal: Lion Palace + buscador de paquetes */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src="https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/La_Paz_-_aerial_view.jpg/1920px-La_Paz_-_aerial_view.jpg"
            alt="Vista aérea de La Paz y la Cordillera Real"
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/85 via-forest-900/65 to-forest-950/90" />
          <div className="grain absolute inset-0 opacity-30" />
        </div>

        <div className="container-page pb-28 pt-20 sm:pt-28 lg:pb-36 lg:pt-32">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl text-sand-50"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-forest-950/50 px-4 py-1.5 text-xs font-medium tracking-wide text-gold-300 backdrop-blur">
              <Crown className="size-3.5" aria-hidden />
              LION PALACE · LA PAZ, BOLIVIA
            </span>
            <h1 className="mt-6 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              Tu refugio en La Paz.
              <br />
              <span className="italic text-gold-300">Tus paquetes, listos para vivir.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-sand-100/85 sm:text-lg">
              Desde Lion Palace tendrás las mejores experiencias del departamento de La Paz en un
              solo lugar: Titicaca, Tiwanaku, la Cordillera Real, los Yungas y la Amazonía. Elige tu
              paquete y reserva en minutos.
            </p>
          </motion.div>

          <motion.form
            onSubmit={search}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-10 flex max-w-3xl flex-col gap-2 rounded-3xl border border-gold-400/40 bg-white/95 p-2 shadow-[0_30px_80px_-40px_rgba(10,17,32,0.95)] backdrop-blur sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <MapPin
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-clay-600"
                aria-hidden
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="¿Qué paquete buscas? Prueba «Titicaca» o «montaña»"
                aria-label="Buscar paquete turístico"
                className="w-full rounded-2xl border-0 bg-transparent px-11 py-3.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none"
              />
            </div>
            <Button type="submit" size="lg" className="shrink-0">
              <Search className="size-4" aria-hidden /> Buscar paquetes
            </Button>
          </motion.form>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2 text-xs text-sand-100/80">
            <span className="inline-flex items-center gap-1.5">
              <Star className="size-3.5 fill-gold-300 text-gold-300" aria-hidden /> 4,9 de media en
              más de 3.000 viajes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck2 className="size-3.5 text-gold-300" aria-hidden /> Reserva inmediata
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldIcon /> Cancelación flexible en la mayoría de paquetes
            </span>
          </div>
        </div>
      </section>

      {/* Categorías / experiencias */}
      <section className="container-page -mt-12 relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
              Explora por experiencia
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-forest-900 sm:text-4xl">
              ¿Cómo quieres vivir La Paz?
            </h2>
          </div>
          <Link
            to="/destinos"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 transition hover:text-clay-600"
          >
            Ver todos los paquetes <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.data?.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.03 }}
            >
              <Link
                to={`/destinos?category=${category.slug}`}
                className={`group relative flex h-32 flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br p-4 text-sand-50 shadow-[0_18px_40px_-30px_rgba(10,17,32,0.8)] transition hover:-translate-y-0.5 ${
                  categoryArtwork[category.slug] ?? 'from-forest-900 to-forest-600'
                }`}
              >
                <div className="grain absolute inset-0 opacity-60" />
                <Crown
                  className="absolute right-3 top-3 size-5 text-gold-300/60 transition group-hover:rotate-6 group-hover:text-gold-300"
                  aria-hidden
                />
                <span className="relative font-display text-xl font-semibold">{category.name}</span>
                <span className="relative mt-0.5 text-[11px] text-gold-300/80">Descubrir →</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Paquetes destacados (compra / reserva directa) */}
      <section className="container-page mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
              Paquetes Lion Palace
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-forest-900 sm:text-4xl">
              Paquetes turísticos destacados
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Los favoritos de nuestros huéspedes. Abre cualquier paquete, elige fechas y confirma tu
              reserva al instante.
            </p>
          </div>
          <ButtonLink to="/destinos" variant="outline">
            Ver catálogo completo <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </div>

        <div className="mt-8">
          {featured.isPending ? (
            <GridSkeleton count={6} />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.data?.data.map((destination, index) => (
                <DestinationCard key={destination.id} destination={destination} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* La experiencia Lion Palace */}
      <section className="container-page mt-24">
        <div className="overflow-hidden rounded-[2rem] border border-gold-400/30 bg-white">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-72">
              <img
                src="https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Coroico_nubes_y_monta%C3%B1as.jpg/1920px-Coroico_nubes_y_monta%C3%B1as.jpg"
                alt="Montañas y nubes en Coroico, Yungas de La Paz"
                className="absolute inset-0 size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/60 to-transparent" />
              <div className="absolute bottom-5 left-5 rounded-2xl border border-gold-400/40 bg-forest-950/85 px-4 py-3 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.16em] text-gold-300">La Paz · Bolivia</p>
                <p className="font-display text-lg font-semibold text-sand-50">
                  Hospitalidad Lion Palace
                </p>
              </div>
            </div>
            <div className="p-8 sm:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
                La forma Lion Palace
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-forest-900">
                Menos checklists. Más momentos.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Creemos que un buen viaje no se mide en monumentos vistos, sino en conversaciones,
                silencios y desayunos largos. Por eso reunimos hospitalidad de hotel boutique con
                paquetes diseñados por personas del departamento de La Paz y grupos pequeños.
              </p>
              <div className="mt-8 space-y-5">
                {values.map((value) => (
                  <div key={value.title} className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-clay-600">
                      <value.icon className="size-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-forest-900">{value.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{value.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cierre / CTA a paquetes */}
      <section className="container-page mt-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-gold-400/30 bg-forest-900 px-6 py-14 text-center text-sand-50 sm:px-12">
          <div className="grain absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-gold-400/15 text-gold-300">
              <Sparkles className="size-6" aria-hidden />
            </span>
            <h2 className="mt-5 text-3xl font-semibold sm:text-4xl">
              Elige tu paquete y empieza a viajar
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sand-200/75">
              Explora las experiencias disponibles, revisa fechas y confirma tu reserva. Lion Palace
              se encarga del resto.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/destinos" variant="secondary" size="lg">
                Ver paquetes disponibles <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink
                to="/registro"
                size="lg"
                className="border border-gold-400/40 bg-transparent text-sand-50 hover:bg-white/10"
              >
                Crear mi cuenta
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-3.5 text-gold-300"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}
