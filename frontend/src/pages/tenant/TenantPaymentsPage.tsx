import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'
import { useCurrencyStore } from '../../store/currencyStore'
import { currencyService } from '../../services/currency.service'
import type { Payment } from '../../types'

const STATUS_LABELS: Record<string, string> = { PAID: 'Payé', PENDING: 'En attente', LATE: 'En retard', FAILED: 'Échoué' }
const STATUS_COLORS: Record<string, string> = { PAID: 'bg-green-100 text-green-700', PENDING: 'bg-yellow-100 text-yellow-700', LATE: 'bg-red-100 text-red-700', FAILED: 'bg-gray-100 text-gray-600' }

export default function TenantPaymentsPage() {
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const { data: payments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ['tenant-payments'],
    queryFn: () => api.get('/tenant/payments').then((r) => r.data),
  })

  const paid = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)
  const late = payments.filter((p) => p.status === 'LATE').length

  return (
    <div className="p-4 md:p-6 space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Mes paiements</h1>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-green-500">
          <p className="text-xs text-gray-500">Total payé</p>
          <p className="font-bold text-lg">{fmt(paid)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-yellow-400">
          <p className="text-xs text-gray-500">En attente</p>
          <p className="font-bold text-lg">{payments.filter((p) => p.status === 'PENDING').length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-red-500">
          <p className="text-xs text-gray-500">En retard</p>
          <p className={`font-bold text-lg ${late > 0 ? 'text-red-600' : ''}`}>{late}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}</div>
      ) : payments.length === 0 ? (
        <div className="text-center py-12"><p className="text-gray-400">Aucun paiement enregistré</p></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Mois</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Montant</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Échéance</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{p.month}</td>
                  <td className="px-4 py-3 font-semibold">{fmt(p.amount)}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500">{new Date(p.dueDate).toLocaleDateString('fr-FR')}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[p.status]}`}>{STATUS_LABELS[p.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
