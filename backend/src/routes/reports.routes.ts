import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createReportSchema } from '../schemas/report.schema'
import { createReport, getMyReports } from '../controllers/reports.controller'

const router = Router()

router.use(requireAuth)

router.get('/', getMyReports)
router.post('/', validate(createReportSchema), createReport)

export default router
