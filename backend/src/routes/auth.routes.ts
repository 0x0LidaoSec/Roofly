import { Router } from 'express'
import { toNodeHandler } from 'better-auth/node'
import { auth } from '../lib/auth'
import { validate } from '../middlewares/validate.middleware'
import { loginRateLimiter } from '../middlewares/rateLimiter.middleware'
import { requireAuth } from '../middlewares/auth.middleware'
import {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  me,
  resendVerification,
} from '../controllers/auth.controller'
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../schemas/auth.schema'

const router = Router()

// Routes publiques
router.post('/register', validate(registerSchema), register)
router.post('/login', loginRateLimiter, validate(loginSchema), login)
router.post('/logout', logout)
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword)
router.post('/reset-password', validate(resetPasswordSchema), resetPassword)
router.get('/verify-email/:token', verifyEmail)
router.post('/resend-verification', resendVerification)

// Route protégée
router.get('/me', requireAuth, me)

// Délégation des routes better-auth (Google OAuth, sessions)
router.all('/better-auth/*', toNodeHandler(auth))

export default router
