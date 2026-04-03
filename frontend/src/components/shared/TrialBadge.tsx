import { usePlan } from '../../hooks/usePlan'

export function TrialBadge() {
  const { isTrialActive, trialPlan, daysLeft } = usePlan()

  if (!isTrialActive || !trialPlan) return null

  return (
    <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 text-xs font-semibold px-2.5 py-1 rounded-full">
      🎁 Trial {trialPlan} · {daysLeft} jour{daysLeft > 1 ? 's' : ''} restant{daysLeft > 1 ? 's' : ''}
    </span>
  )
}
