import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { requireRole } from '../middlewares/role.middleware'
import { getTenantLease, getTenantPayments } from '../controllers/tenant-space.controller'

const router = Router()

router.use(requireAuth)
router.use(requireRole('TENANT'))

router.get('/lease', getTenantLease)
router.get('/payments', getTenantPayments)

export default router
