import { z } from 'zod'

export const updateUserRoleSchema = z.object({
  role: z.enum(['TENANT', 'OWNER', 'ADMIN']),
})

export const updateUserPlanSchema = z.object({
  plan: z.enum(['FREE', 'STARTER', 'PRO', 'BUSINESS']),
  note: z.string().max(500).optional(),
})

export const activateTrialSchema = z.object({
  trialPlan: z.enum(['STARTER', 'PRO', 'BUSINESS']),
  trialDays: z.number().int().min(1).max(365),
  note: z.string().max(500).optional(),
  forceOverride: z.boolean().default(false),
})

export const updateReportStatusSchema = z.object({
  status: z.enum(['PENDING', 'REVIEWED', 'RESOLVED', 'DISMISSED']),
  adminNote: z.string().max(1000).optional(),
})

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>
export type UpdateUserPlanInput = z.infer<typeof updateUserPlanSchema>
export type ActivateTrialInput = z.infer<typeof activateTrialSchema>
export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>
