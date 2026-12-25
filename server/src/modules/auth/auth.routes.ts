import { Router } from 'express'
import { changePasswordSchema, loginSchema, registerSchema } from '@turismo/shared'
import { requireAuth } from '../../middleware/auth.js'
import { authLimiter, registerLimiter } from '../../middleware/rateLimit.js'
import { validate } from '../../middleware/validate.js'
import {
  login,
  logout,
  me,
  refresh,
  register,
  updatePassword,
} from './auth.controller.js'

export const authRouter = Router()

authRouter.post('/register', registerLimiter, validate(registerSchema, 'body'), register)
authRouter.post('/login', authLimiter, validate(loginSchema, 'body'), login)
authRouter.post('/refresh', authLimiter, refresh)
authRouter.post('/logout', logout)
authRouter.get('/me', requireAuth, me)
authRouter.patch(
  '/password',
  requireAuth,
  validate(changePasswordSchema, 'body'),
  updatePassword,
)
