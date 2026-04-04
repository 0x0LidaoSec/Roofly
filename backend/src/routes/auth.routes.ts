import { Router } from 'express'
import { validate } from '../middlewares/validate.middleware'
import { requireAuth } from '../middlewares/auth.middleware'
import { register, me, deleteAccount, syncProfile } from '../controllers/auth.controller'
import { registerSchema } from '../schemas/auth.schema'
import { loginRateLimiter } from '../middlewares/rateLimiter.middleware'

const router = Router()

// Inscription — crée le compte dans Supabase Auth + Prisma
router.post('/register', loginRateLimiter, validate(registerSchema), register)

// Sync profil — crée l'entrée Prisma si elle n'existe pas (après OAuth Google)
router.post('/sync-profile', syncProfile)

// Routes protégées
router.get('/me', requireAuth, me)
router.delete('/account', requireAuth, deleteAccount)

// Note : login, logout, forgot-password, reset-password, verify-email
// sont désormais gérés directement par le client Supabase côté frontend.
// Google OAuth est aussi géré par Supabase côté frontend.

export default router
