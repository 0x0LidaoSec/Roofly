import { z } from 'zod'

export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),
  firstName: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères').max(50),
  lastName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(50),
  phone: z.string().min(8, 'Numéro de téléphone invalide').max(20),
  country: z.string().min(2, 'Pays requis'),
  role: z.enum(['OWNER', 'TENANT']),
  ownerType: z.enum(['INDIVIDUAL', 'AGENCY']).optional(),
})

export type RegisterInput = z.infer<typeof registerSchema>

export const forgotPasswordSchema = z.object({
  email: z.string().email('Email invalide'),
})
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z.object({
  email: z.string().email('Email invalide'),
  code: z.string().regex(/^\d{6}$/, 'Code invalide (6 chiffres)'),
  newPassword: z
    .string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre'),
})
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>

export const verifyResetCodeSchema = z.object({
  email: z.string().email('Email invalide'),
  code: z.string().regex(/^\d{6}$/, 'Code invalide (6 chiffres)'),
})
export type VerifyResetCodeInput = z.infer<typeof verifyResetCodeSchema>

export const verifyEmailSchema = z.object({
  token: z.string().min(10, 'Token invalide'),
})
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>

export const resendVerificationSchema = z.object({
  email: z.string().email('Email invalide'),
})
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>
