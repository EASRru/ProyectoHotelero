import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUpRight, Clock3, MapPin, Users } from 'lucide-react'
import type { Destination } from '@turismo/shared'
import { PRICE_UNIT_LABELS } from '@turismo/shared'
import { formatCurrency } from '../../lib/format.ts'
import { Rating } from '../ui/Rating.tsx'

interface DestinationCardProps {
  destination: Destination
  index?: number
}

export function DestinationCard({ destination, index = 0 }: DestinationCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3) }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-sand-200/80 bg-white shadow-[0_18px_50px_-38px_rgba(20,43,36,0.55)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card)]"
    >
      <Link to={`/destinos/${destination.slug}`} className="relative block overflow-hidden">
        <div className="aspect-[4/3] w-full overflow-hidden">
          <img
            src={destination.coverImageUrl}
            alt={destination.title}
            loading="lazy"
            className="size-full object-cover transition duration-700 group-hover:scale-105"
          />
        </div>
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4">
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest-800 backdrop-blur">
            {destination.category.name}
          </span>
          <span className="flex size-9 items-center justify-center rounded-full bg-white/90 text-forest-800 opacity-0 backdrop-blur transition group-hover:opacity-100">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
            <MapPin className="size-3.5 text-clay-500" aria-hidden />
            {destination.city}, {destination.country}
          </span>
          <Rating value={destination.ratingAvg} count={destination.reviewCount} />
        </div>

        <h3 className="mt-2.5 text-xl font-semibold leading-snug text-forest-900">
          <Link to={`/destinos/${destination.slug}`} className="transition hover:text-forest-600">
            {destination.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {destination.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5" aria-hidden /> {destination.durationDays} días
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden /> Hasta {destination.maxGroupSize} personas
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-sand-100 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Desde</p>
            <p className="text-lg font-semibold text-forest-900">
              {formatCurrency(destination.priceAmount, destination.currency)}
              <span className="ml-1 text-xs font-normal text-muted">
                {PRICE_UNIT_LABELS[destination.priceUnit]}
              </span>
            </p>
          </div>
          <Link
            to={`/destinos/${destination.slug}`}
            className="rounded-full border border-forest-200 px-4 py-2 text-xs font-semibold text-forest-800 transition hover:border-forest-700 hover:bg-forest-700 hover:text-white"
          >
            Ver detalle
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
