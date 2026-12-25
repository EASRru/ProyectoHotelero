import { Router } from 'express'
import {
  adminBookingsQuerySchema,
  destinationFiltersSchema,
  destinationInputSchema,
  destinationUpdateSchema,
  updateBookingStatusSchema,
  updateRoleSchema,
  updateUserStatusSchema,
} from '@turismo/shared'
import { requireAuth } from '../../middleware/auth.js'
import { requireAdmin } from '../../middleware/rbac.js'
import { validate } from '../../middleware/validate.js'
import {
  bookings,
  createDestinationHandler,
  deleteDestinationHandler,
  destinationDetail,
  destinations,
  stats,
  updateBookingHandler,
  updateDestinationHandler,
  updateRoleHandler,
  updateStatusHandler,
  uploadImage,
  users,
} from './admin.controller.js'
import { uploadSingle } from './upload.js'

export const adminRouter = Router()

adminRouter.use(requireAuth, requireAdmin)

adminRouter.get('/stats', stats)
adminRouter.get('/destinations', validate(destinationFiltersSchema, 'query'), destinations)
adminRouter.post('/destinations', validate(destinationInputSchema, 'body'), createDestinationHandler)
adminRouter.get('/destinations/:id', destinationDetail)
adminRouter.patch('/destinations/:id', validate(destinationUpdateSchema, 'body'), updateDestinationHandler)
adminRouter.delete('/destinations/:id', deleteDestinationHandler)
adminRouter.get('/bookings', validate(adminBookingsQuerySchema, 'query'), bookings)
adminRouter.patch('/bookings/:id', validate(updateBookingStatusSchema, 'body'), updateBookingHandler)
adminRouter.get('/users', users)
adminRouter.patch('/users/:id/role', validate(updateRoleSchema, 'body'), updateRoleHandler)
adminRouter.patch('/users/:id/status', validate(updateUserStatusSchema, 'body'), updateStatusHandler)
adminRouter.post('/uploads', uploadSingle, uploadImage)
