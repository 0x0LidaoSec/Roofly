import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import {
  initiatePayment,
  cinetpayWebhook,
  flutterwaveWebhook,
  checkGatewayStatus,
} from '../controllers/gateway.controller'

const router = Router()

// Routes protégées — initiation par le locataire
router.post('/initiate/:paymentId', requireAuth, initiatePayment)
router.get('/status/:paymentId', requireAuth, checkGatewayStatus)

// Webhooks publics — appelés par les passerelles (pas d'auth)
router.post('/webhook/cinetpay', cinetpayWebhook)
router.post('/webhook/flutterwave', flutterwaveWebhook)

export default router
