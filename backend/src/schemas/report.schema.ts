import { z } from 'zod'

export const createReportSchema = z.object({
  type: z.enum(['SCAM', 'FAKE_LISTING', 'HARASSMENT', 'PAYMENT_DISPUTE', 'OTHER']),
  description: z.string().min(20, 'Description trop courte (min 20 caractères)').max(2000),
  targetUserId: z.string().cuid().optional(),
  targetPropertyId: z.string().cuid().optional(),
})

export type CreateReportInput = z.infer<typeof createReportSchema>
