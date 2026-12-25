import { Router } from 'express'
import { createReviewSchema, updateReviewSchema } from '@turismo/shared'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { create, listMine, remove, update } from './reviews.controller.js'

export const reviewsRouter = Router()

reviewsRouter.use(requireAuth)
reviewsRouter.get('/me', listMine)
reviewsRouter.patch('/:id', validate(updateReviewSchema, 'body'), update)
reviewsRouter.delete('/:id', remove)

export const destinationReviewsRouter = Router()
destinationReviewsRouter.post(
  '/:slug/reviews',
  requireAuth,
  validate(createReviewSchema, 'body'),
  create,
)
