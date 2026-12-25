import { Router } from 'express'
import { createBookingSchema } from '@turismo/shared'
import { requireAuth } from '../../middleware/auth.js'
import { bookingLimiter } from '../../middleware/rateLimit.js'
import { validate } from '../../middleware/validate.js'
import { cancel, create, detail, listMine } from './bookings.controller.js'

export const bookingsRouter = Router()

bookingsRouter.use(requireAuth)
bookingsRouter.post('/', bookingLimiter, validate(createBookingSchema, 'body'), create)
bookingsRouter.get('/me', listMine)
bookingsRouter.get('/:id', detail)
bookingsRouter.post('/:id/cancel', cancel)
