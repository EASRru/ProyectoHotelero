import type { Request, Response } from 'express'
import type {
  adminBookingsQuerySchema,
  destinationFiltersSchema,
  destinationInputSchema,
  destinationUpdateSchema,
  updateBookingStatusSchema,
  updateRoleSchema,
  updateUserStatusSchema,
} from '@turismo/shared'
import { badRequest } from '../../lib/apiError.js'
import { validated } from '../../middleware/validate.js'
import { listAllBookings, updateBookingStatus } from '../bookings/bookings.service.js'
import {
  createDestination,
  getDestinationById,
  listAdminDestinations,
  softDeleteDestination,
  updateDestination,
} from '../destinations/destinations.service.js'
import { getStats, listUsers, updateUserRole, updateUserStatus } from './admin.service.js'

export async function stats(_req: Request, res: Response) {
  res.json({ data: await getStats() })
}

export async function destinations(req: Request, res: Response) {
  const filters = validated<typeof destinationFiltersSchema>(req, 'query')
  const result = await listAdminDestinations(filters)
  res.json({ data: result.data, meta: result.meta })
}

export async function destinationDetail(req: Request, res: Response) {
  res.json({ data: await getDestinationById(req.params.id as string) })
}

export async function createDestinationHandler(req: Request, res: Response) {
  const body = validated<typeof destinationInputSchema>(req, 'body')
  const destination = await createDestination(body, req.user!.id)
  res.status(201).json({ data: destination })
}

export async function updateDestinationHandler(req: Request, res: Response) {
  const body = validated<typeof destinationUpdateSchema>(req, 'body')
  const destination = await updateDestination(req.params.id as string, body)
  res.json({ data: destination })
}

export async function deleteDestinationHandler(req: Request, res: Response) {
  await softDeleteDestination(req.params.id as string)
  res.status(204).end()
}

export async function bookings(req: Request, res: Response) {
  const query = validated<typeof adminBookingsQuerySchema>(req, 'query')
  const result = await listAllBookings(query)
  res.json({ data: result.data, meta: result.meta })
}

export async function updateBookingHandler(req: Request, res: Response) {
  const body = validated<typeof updateBookingStatusSchema>(req, 'body')
  const booking = await updateBookingStatus(req.params.id as string, body.status)
  res.json({ data: booking })
}

export async function users(_req: Request, res: Response) {
  res.json({ data: await listUsers() })
}

export async function updateRoleHandler(req: Request, res: Response) {
  const body = validated<typeof updateRoleSchema>(req, 'body')
  const user = await updateUserRole(req.user!.id, req.params.id as string, body.role)
  res.json({ data: user })
}

export async function updateStatusHandler(req: Request, res: Response) {
  const body = validated<typeof updateUserStatusSchema>(req, 'body')
  const user = await updateUserStatus(req.user!.id, req.params.id as string, body.isActive)
  res.json({ data: user })
}

export async function uploadImage(req: Request, res: Response) {
  if (!req.file) throw badRequest('Selecciona una imagen para subir')
  res.status(201).json({ data: { url: `/uploads/${req.file.filename}` } })
}
