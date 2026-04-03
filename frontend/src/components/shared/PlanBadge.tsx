import { usePlan } from '../../hooks/usePlan'
import { cn } from '../../lib/utils'

const PLAN_COLORS: Record<string, string> = {
  FREE: 'bg-gray-100 text-gray-600',
  STARTER: 'bg-blue-100 text-blue-700',
  PRO: 'bg-purple-100 text-purple-700',
  BUSINESS: 'bg-yellow-100 text-yellow-700',
}

export function PlanBadge() {
  const { effectivePlan } = usePlan()

  return (
    <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', PLAN_COLORS[effectivePlan] ?? PLAN_COLORS.FREE)}>
      {effectivePlan}
    </span>
  )
}
