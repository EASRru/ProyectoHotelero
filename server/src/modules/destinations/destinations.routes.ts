import { Router } from 'express'
import {
  availabilityQuerySchema,
  destinationFiltersSchema,
  paginationSchema,
} from '@turismo/shared'
import { validate } from '../../middleware/validate.js'
import {
  availability,
  categories,
  detail,
  list,
  reviews,
} from './destinations.controller.js'

export const destinationsRouter = Router()
export const categoriesRouter = Router()

destinationsRouter.get('/', validate(destinationFiltersSchema, 'query'), list)
destinationsRouter.get('/:slug/availability', validate(availabilityQuerySchema, 'query'), availability)
destinationsRouter.get('/:slug/reviews', validate(paginationSchema, 'query'), reviews)
destinationsRouter.get('/:slug', detail)

categoriesRouter.get('/', categories)
