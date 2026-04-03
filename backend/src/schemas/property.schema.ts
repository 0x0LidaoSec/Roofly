import { z } from 'zod'

export const createPropertySchema = z.object({
  name: z.string().min(2, 'Nom requis').max(100),
  type: z.enum(['HOUSE', 'APARTMENT', 'COMMERCIAL', 'LAND', 'STUDIO', 'VILLA']),
  address: z.string().min(5, 'Adresse requise'),
  city: z.string().min(2, 'Ville requise'),
  country: z.string().min(2, 'Pays requis'),
  currency: z.string().default('XOF'),
  rentAmount: z.number().positive('Le loyer doit être positif'),
  surface: z.number().positive().optional(),
  rooms: z.number().int().positive().optional(),
  bathrooms: z.number().int().positive().optional(),
  description: z.string().max(2000).optional(),
  photos: z.array(z.string().url()).default([]),
  amenities: z.array(z.string()).default([]),
})

export const updatePropertySchema = createPropertySchema.partial()

export type CreatePropertyInput = z.infer<typeof createPropertySchema>
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>
