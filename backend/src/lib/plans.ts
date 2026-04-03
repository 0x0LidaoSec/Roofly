export const PLAN_LIMITS = {
  FREE: {
    maxProperties: 2,
    maxCollaborators: 1,
    csvExport: false,
    pdfReports: false,
    advancedAnalytics: false,
    marketplacePromotion: false,
    featuredAgency: false,
    apiAccess: false,
    customDomain: false,
    trialAvailable: false,
    price: { monthly: 0, originalMonthly: 0, currency: 'XOF' },
  },
  STARTER: {
    maxProperties: 10,
    maxCollaborators: 1,
    csvExport: true,
    pdfReports: true,
    advancedAnalytics: false,
    marketplacePromotion: true,
    featuredAgency: false,
    apiAccess: false,
    customDomain: false,
    trialAvailable: true,
    trialDays: 7,
    price: { monthly: 15000, originalMonthly: 25000, currency: 'XOF' },
  },
  PRO: {
    maxProperties: 30,
    maxCollaborators: 2,
    csvExport: true,
    pdfReports: true,
    advancedAnalytics: true,
    marketplacePromotion: true,
    featuredAgency: false,
    apiAccess: false,
    customDomain: false,
    trialAvailable: true,
    trialDays: 7,
    price: { monthly: 25000, originalMonthly: 42000, currency: 'XOF' },
  },
  BUSINESS: {
    maxProperties: Infinity,
    maxCollaborators: Infinity,
    csvExport: true,
    pdfReports: true,
    advancedAnalytics: true,
    marketplacePromotion: true,
    featuredAgency: true,
    apiAccess: true,
    customDomain: true,
    trialAvailable: false,
    price: { monthly: 45000, originalMonthly: 75000, currency: 'XOF' },
  },
} as const

export type PlanKey = keyof typeof PLAN_LIMITS

// Retourne le plan effectif en tenant compte du trial actif
export function getEffectivePlan(user: {
  plan: PlanKey
  trialPlan: PlanKey | null
  trialEndsAt: Date | null
}): PlanKey {
  if (user.trialPlan && user.trialEndsAt && new Date(user.trialEndsAt) > new Date()) {
    return user.trialPlan
  }
  return user.plan
}
