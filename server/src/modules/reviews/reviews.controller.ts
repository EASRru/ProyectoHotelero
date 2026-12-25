import type { Request, Response } from 'express'
import type { createReviewSchema, updateReviewSchema } from '@turismo/shared'
import { validated } from '../../middleware/validate.js'
import {
  createReview,
  deleteReview,
  listOwnReviews,
  updateReview,
} from './reviews.service.js'

export async function create(req: Request, res: Response) {
  const body = validated<typeof createReviewSchema>(req, 'body')
  const review = await createReview(req.user!.id, req.params.slug as string, body)
  res.status(201).json({ data: review })
}

export async function update(req: Request, res: Response) {
  const body = validated<typeof updateReviewSchema>(req, 'body')
  const review = await updateReview(req.params.id as string, req.user!, body)
  res.json({ data: review })
}

export async function remove(req: Request, res: Response) {
  await deleteReview(req.params.id as string, req.user!)
  res.status(204).end()
}

export async function listMine(req: Request, res: Response) {
  const reviews = await listOwnReviews(req.user!.id)
  res.json({ data: reviews })
}
