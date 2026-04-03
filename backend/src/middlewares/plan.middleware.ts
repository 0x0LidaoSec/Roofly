import { Request, Response, NextFunction } from 'express'
import { getEffectivePlan, PLAN_LIMITS, PlanKey } from '../lib/plans'

type PlanFeature = keyof typeof PLAN_LIMITS.FREE

// Vérifie qu'une fonctionnalité booléenne est disponible dans le plan effectif
export function requirePlanFeature(feature: PlanFeature) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Non authentifié' })
      return
    }

    const effectivePlan = getEffectivePlan({
      plan: req.user.plan as PlanKey,
      trialPlan: req.user.trialPlan as PlanKey | null,
      trialEndsAt: req.user.trialEndsAt,
    })

    const limits = PLAN_LIMITS[effectivePlan]
    const featureValue = limits[feature]

    if (featureValue === false) {
      // Trouver le plan minimal qui offre cette fonctionnalité
      const upgradePlan = findUpgradePlan(feature)
      res.status(403).json({
        error: `Passez au plan ${upgradePlan} pour accéder à cette fonctionnalité`,
        requiredPlan: upgradePlan,
      })
      return
    }

    next()
  }
}

// Cherche le plan minimal qui active une fonctionnalité
function findUpgradePlan(feature: PlanFeature): string {
  const plans: PlanKey[] = ['STARTER', 'PRO', 'BUSINESS']
  for (const plan of plans) {
    if (PLAN_LIMITS[plan][feature] !== false) return plan
  }
  return 'BUSINESS'
}
