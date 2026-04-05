import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { generateReceipt, generateContract } from '../controllers/pdf.controller'

const router = Router()

router.use(requireAuth)

router.get('/receipt/:paymentId', generateReceipt)
router.get('/contract/:leaseId', generateContract)

export default router
