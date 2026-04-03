import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { TrendingUp, TrendingDown, Building2, Users, Banknote, AlertCircle, Plus, UserPlus, FileText, CreditCard } from 'lucide-react'
import api from '../../services/api'
import { useAuthStore } from '../../store/authStore'
import { useCurrencyStore } from '../../store/currencyStore'
import { currencyService } from '../../services/currency.service'
import { cn } from '../../lib/utils'

interface DashboardStats {
  properties: { total: number; rented: number; occupancyRate: number }
  tenants: { total: number }
  revenue: { current: number; previous: number; growth: number }
  payments: { pending: number; late: number }
  recentPayments: Array<{
    id: string; amount: number; currency: string; month: string; status: string
    tenant: { firstName: string; lastName: string }
    lease: { property: { name: string } }
  }>
  revenueChart: Array<{ month: string; amount: number }>
}

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Payé', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border border-amber-100' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700 border border-red-100' },
  FAILED: { label: 'Échoué', cls: 'bg-gray-100 text-gray-600' },
}

function KpiCard({ label, value, sub, trend, icon: Icon, iconBg }: {
  label: string; value: string | number; sub?: string; trend?: number; icon: React.ElementType; iconBg: string
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', iconBg)}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <div className={cn('flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full',
            trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600')}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900 tracking-tight">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

function SkeletonDashboard() {
  return (
    <div className="p-4 md:p-6 space-y-6 animate-pulse">
      <div className="h-8 bg-gray-100 rounded-xl w-56" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-gray-100 rounded-2xl" />)}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="h-48 bg-gray-100 rounded-2xl" />
        <div className="h-48 bg-gray-100 rounded-2xl" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const currency = useCurrencyStore((s) => s.currency)

  const { data, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard').then((r) => r.data),
  })

  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return <SkeletonDashboard />
  if (!data) return null

  const maxChart = Math.max(...(data.revenueChart.map((x) => x.amount)), 1)

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bonjour, {user?.firstName} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Vue d'ensemble de votre portefeuille</p>
        </div>
        <Link
          to="/properties/new"
          className="flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-[#152d4a] transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Ajouter un bien
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          label="Biens immobiliers"
          value={data.properties.total}
          sub={`${data.properties.rented} loués · ${data.properties.occupancyRate}% occupé`}
          icon={Building2}
          iconBg="bg-blue-50 text-blue-600"
        />
        <KpiCard
          label="Locataires actifs"
          value={data.tenants.total}
          icon={Users}
          iconBg="bg-violet-50 text-violet-600"
        />
        <KpiCard
          label="Revenus du mois"
          value={fmt(data.revenue.current)}
          trend={data.revenue.growth}
          sub="vs. mois précédent"
          icon={Banknote}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <KpiCard
          label="Paiements en retard"
          value={data.payments.late}
          sub={`${data.payments.pending} en attente`}
          icon={AlertCircle}
          iconBg={data.payments.late > 0 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-400'}
        />
      </div>

      {/* Charts + Recent */}
      <div className="grid md:grid-cols-2 gap-5">
        {/* Revenue chart */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-gray-900">Revenus</h2>
              <p className="text-xs text-gray-400 mt-0.5">6 derniers mois</p>
            </div>
            <span className="text-sm font-bold text-gray-900">{fmt(data.revenue.current)}</span>
          </div>
          {data.revenueChart.length === 0 ? (
            <div className="h-32 flex items-center justify-center">
              <p className="text-gray-400 text-sm">Aucune donnée disponible</p>
            </div>
          ) : (
            <div className="flex items-end gap-2 h-36">
              {data.revenueChart.map((r) => {
                const pct = Math.max(Math.round((r.amount / maxChart) * 100), 4)
                return (
                  <div key={r.month} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full relative group">
                      <div
                        className="w-full bg-[#1E3A5F] rounded-lg opacity-80 hover:opacity-100 transition-all cursor-pointer"
                        style={{ height: `${(pct / 100) * 128}px` }}
                      />
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        {fmt(r.amount)}
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium">{r.month.slice(5)}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent payments */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-gray-900">Paiements récents</h2>
              <p className="text-xs text-gray-400 mt-0.5">{data.recentPayments.length} opérations</p>
            </div>
            <Link to="/payments" className="text-xs font-semibold text-[#F97316] hover:underline">
              Voir tout →
            </Link>
          </div>
          {data.recentPayments.length === 0 ? (
            <div className="flex-1 flex items-center justify-center py-8">
              <p className="text-gray-400 text-sm">Aucun paiement enregistré</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentPayments.map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#1E3A5F]/10 text-[#1E3A5F] flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {p.tenant.firstName[0]}{p.tenant.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {p.tenant.firstName} {p.tenant.lastName}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{p.lease.property.name} · {p.month}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900">{fmt(p.amount)}</p>
                    <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-medium', STATUS_CONFIG[p.status]?.cls)}>
                      {STATUS_CONFIG[p.status]?.label ?? p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Actions rapides</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { to: '/properties/new', label: 'Ajouter un bien', icon: Building2, color: 'text-blue-600 bg-blue-50' },
            { to: '/tenants/new', label: 'Nouveau locataire', icon: UserPlus, color: 'text-violet-600 bg-violet-50' },
            { to: '/leases/new', label: 'Créer un bail', icon: FileText, color: 'text-amber-600 bg-amber-50' },
            { to: '/payments', label: 'Gérer les paiements', icon: CreditCard, color: 'text-emerald-600 bg-emerald-50' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md border border-gray-100 flex items-center gap-3 transition-all group"
              >
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110', item.color)}>
                  <Icon className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
                </div>
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
