import { z } from 'zod'

export const createLeaseSchema = z.object({
  propertyId: z.string().cuid('ID propriété invalide'),
  tenantId: z.string().cuid('ID locataire invalide'),
  startDate: z.string().datetime(),
  endDate: z.string().datetime().optional(),
  rentAmount: z.number().positive('Le loyer doit être positif'),
  currency: z.string().default('XOF'),
  deposit: z.number().min(0).default(0),
  paymentDay: z.number().int().min(1).max(31).default(1),
})

export const updateLeaseSchema = createLeaseSchema.partial().extend({
  status: z.enum(['ACTIVE', 'EXPIRED', 'TERMINATED']).optional(),
})

export type CreateLeaseInput = z.infer<typeof createLeaseSchema>
export type UpdateLeaseInput = z.infer<typeof updateLeaseSchema>
