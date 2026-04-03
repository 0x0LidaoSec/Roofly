import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { requireRole } from '../middlewares/role.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createPaymentSchema, updatePaymentStatusSchema } from '../schemas/payment.schema'
import {
  getPayments,
  getPaymentById,
  createPayment,
  updatePaymentStatus,
  deletePayment,
  getPaymentStats,
} from '../controllers/payments.controller'

const router = Router()

router.use(requireAuth)
router.use(requireRole('OWNER'))

router.get('/stats', getPaymentStats)
router.get('/', getPayments)
router.get('/:id', getPaymentById)
router.post('/', validate(createPaymentSchema), createPayment)
router.patch('/:id/status', validate(updatePaymentStatusSchema), updatePaymentStatus)
router.delete('/:id', deletePayment)

export default router
