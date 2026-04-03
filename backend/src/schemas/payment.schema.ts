import { z } from 'zod'

export const createPaymentSchema = z.object({
  leaseId: z.string().cuid('ID contrat invalide'),
  tenantId: z.string().cuid('ID locataire invalide'),
  amount: z.number().positive('Le montant doit être positif'),
  currency: z.string().default('XOF'),
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Format YYYY-MM requis'),
  dueDate: z.string().datetime(),
  method: z
    .enum(['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER', 'CINETPAY', 'FEDAPAY', 'KKIAPAY', 'HUB2', 'FLUTTERWAVE'])
    .optional(),
})

export const updatePaymentStatusSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'LATE', 'FAILED']),
  paidAt: z.string().datetime().optional(),
  method: z
    .enum(['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER', 'CINETPAY', 'FEDAPAY', 'KKIAPAY', 'HUB2', 'FLUTTERWAVE'])
    .optional(),
})

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>
export type UpdatePaymentStatusInput = z.infer<typeof updatePaymentStatusSchema>
