import { Router } from 'express'
import { requireAuth } from '../middlewares/auth.middleware'
import { validate } from '../middlewares/validate.middleware'
import { createConversationSchema, sendMessageSchema } from '../schemas/message.schema'
import {
  getConversations,
  getMessages,
  createConversation,
  sendMessage,
} from '../controllers/messaging.controller'

const router = Router()

router.use(requireAuth)

router.get('/conversations', getConversations)
router.get('/conversations/:id', getMessages)
router.post('/conversations', validate(createConversationSchema), createConversation)
router.post('/conversations/:id/messages', validate(sendMessageSchema), sendMessage)

export default router
