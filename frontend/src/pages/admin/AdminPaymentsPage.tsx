import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Banknote } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { currencyService } from '../../services/currency.service'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Paye', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700 border-red-100' },
  FAILED: { label: 'Echoue', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-payments', status],
    queryFn: () => adminService.getAllPayments({ status: status || undefined }),
  })

  const payments = data?.payments ?? data ?? []

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paiements</h1>
          <p className="text-sm text-gray-500 mt-0.5">{payments.length} paiement{payments.length > 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="dash-actions flex gap-2 flex-wrap">
        {([['', 'Tous'], ['PENDING', 'En attente'], ['PAID', 'Payes'], ['LATE', 'En retard'], ['FAILED', 'Echoues']] as [string, string][]).map(([val, label]) => (
          <button key={val} onClick={() => setStatus(val)} className={`px-4 py-2.5 text-xs rounded-xl font-medium transition-all ${status === val ? 'bg-[#1F2937] text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : payments.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Banknote className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">Aucun paiement</p>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Mois</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Locataire</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Bien</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Montant</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Echeance</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.map((p: {
                  id: string; month: string; amount: number; currency: string; dueDate: string; status: string;
                  lease?: { tenant?: { firstName: string; lastName: string }; property?: { name: string } }
                }) => {
                  const cfg = STATUS_CFG[p.status]
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5 font-medium text-gray-900">{p.month}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#1F2937]/8 text-[#1F2937] flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                            {p.lease?.tenant?.firstName?.[0]}{p.lease?.tenant?.lastName?.[0]}
                          </div>
                          <span className="text-gray-700 text-xs">{p.lease?.tenant ? `${p.lease.tenant.firstName} ${p.lease.tenant.lastName}` : '—'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 hidden md:table-cell text-gray-500 text-xs">{p.lease?.property?.name ?? '—'}</td>
                      <td className="px-5 py-3.5 font-semibold">{currencyService.format(p.amount, p.currency)}</td>
                      <td className="px-5 py-3.5 hidden md:table-cell text-gray-500 text-xs">{new Date(p.dueDate).toLocaleDateString('fr-FR')}</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${cfg?.cls}`}>{cfg?.label ?? p.status}</span>
                      </td>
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
