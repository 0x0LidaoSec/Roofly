import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { requireRole } from '../middlewares/role.middleware'
import { getDashboardStats } from '../controllers/dashboard.controller'

const router = Router()

router.use(requireAuth)
router.use(requireRole('OWNER'))

router.get('/', getDashboardStats)

export default router
