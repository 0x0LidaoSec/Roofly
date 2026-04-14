import { useQuery } from '@tanstack/react-query'
import { CreditCard, Clock, AlertCircle, Banknote } from 'lucide-react'
import api from '../../services/api'
import { useCurrencyStore } from '../../store/currencyStore'
import { currencyService } from '../../services/currency.service'
import type { Payment } from '../../types'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Paye', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700 border-red-100' },
  FAILED: { label: 'Echoue', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export default function TenantPaymentsPage() {
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const { data: payments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ['tenant-payments'],
    queryFn: () => api.get('/api/tenant/payments').then((r) => r.data),
  })

  const paid = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)
  const pendingCount = payments.filter((p) => p.status === 'PENDING').length
  const lateCount = payments.filter((p) => p.status === 'LATE').length

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <h1 className="dash-header text-2xl font-bold text-gray-900">Mes paiements</h1>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="dash-kpi bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3">
            <CreditCard className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-lg font-bold text-gray-900">{fmt(paid)}</p>
          <p className="text-[10px] text-gray-400 tracking-[0.15em] uppercase mt-1">Total paye</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-lg font-bold text-gray-900">{pendingCount}</p>
          <p className="text-[10px] text-gray-400 tracking-[0.15em] uppercase mt-1">En attente</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center mb-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
          </div>
          <p className={`text-lg font-bold ${lateCount > 0 ? 'text-red-500' : 'text-gray-900'}`}>{lateCount}</p>
          <p className="text-[10px] text-gray-400 tracking-[0.15em] uppercase mt-1">En retard</p>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : payments.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Banknote className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">Aucun paiement enregistre</p>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Mois</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Montant</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Echeance</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map((p) => {
                const cfg = STATUS_CFG[p.status]
                return (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 font-medium text-gray-900">{p.month}</td>
                    <td className="px-5 py-3.5 font-semibold">{fmt(p.amount)}</td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-gray-500">{new Date(p.dueDate).toLocaleDateString('fr-FR')}</td>
                    <td className="px-5 py-3.5"><span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${cfg?.cls}`}>{cfg?.label ?? p.status}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
