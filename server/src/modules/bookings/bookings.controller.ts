import type { Request, Response } from 'express'
import type { createBookingSchema } from '@turismo/shared'
import { validated } from '../../middleware/validate.js'
import {
  cancelBooking,
  createBooking,
  getBookingById,
  listOwnBookings,
} from './bookings.service.js'

export async function create(req: Request, res: Response) {
  const body = validated<typeof createBookingSchema>(req, 'body')
  const idempotencyKey = req.get('idempotency-key')?.slice(0, 80)
  const booking = await createBooking(req.user!.id, body, idempotencyKey)
  res.status(201).json({ data: booking })
}

export async function listMine(req: Request, res: Response) {
  const bookings = await listOwnBookings(req.user!.id)
  res.json({ data: bookings })
}

export async function detail(req: Request, res: Response) {
  const booking = await getBookingById(req.params.id as string, req.user!)
  res.json({ data: booking })
}

export async function cancel(req: Request, res: Response) {
  const booking = await cancelBooking(req.params.id as string, req.user!)
  res.json({ data: booking })
}
