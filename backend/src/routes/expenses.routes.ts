import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { requireRole } from '../middlewares/role.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createExpenseSchema } from '../schemas/expense.schema'
import { getExpenses, createExpense, deleteExpense } from '../controllers/expenses.controller'

const router = Router()

router.use(requireAuth)
router.use(requireRole('OWNER'))

router.get('/', getExpenses)
router.post('/', validate(createExpenseSchema), createExpense)
router.delete('/:id', deleteExpense)

export default router
