import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { requireRole } from '../middlewares/role.middleware'
import { validate } from '../middlewares/validate.middleware'
import {
  updateUserRoleSchema,
  updateUserPlanSchema,
  activateTrialSchema,
  updateReportStatusSchema,
} from '../schemas/admin.schema'
import {
  getAdminStats,
  getAnalytics,
  getUsers,
  getUserById,
  updateUserRole,
  updateUserPlan,
  activateTrial,
  revokeTrial,
  toggleUserActive,
  getAllProperties,
  getAllPayments,
  getAllReports,
  updateReport,
  getSubscriptions,
} from '../controllers/admin.controller'

const router = Router()

router.use(requireAuth)
router.use(requireRole('ADMIN'))

router.get('/stats', getAdminStats)
router.get('/analytics', getAnalytics)
router.get('/users', getUsers)
router.get('/users/:id', getUserById)
router.patch('/users/:id/role', validate(updateUserRoleSchema), updateUserRole)
router.patch('/users/:id/plan', validate(updateUserPlanSchema), updateUserPlan)
router.post('/users/:id/trial', validate(activateTrialSchema), activateTrial)
router.delete('/users/:id/trial', revokeTrial)
router.patch('/users/:id/active', toggleUserActive)
router.get('/properties', getAllProperties)
router.get('/payments', getAllPayments)
router.get('/reports', getAllReports)
router.patch('/reports/:id', validate(updateReportStatusSchema), updateReport)
router.get('/subscriptions', getSubscriptions)

export default router
