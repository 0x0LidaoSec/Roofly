import { useMemo } from 'react'
import { useAuthStore } from '../store/authStore'
import type { Plan } from '../types'

const PLAN_ORDER: Plan[] = ['FREE', 'STARTER', 'PRO', 'BUSINESS']

// Retourne le plan effectif (trial ou plan réel) et les métadonnées associées
export function usePlan() {
  const user = useAuthStore((state) => state.user)

  return useMemo(() => {
    if (!user) {
      return {
        effectivePlan: 'FREE' as Plan,
        isTrialActive: false,
        daysLeft: 0,
        trialPlan: null,
        planRank: 0,
      }
    }

    const now = new Date()
    const trialActive =
      !!user.trialPlan &&
      !!user.trialEndsAt &&
      new Date(user.trialEndsAt) > now

    const effectivePlan: Plan = trialActive && user.trialPlan
      ? user.trialPlan
      : user.plan

    const daysLeft = trialActive && user.trialEndsAt
      ? Math.ceil((new Date(user.trialEndsAt).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      : 0

    return {
      effectivePlan,
      isTrialActive: trialActive,
      daysLeft,
      trialPlan: user.trialPlan as Plan | null,
      planRank: PLAN_ORDER.indexOf(effectivePlan),
    }
  }, [user])
}
