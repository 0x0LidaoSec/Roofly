import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { requireRole } from '../middlewares/role.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createPropertySchema, updatePropertySchema } from '../schemas/property.schema'
import {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  togglePublish,
} from '../controllers/properties.controller'

const router = Router()

router.use(requireAuth)
router.use(requireRole('OWNER'))

router.get('/', getProperties)
router.get('/:id', getPropertyById)
router.post('/', validate(createPropertySchema), createProperty)
router.patch('/:id', validate(updatePropertySchema), updateProperty)
router.delete('/:id', deleteProperty)
router.patch('/:id/publish', togglePublish)

export default router
