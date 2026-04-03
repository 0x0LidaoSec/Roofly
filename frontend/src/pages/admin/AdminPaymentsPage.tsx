import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service'
import { currencyService } from '../../services/currency.service'

const STATUS_LABELS: Record<string, string> = { PAID: 'Payé', PENDING: 'En attente', LATE: 'En retard', FAILED: 'Échoué' }
const STATUS_COLORS: Record<string, string> = { PAID: 'bg-green-100 text-green-700', PENDING: 'bg-yellow-100 text-yellow-700', LATE: 'bg-red-100 text-red-700', FAILED: 'bg-gray-100 text-gray-500' }

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-payments', status],
    queryFn: () => adminService.getAllPayments({ status: status || undefined }),
  })

  const payments = data?.payments ?? data ?? []

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-2xl font-bold text-gray-900">Paiements</h1>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none">
          <option value="">Tous statuts</option>
          <option value="PAID">Payé</option>
          <option value="PENDING">En attente</option>
          <option value="LATE">En retard</option>
          <option value="FAILED">Échoué</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-2 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Mois</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Locataire</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Bien</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Montant</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Échéance</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map((p: {
                id: string; month: string; amount: number; currency: string; dueDate: string; status: string;
                lease?: { tenant?: { firstName: string; lastName: string }; property?: { name: string } }
              }) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{p.month}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {p.lease?.tenant ? `${p.lease.tenant.firstName} ${p.lease.tenant.lastName}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.lease?.property?.name ?? '—'}</td>
                  <td className="px-4 py-3 font-semibold">{currencyService.format(p.amount, p.currency)}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(p.dueDate).toLocaleDateString('fr-FR')}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[p.status] ?? 'bg-gray-100'}`}>{STATUS_LABELS[p.status] ?? p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {payments.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">Aucun paiement</p>}
        </div>
      )}
    </div>
  )
}
