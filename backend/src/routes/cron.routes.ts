import { Router } from 'express'
import { paymentReminders, trialExpiryCheck } from '../controllers/cron.controller'

const router = Router()

// Routes protégées par CRON_SECRET (header Authorization: Bearer <secret>)
router.post('/payment-reminders', paymentReminders)
router.post('/trial-expiry-check', trialExpiryCheck)

export default router
