import { z } from 'zod'

export const createTenantSchema = z.object({
  firstName: z.string().min(2, 'Prénom requis').max(50),
  lastName: z.string().min(2, 'Nom requis').max(50),
  phone: z.string().min(8, 'Téléphone invalide').max(20),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  idType: z.string().optional(),
  idNumber: z.string().optional(),
  notes: z.string().max(1000).optional(),
})

export const updateTenantSchema = createTenantSchema.partial()

export type CreateTenantInput = z.infer<typeof createTenantSchema>
export type UpdateTenantInput = z.infer<typeof updateTenantSchema>
