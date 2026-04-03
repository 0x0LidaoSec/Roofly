import { z } from 'zod'

export const createExpenseSchema = z.object({
  propertyId: z.string().cuid('ID propriété invalide'),
  type: z.enum(['REPAIRS', 'TAXES', 'INSURANCE', 'MANAGEMENT', 'OTHER']),
  amount: z.number().positive('Le montant doit être positif'),
  currency: z.string().default('XOF'),
  date: z.string().datetime(),
  description: z.string().max(500).optional(),
})

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>
