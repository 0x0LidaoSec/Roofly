import { useQuery } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service'

const PLAN_COLORS: Record<string, string> = { FREE: 'bg-gray-100 text-gray-600', STARTER: 'bg-blue-100 text-blue-700', PRO: 'bg-orange-100 text-[#F97316]', BUSINESS: 'bg-[#1E3A5F] text-white' }

export default function AdminSubscriptionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-subscriptions'],
    queryFn: adminService.getSubscriptions,
  })

  const history = data?.planHistory ?? data ?? []

  return (
    <div className="p-4 md:p-6 space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Historique des abonnements</h1>

      {isLoading ? (
        <div className="space-y-2 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[500px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Utilisateur</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Plan précédent</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Nouveau plan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {history.map((h: {
                id: string; previousPlan: string; newPlan: string; changedAt: string; note: string | null;
                user?: { firstName: string; lastName: string; email: string }
              }) => (
                <tr key={h.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{h.user ? `${h.user.firstName} ${h.user.lastName}` : '—'}</p>
                    <p className="text-xs text-gray-400">{h.user?.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${PLAN_COLORS[h.previousPlan] ?? 'bg-gray-100'}`}>{h.previousPlan}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${PLAN_COLORS[h.newPlan] ?? 'bg-gray-100'}`}>{h.newPlan}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{new Date(h.changedAt).toLocaleDateString('fr-FR')}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{h.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {history.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">Aucun historique</p>}
        </div>
      )}
    </div>
  )
}
