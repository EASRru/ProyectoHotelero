import type { Request, Response } from 'express'
import type {
  destinationFiltersSchema,
  availabilityQuerySchema,
  paginationSchema,
} from '@turismo/shared'
import { validated } from '../../middleware/validate.js'
import { addDays, getAvailability, todayString } from '../bookings/availability.service.js'
import {
  getDestinationBySlug,
  listCategories,
  listDestinationReviews,
  listDestinations,
} from './destinations.service.js'

export async function list(req: Request, res: Response) {
  const filters = validated<typeof destinationFiltersSchema>(req, 'query')
  const result = await listDestinations(filters)
  res.json({ data: result.data, meta: result.meta })
}

export async function detail(req: Request, res: Response) {
  const destination = await getDestinationBySlug(req.params.slug as string)
  res.json({ data: destination })
}

export async function availability(req: Request, res: Response) {
  const query = validated<typeof availabilityQuerySchema>(req, 'query')
  const destination = await getDestinationBySlug(req.params.slug as string)
  const from = query.from ?? addDays(todayString(), 1)
  const to = query.to ?? addDays(from, Math.max(1, destination.durationDays))
  const result = await getAvailability(destination, from, to, query.guests)
  res.json({ data: result })
}

export async function reviews(req: Request, res: Response) {
  const pagination = validated<typeof paginationSchema>(req, 'query')
  const result = await listDestinationReviews(
    req.params.slug as string,
    pagination.page,
    pagination.limit,
  )
  res.json({ data: result.data, meta: result.meta })
}

export async function categories(_req: Request, res: Response) {
  const result = await listCategories()
  res.json({ data: result })
}
