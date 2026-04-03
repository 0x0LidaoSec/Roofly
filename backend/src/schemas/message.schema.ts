import { z } from 'zod'

export const sendMessageSchema = z.object({
  content: z.string().min(1, 'Message vide').max(5000),
  attachmentUrl: z.string().url().optional(),
})

export const createConversationSchema = z.object({
  propertyId: z.string().cuid().optional(),
  receiverId: z.string().cuid('ID destinataire invalide'),
  initialMessage: z.string().min(1).max(5000),
})

export type SendMessageInput = z.infer<typeof sendMessageSchema>
export type CreateConversationInput = z.infer<typeof createConversationSchema>
