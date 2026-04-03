import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { requireRole } from '../middlewares/role.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createLeaseSchema, updateLeaseSchema } from '../schemas/lease.schema'
import { getLeases, getLeaseById, createLease, updateLease, deleteLease } from '../controllers/leases.controller'

const router = Router()

router.use(requireAuth)
router.use(requireRole('OWNER'))

router.get('/', getLeases)
router.get('/:id', getLeaseById)
router.post('/', validate(createLeaseSchema), createLease)
router.patch('/:id', validate(updateLeaseSchema), updateLease)
router.delete('/:id', deleteLease)

export default router
