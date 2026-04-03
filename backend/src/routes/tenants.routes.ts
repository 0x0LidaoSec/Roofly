import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { requireRole } from '../middlewares/role.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createTenantSchema, updateTenantSchema } from '../schemas/tenant.schema'
import { getTenants, getTenantById, createTenant, updateTenant, deleteTenant } from '../controllers/tenants.controller'

const router = Router()

router.use(requireAuth)
router.use(requireRole('OWNER'))

router.get('/', getTenants)
router.get('/:id', getTenantById)
router.post('/', validate(createTenantSchema), createTenant)
router.patch('/:id', validate(updateTenantSchema), updateTenant)
router.delete('/:id', deleteTenant)

export default router
