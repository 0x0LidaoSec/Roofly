import { useQuery } from '@tanstack/react-query'
import { TrendingUp, TrendingDown, Building2, Home, AlertCircle, BarChart3 } from 'lucide-react'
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
    queryFn: () => api.get('/api/dashboard/stats').then((r) => r.data),
  })

  if (isLoading) return (
    <div className="p-6 lg:p-8 space-y-6 animate-pulse max-w-7xl mx-auto">
      <div className="h-8 bg-gray-100 rounded-xl w-56" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}</div>
      <div className="h-64 bg-gray-100 rounded-2xl" />
    </div>
  )

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header">
        <h1 className="text-2xl font-bold text-gray-900">Rapports & Analyses</h1>
        <p className="text-sm text-gray-500 mt-0.5">Vue d'ensemble de votre portefeuille immobilier</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="dash-kpi bg-white rounded-2xl p-3 md:p-5 shadow-sm border border-gray-100 min-w-0">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-emerald-600" /></div>
          </div>
          <p className="text-base md:text-xl font-bold text-gray-900 truncate">{fmt(stats?.totalRevenue ?? 0)}</p>
          <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-1">Revenus totaux</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-3 md:p-5 shadow-sm border border-gray-100 min-w-0">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center"><TrendingDown className="w-5 h-5 text-red-500" /></div>
          </div>
          <p className="text-base md:text-xl font-bold text-gray-900 truncate">{fmt(stats?.totalExpenses ?? 0)}</p>
          <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-1">Charges totales</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-3 md:p-5 shadow-sm border border-gray-100 min-w-0">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><BarChart3 className="w-5 h-5 text-[#1E3A5F]" /></div>
          </div>
          <p className="text-base md:text-xl font-bold text-gray-900 truncate">{fmt(stats?.netIncome ?? 0)}</p>
          <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-1">Revenu net</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-3 md:p-5 shadow-sm border border-gray-100 min-w-0">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center"><Home className="w-5 h-5 text-amber-600" /></div>
          </div>
          <p className="text-base md:text-xl font-bold text-gray-900 truncate">{stats?.occupancyRate ?? 0}%</p>
          <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-1">Taux d'occupation</p>
        </div>
      </div>

      {/* Monthly table */}
      {stats?.revenueByMonth && stats.revenueByMonth.length > 0 && (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 md:px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Evolution mensuelle</h2>
            <p className="text-xs text-gray-400 mt-0.5">6 derniers mois</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="px-3 md:px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">Mois</th>
                  <th className="px-3 md:px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">Revenus</th>
                  <th className="px-3 md:px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">Charges</th>
                  <th className="px-3 md:px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.revenueByMonth.map((row) => {
                  const net = row.revenue - row.expenses
                  return (
                    <tr key={row.month} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-3 md:px-5 py-3 font-medium capitalize whitespace-nowrap">{row.month}</td>
                      <td className="px-3 md:px-5 py-3 text-emerald-600 font-medium whitespace-nowrap">{fmt(row.revenue)}</td>
                      <td className="px-3 md:px-5 py-3 text-red-500 whitespace-nowrap">{fmt(row.expenses)}</td>
                      <td className={`px-3 md:px-5 py-3 font-semibold whitespace-nowrap ${net >= 0 ? 'text-gray-900' : 'text-red-600'}`}>{fmt(net)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="dash-kpi bg-white rounded-2xl border border-gray-100 p-6 text-center" style={{ animationDelay: '0.35s' }}>
          <Building2 className="w-6 h-6 text-[#1E3A5F] mx-auto mb-2" />
          <p className="text-2xl font-bold text-[#1E3A5F]">{stats?.totalProperties ?? 0}</p>
          <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-1">Biens total</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl border border-gray-100 p-6 text-center" style={{ animationDelay: '0.4s' }}>
          <Home className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
          <p className="text-2xl font-bold text-emerald-600">{stats?.occupiedProperties ?? 0}</p>
          <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-1">Biens loues</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl border border-gray-100 p-6 text-center" style={{ animationDelay: '0.45s' }}>
          <AlertCircle className="w-6 h-6 mx-auto mb-2" style={{ color: (stats?.latePayments ?? 0) > 0 ? '#ef4444' : '#9ca3af' }} />
          <p className={`text-2xl font-bold ${(stats?.latePayments ?? 0) > 0 ? 'text-red-500' : 'text-gray-400'}`}>{stats?.latePayments ?? 0}</p>
          <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-1">Paiements en retard</p>
        </div>
      </div>
    </div>
  )
}
