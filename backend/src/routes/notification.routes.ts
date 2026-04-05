import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from '../controllers/notification.controller'

const router = Router()

router.use(requireAuth)

router.get('/', getNotifications)
router.get('/unread-count', getUnreadCount)
router.patch('/:id/read', markAsRead)
router.post('/read-all', markAllAsRead)

export default router
