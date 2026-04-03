import { useQuery } from '@tanstack/react-query'
import api from '../../../services/api'
import { currencyService } from '../../../services/currency.service'
import { useCurrencyStore } from '../../../store/currencyStore'

interface ReportStats {
  totalRevenue: number
  totalExpenses: number
  netIncome: number
  occupancyRate: number
  totalProperties: number
  occupiedProperties: number
  latePayments: number
  revenueByMonth: Array<{ month: string; revenue: number; expenses: number }>
}

export default function ReportsPage() {
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const { data: stats, isLoading } = useQuery<ReportStats>({
    queryKey: ['owner-report-stats'],
    queryFn: () => api.get('/dashboard/stats').then((r) => r.data),
  })

  if (isLoading) return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-8 bg-gray-100 rounded w-48" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
      </div>
    </div>
  )

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Rapports & Analyses</h1>
        <p className="text-sm text-gray-500 mt-1">Vue d'ensemble de votre portefeuille immobilier</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-green-500">
          <p className="text-xs text-gray-500">Revenus totaux</p>
          <p className="text-xl font-bold text-gray-900">{fmt(stats?.totalRevenue ?? 0)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-red-400">
          <p className="text-xs text-gray-500">Charges totales</p>
          <p className="text-xl font-bold text-gray-900">{fmt(stats?.totalExpenses ?? 0)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-[#1E3A5F]">
          <p className="text-xs text-gray-500">Revenu net</p>
          <p className="text-xl font-bold text-gray-900">{fmt(stats?.netIncome ?? 0)}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border-l-4 border-yellow-400">
          <p className="text-xs text-gray-500">Taux d'occupation</p>
          <p className="text-xl font-bold text-gray-900">{stats?.occupancyRate ?? 0}%</p>
        </div>
      </div>

      {/* Tableau mensuel */}
      {stats?.revenueByMonth && stats.revenueByMonth.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Évolution mensuelle (6 derniers mois)</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Mois</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Revenus</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Charges</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stats.revenueByMonth.map((row) => (
                <tr key={row.month} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium capitalize">{row.month}</td>
                  <td className="px-4 py-3 text-green-600 font-medium">{fmt(row.revenue)}</td>
                  <td className="px-4 py-3 text-red-500">{fmt(row.expenses)}</td>
                  <td className="px-4 py-3 font-semibold">{fmt(row.revenue - row.expenses)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Résumé logements */}
      <div className="bg-white rounded-xl shadow-sm p-5 grid grid-cols-3 gap-4 text-center text-sm">
        <div>
          <p className="text-2xl font-bold text-[#1E3A5F]">{stats?.totalProperties ?? 0}</p>
          <p className="text-gray-500 text-xs mt-1">Biens total</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-green-600">{stats?.occupiedProperties ?? 0}</p>
          <p className="text-gray-500 text-xs mt-1">Biens loués</p>
        </div>
        <div>
          <p className={`text-2xl font-bold ${(stats?.latePayments ?? 0) > 0 ? 'text-red-500' : 'text-gray-400'}`}>{stats?.latePayments ?? 0}</p>
          <p className="text-gray-500 text-xs mt-1">Paiements en retard</p>
        </div>
      </div>
    </div>
  )
}
