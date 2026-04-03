import { Router } from 'express'
import { getTenantPortal } from '../controllers/tenant-space.controller'

const router = Router()

// Route publique — accès par token unique
router.get('/:token', getTenantPortal)

export default router
