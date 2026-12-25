import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  HeartHandshake,
  Leaf,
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
  lago: 'from-sky-500/80 to-cyan-400/70',
  montana: 'from-emerald-700/80 to-teal-500/70',
  ciudad: 'from-slate-700/80 to-slate-500/70',
  cultura: 'from-amber-700/80 to-orange-500/70',
  aventura: 'from-lime-700/80 to-emerald-500/70',
  naturaleza: 'from-green-700/80 to-lime-500/70',
  gastronomia: 'from-rose-700/80 to-red-500/70',
  bienestar: 'from-violet-700/80 to-fuchsia-500/70',
}

const values = [
  {
    icon: HeartHandshake,
    title: 'Trato humano',
    text: 'Equipo pequeño, respuestas reales y acompañamiento antes, durante y después del viaje.',
  },
  {
    icon: Leaf,
    title: 'Viajes conscientes',
    text: 'Alojamientos locales, grupos reducidos y experiencias que respetan el lugar que visitas.',
  },
  {
    icon: BadgeCheck,
    title: 'Reserva sin sorpresas',
    text: 'Precios finales con impuestos incluidos y disponibilidad confirmada al instante.',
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
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src="https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/La_Paz_-_aerial_view.jpg/1920px-La_Paz_-_aerial_view.jpg"
            alt="Vista aérea de La Paz y la Cordillera Real"
            className="size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/70 via-forest-900/45 to-sand-50" />
        </div>

        <div className="container-page pb-28 pt-20 sm:pt-28 lg:pb-36 lg:pt-32">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl text-sand-50"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur">
              <Sparkles className="size-3.5 text-gold-300" aria-hidden />
              La Paz, Bolivia · temporada 2026/2027
            </span>
            <h1 className="mt-6 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              Del Titicaca
              <br />
              <span className="italic text-gold-300">a los Yungas.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-sand-100/80 sm:text-lg">
              Doce experiencias para descubrir el departamento de La Paz: lagos sagrados,
              cumbres de 6.000 metros, mercados con historia y selva amazónica. Reserva con
              calma y déjanos el resto a nosotros.
            </p>
          </motion.div>

          <motion.form
            onSubmit={search}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-10 flex max-w-2xl flex-col gap-2 rounded-3xl border border-white/30 bg-white/95 p-2 shadow-[0_30px_80px_-40px_rgba(20,43,36,0.9)] backdrop-blur sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <MapPin
                className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="¿A dónde quieres ir? Prueba «Titicaca» o «montaña»"
                aria-label="Buscar destino"
                className="w-full rounded-2xl border-0 bg-transparent px-11 py-3.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none"
              />
            </div>
            <Button type="submit" size="lg" className="shrink-0">
              <Search className="size-4" aria-hidden /> Buscar destinos
            </Button>
          </motion.form>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-sand-100/70">
            <span className="inline-flex items-center gap-1.5">
              <Star className="size-3.5 fill-gold-300 text-gold-300" aria-hidden /> 4,9 de media en
              más de 3.000 viajes por Bolivia
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldIcon /> Cancelación flexible en la mayoría de destinos
            </span>
          </div>
        </div>
      </section>

      <section className="container-page -mt-12 relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
              Explora por interés
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-forest-900 sm:text-4xl">
              ¿Qué te apetece vivir?
            </h2>
          </div>
          <Link
            to="/destinos"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 transition hover:text-forest-900"
          >
            Ver todos los destinos <ArrowRight className="size-4" aria-hidden />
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
                className={`group relative flex h-32 flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br p-4 text-white shadow-[0_18px_40px_-30px_rgba(20,43,36,0.7)] transition hover:-translate-y-0.5 ${
                  categoryArtwork[category.slug] ?? 'from-forest-700 to-forest-500'
                }`}
              >
                <div className="grain absolute inset-0 opacity-60" />
                <Compass
                  className="absolute right-3 top-3 size-5 text-white/50 transition group-hover:rotate-12 group-hover:text-white/80"
                  aria-hidden
                />
                <span className="relative font-display text-xl font-semibold">{category.name}</span>
                <span className="relative mt-0.5 text-[11px] text-white/70">Descubrir →</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="container-page mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
              Selección paceña
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-forest-900 sm:text-4xl">
              Destinos que enamoran
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Los lugares mejor valorados por nuestra comunidad. Cada uno con su propio ritmo.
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

      <section className="container-page mt-24">
        <div className="overflow-hidden rounded-[2rem] border border-sand-200 bg-white">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-72">
              <img
                src="https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Coroico_nubes_y_monta%C3%B1as.jpg/1920px-Coroico_nubes_y_monta%C3%B1as.jpg"
                alt="Montañas y nubes en Coroico, Yungas de La Paz"
                className="absolute inset-0 size-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/50 to-transparent" />
              <div className="absolute bottom-5 left-5 rounded-2xl bg-white/90 px-4 py-3 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.16em] text-muted">Desde 2014</p>
                <p className="font-display text-lg font-semibold text-forest-900">
                  Viajes con alma en La Paz
                </p>
              </div>
            </div>
            <div className="p-8 sm:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
                La forma Silva Industrias
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-forest-900">
                Menos checklists. Más momentos.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Creemos que un buen viaje no se mide en monumentos vistos, sino en conversaciones,
                silencios y desayunos largos. Por eso trabajamos con personas del departamento de
                La Paz y grupos pequeños.
              </p>
              <div className="mt-8 space-y-5">
                {values.map((value) => (
                  <div key={value.title} className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-600">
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

      <section className="container-page mt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest-900 px-6 py-14 text-center text-sand-50 sm:px-12">
          <div className="grain absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-sand-100/10 text-gold-300">
              <Compass className="size-6" aria-hidden />
            </span>
            <h2 className="mt-5 text-3xl font-semibold sm:text-4xl">
              Tu próximo viaje empieza con una conversación
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sand-200/70">
              Cuéntanos cómo te imaginas tu escapada y te ayudamos a darle forma. Sin prisas, sin
              compromiso.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/destinos" variant="secondary" size="lg">
                Explorar destinos <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink
                to="/registro"
                size="lg"
                className="border border-white/30 bg-transparent text-sand-50 hover:bg-white/10"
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
      className="size-3.5"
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
