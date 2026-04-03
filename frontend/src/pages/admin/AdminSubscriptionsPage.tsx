import { useQuery } from '@tanstack/react-query'
import { CreditCard } from 'lucide-react'
import { adminService } from '../../services/admin.service'

const PLAN_CFG: Record<string, { cls: string }> = {
  FREE: { cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  STARTER: { cls: 'bg-blue-50 text-blue-700 border-blue-100' },
  PRO: { cls: 'bg-[#F97316]/10 text-[#F97316] border-[#F97316]/20' },
  BUSINESS: { cls: 'bg-[#1E3A5F] text-white border-[#1E3A5F]' },
}

export default function AdminSubscriptionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: adminService.getSubscriptions,
  })

  const history = data?.planHistory ?? data ?? []

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Historique des abonnements</h1>
        <p className="text-sm text-gray-500 mt-0.5">{history.length} changement{history.length > 1 ? 's' : ''}</p>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : history.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <CreditCard className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">Aucun historique</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[500px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Utilisateur</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Plan precedent</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Nouveau plan</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Date</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {history.map((h: {
                  id: string; previousPlan: string; newPlan: string; changedAt: string; note: string | null;
                  user?: { firstName: string; lastName: string; email: string }
                }) => {
                  const prevCfg = PLAN_CFG[h.previousPlan]
                  const newCfg = PLAN_CFG[h.newPlan]
                  return (
                    <tr key={h.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#1F2937]/8 text-[#1F2937] flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                            {h.user?.firstName?.[0]}{h.user?.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-xs">{h.user ? `${h.user.firstName} ${h.user.lastName}` : '—'}</p>
                            <p className="text-[10px] text-gray-400">{h.user?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${prevCfg?.cls ?? 'bg-gray-100'}`}>{h.previousPlan}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${newCfg?.cls ?? 'bg-gray-100'}`}>{h.newPlan}</span>
                      </td>
                      <td className="px-5 py-3.5 hidden md:table-cell text-gray-500 text-xs">{new Date(h.changedAt).toLocaleDateString('fr-FR')}</td>
                      <td className="px-5 py-3.5 hidden md:table-cell text-gray-400 text-xs">{h.note ?? '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
