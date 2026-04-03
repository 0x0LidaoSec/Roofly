// Enums définis en dur — synchronisés avec prisma/schema.prisma
export type Role = 'TENANT' | 'OWNER' | 'ADMIN'
export type Plan = 'FREE' | 'STARTER' | 'PRO' | 'BUSINESS'
export type PlanSource = 'SELF_PAID' | 'ADMIN_GRANTED' | 'TRIAL'
export type OwnerType = 'INDIVIDUAL' | 'AGENCY'

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: Role
  plan: Plan
  planSource: PlanSource
  trialPlan: Plan | null
  trialEndsAt: Date | null
  isActive: boolean
  country: string
  currency: string
  ownerType: OwnerType | null
  emailVerified: boolean
  avatarUrl: string | null
  createdAt: Date
}

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
