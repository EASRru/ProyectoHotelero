import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { MessageSquareQuote } from 'lucide-react'
import type { Review } from '@turismo/shared'
import { useAuth } from '../../providers/AuthProvider.tsx'
import { travelApi } from '../../lib/endpoints.ts'
import { errorMessage } from '../../lib/api.ts'
import { formatDate, initials } from '../../lib/format.ts'
import { Button } from '../ui/Button.tsx'
import { EmptyState } from '../ui/EmptyState.tsx'
import { InteractiveRating, Rating } from '../ui/Rating.tsx'
import { Pagination } from '../ui/Pagination.tsx'

interface ReviewSectionProps {
  slug: string
  destinationTitle: string
}

export function ReviewSection({ slug, destinationTitle }: ReviewSectionProps) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const reviews = useQuery({
    queryKey: ['reviews', slug, page],
    queryFn: () => travelApi.reviews(slug, { page, limit: 5 }),
  })

  const createReview = useMutation({
    mutationFn: () => travelApi.createReview(slug, { rating, comment: comment.trim() || undefined }),
    onSuccess: async () => {
      toast.success('Gracias por compartir tu experiencia')
      setComment('')
      setRating(5)
      setPage(1)
      await queryClient.invalidateQueries({ queryKey: ['reviews', slug] })
      await queryClient.invalidateQueries({ queryKey: ['destination', slug] })
      await queryClient.invalidateQueries({ queryKey: ['destinations'] })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  return (
    <section id="resenas" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-clay-600">
            Opiniones reales
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-forest-900">
            Lo que cuentan los viajeros
          </h2>
        </div>
        {reviews.data ? (
          <p className="text-sm text-muted">
            {reviews.data.meta.total}{' '}
            {reviews.data.meta.total === 1 ? 'reseña verificada' : 'reseñas verificadas'}
          </p>
        ) : null}
      </div>

      {user ? (
        <div className="mt-6 rounded-3xl border border-sand-200 bg-white p-6">
          <p className="text-sm font-semibold text-forest-900">
            ¿Ya has viajado a {destinationTitle.split(',')[0]}?
          </p>
          <p className="mt-1 text-xs text-muted">
            Puedes dejar una reseña si tienes una reserva completada en este destino.
          </p>
          <form
            className="mt-4 space-y-3"
            onSubmit={(event) => {
              event.preventDefault()
              createReview.mutate()
            }}
          >
            <InteractiveRating value={rating} onChange={setRating} />
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={3}
              maxLength={1500}
              placeholder="Cuéntanos qué te llevas de este viaje…"
              className="input-base resize-none"
            />
            <div className="flex justify-end">
              <Button type="submit" loading={createReview.isPending}>
                Publicar reseña
              </Button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="mt-8 space-y-4">
        {reviews.isPending ? (
          <div className="space-y-3">
            {[0, 1, 2].map((index) => (
              <div key={index} className="h-28 animate-pulse rounded-2xl bg-sand-100" />
            ))}
          </div>
        ) : reviews.data?.data.length ? (
          reviews.data.data.map((review) => <ReviewCard key={review.id} review={review} />)
        ) : (
          <EmptyState
            icon={MessageSquareQuote}
            title="Todavía no hay reseñas"
            description="Sé la primera persona en compartir su experiencia en este destino."
          />
        )}
      </div>

      {reviews.data ? (
        <Pagination
          page={reviews.data.meta.page}
          totalPages={reviews.data.meta.totalPages}
          onChange={setPage}
        />
      ) : null}
    </section>
  )
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="rounded-2xl border border-sand-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-700">
            {initials(review.user.fullName)}
          </span>
          <div>
            <p className="text-sm font-semibold text-forest-900">{review.user.fullName}</p>
            <p className="text-xs text-muted">{formatDate(review.createdAt.slice(0, 10))}</p>
          </div>
        </div>
        <Rating value={review.rating} showValue={false} />
      </div>
      {review.comment ? (
        <p className="mt-4 text-sm leading-relaxed text-muted">{review.comment}</p>
      ) : null}
    </article>
  )
}
