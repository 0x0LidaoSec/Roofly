import { Router } from 'express'
import { validate } from '../middlewares/validate.middleware'
import { requireAuth } from '../middlewares/auth.middleware'
import {
  register,
  me,
  deleteAccount,
  syncProfile,
  verifyEmail,
  resendVerification,
  forgotPassword,
  verifyResetCode,
  resetPassword,
} from '../controllers/auth.controller'
import {
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyResetCodeSchema,
  verifyEmailSchema,
  resendVerificationSchema,
} from '../schemas/auth.schema'
import { loginRateLimiter } from '../middlewares/rateLimiter.middleware'

const router = Router()

// Inscription — crée le compte (Supabase Auth + Prisma) + envoie welcome/verify
router.post('/register', loginRateLimiter, validate(registerSchema), register)

// Sync profil — crée l'entrée Prisma si elle n'existe pas (après OAuth Google)
router.post('/sync-profile', syncProfile)

// Vérification email (via Resend, code dans l'URL)
router.post('/verify-email', validate(verifyEmailSchema), verifyEmail)
router.post('/resend-verification', loginRateLimiter, validate(resendVerificationSchema), resendVerification)

// Flow reset password par code 6 chiffres
router.post('/forgot-password', loginRateLimiter, validate(forgotPasswordSchema), forgotPassword)
router.post('/verify-reset-code', loginRateLimiter, validate(verifyResetCodeSchema), verifyResetCode)
router.post('/reset-password', loginRateLimiter, validate(resetPasswordSchema), resetPassword)

// Routes protégées
router.get('/me', requireAuth, me)
router.delete('/account', requireAuth, deleteAccount)

// Note : login et logout restent côté Supabase client (frontend).
export default router
