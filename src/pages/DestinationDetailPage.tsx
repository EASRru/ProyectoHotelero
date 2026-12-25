import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import { travelApi } from '../lib/endpoints.ts'
import { errorMessage } from '../lib/api.ts'
import { formatCurrency, formatRating } from '../lib/format.ts'
import { PRICE_UNIT_LABELS } from '@turismo/shared'
import { BookingWidget } from '../components/booking/BookingWidget.tsx'
import { DestinationCard } from '../components/destinations/DestinationCard.tsx'
import { ReviewSection } from '../components/reviews/ReviewSection.tsx'
import { Rating } from '../components/ui/Rating.tsx'
import { Spinner } from '../components/ui/Spinner.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { ButtonLink } from '../components/ui/Button.tsx'

export function DestinationDetailPage() {
  const { slug = '' } = useParams()
  const [activeImage, setActiveImage] = useState(0)

  const destination = useQuery({
    queryKey: ['destination', slug],
    queryFn: () => travelApi.destination(slug),
    enabled: Boolean(slug),
  })

  const related = useQuery({
    queryKey: ['destinations', 'related', destination.data?.category.slug],
    queryFn: () =>
      travelApi.destinations({ category: destination.data?.category.slug, limit: 4, sort: 'rating' }),
    enabled: Boolean(destination.data?.category.slug),
  })

  if (destination.isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (destination.isError || !destination.data) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={Compass}
          title="No encontramos este destino"
          description={
            destination.isError
              ? errorMessage(destination.error)
              : 'Puede que ya no esté disponible en el catálogo.'
          }
          action={<ButtonLink to="/destinos">Volver al catálogo</ButtonLink>}
        />
      </div>
    )
  }

  const item = destination.data
  const gallery = [
    { url: item.coverImageUrl, alt: item.title },
    ...item.images.map((image) => ({ url: image.url, alt: image.alt })),
  ].slice(0, 5)
  const current = gallery[Math.min(activeImage, gallery.length - 1)]
  const relatedItems = related.data?.data.filter((entry) => entry.id !== item.id).slice(0, 3) ?? []

  return (
    <div className="pb-8">
      <div className="container-page pt-8">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted" aria-label="Migas">
          <Link to="/" className="hover:text-forest-800">
            Inicio
          </Link>
          <ChevronRight className="size-3" aria-hidden />
          <Link to="/destinos" className="hover:text-forest-800">
            Destinos
          </Link>
          <ChevronRight className="size-3" aria-hidden />
          <Link
            to={`/destinos?category=${item.category.slug}`}
            className="hover:text-forest-800"
          >
            {item.category.name}
          </Link>
          <ChevronRight className="size-3" aria-hidden />
          <span className="text-forest-800">{item.city}</span>
        </nav>

        <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_18rem]">
          <div className="overflow-hidden rounded-3xl">
            <img
              src={current.url}
              alt={current.alt}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-3 lg:grid-cols-2">
            {gallery.map((image, index) => (
              <button
                key={`${image.url}-${index}`}
                type="button"
                onClick={() => setActiveImage(index)}
                className={`overflow-hidden rounded-2xl ring-offset-2 ring-offset-sand-50 transition ${
                  index === activeImage ? 'ring-2 ring-forest-600' : 'opacity-80 hover:opacity-100'
                }`}
                aria-label={`Ver imagen ${index + 1}`}
              >
                <img src={image.url} alt={image.alt} className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container-page mt-10 grid gap-12 lg:grid-cols-[1fr_23rem]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-forest-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest-700">
              {item.category.name}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
              <MapPin className="size-3.5 text-clay-500" aria-hidden />
              {item.city}, {item.country}
            </span>
            <Rating value={item.ratingAvg} count={item.reviewCount} />
          </div>

          <h1 className="mt-4 text-4xl font-semibold leading-tight text-forest-900 sm:text-5xl">
            {item.title}
          </h1>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-xs font-medium text-forest-800">
              <Clock3 className="size-3.5 text-clay-500" aria-hidden /> {item.durationDays} días
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-xs font-medium text-forest-800">
              <Users className="size-3.5 text-clay-500" aria-hidden /> Hasta {item.maxGroupSize}{' '}
              personas
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-sand-200 bg-white px-3.5 py-1.5 text-xs font-medium text-forest-800">
              <CalendarCheck className="size-3.5 text-clay-500" aria-hidden /> Reserva flexible
            </span>
          </div>

          <div className="prose-brand mt-8">
            {item.description.split('\n\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              {
                icon: Sparkles,
                title: 'Experiencia cuidada',
                text: `Diseñada para grupos de hasta ${item.maxGroupSize} personas, con tiempo libre real.`,
              },
              {
                icon: UtensilsCrossed,
                title: 'Sabores del lugar',
                text: 'Desayunos y recomendaciones de cocina local seleccionadas por nuestro equipo.',
              },
              {
                icon: ShieldCheck,
                title: 'Reserva protegida',
                text: 'Disponibilidad confirmada al instante y cancelación flexible antes de la llegada.',
              },
              {
                icon: MapPin,
                title: 'Ubicación privilegiada',
                text: item.address
                  ? `${item.address}. Una base perfecta para explorar La Paz y sus alrededores.`
                  : `${item.city}, ${item.country}. Una base perfecta para explorar la zona.`,
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-sand-200 bg-white p-5"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-forest-50 text-forest-600">
                  <feature.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-3 text-base font-semibold text-forest-900">{feature.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{feature.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-sand-200 bg-sand-100/60 p-6">
            <h2 className="text-xl font-semibold text-forest-900">Antes de reservar</h2>
            <ul className="mt-4 grid gap-3 text-sm text-muted sm:grid-cols-2">
              {[
                'Precio final con IVA (13 %) incluido, sin cargos ocultos.',
                'La disponibilidad se valida de nuevo al confirmar.',
                `Máximo ${item.maxGroupSize} personas por reserva.`,
                'Estancia máxima de 60 noches por reserva.',
              ].map((tip) => (
                <li key={tip} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-forest-500" aria-hidden />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-14">
            <ReviewSection slug={item.slug} destinationTitle={item.title} />
          </div>
        </div>

        <aside className="lg:relative">
          <div className="lg:sticky lg:top-24">
            <BookingWidget destination={item} />
            <div className="mt-4 rounded-2xl border border-sand-200 bg-white p-4 text-xs leading-relaxed text-muted">
              <p className="font-semibold text-forest-900">
                {formatCurrency(item.priceAmount, item.currency)}{' '}
                {PRICE_UNIT_LABELS[item.priceUnit]}
              </p>
              <p className="mt-1">
                Valoración media {formatRating(item.ratingAvg)}/5 basada en {item.reviewCount}{' '}
                {item.reviewCount === 1 ? 'reseña' : 'reseñas'}.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {relatedItems.length ? (
        <section className="container-page mt-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
                Sigue explorando
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-forest-900">
                Más destinos de {item.category.name.toLowerCase()}
              </h2>
            </div>
            <Link
              to={`/destinos?category=${item.category.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
            >
              Ver todos <ChevronRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedItems.map((entry, index) => (
              <DestinationCard key={entry.id} destination={entry} index={index} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="container-page mt-14">
        <Link
          to="/destinos"
          className="inline-flex items-center gap-2 text-sm font-semibold text-forest-700 hover:text-forest-900"
        >
          <ArrowLeft className="size-4" aria-hidden /> Volver al catálogo
        </Link>
      </div>
    </div>
  )
}
