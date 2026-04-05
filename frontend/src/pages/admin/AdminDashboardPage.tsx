import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Users, Home, Key, Building2, Banknote, CreditCard, AlertTriangle, Sparkles, ChevronRight, Settings, TrendingUp, PieChart } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { currencyService } from '../../services/currency.service'

interface AdminStats {
  totalUsers: number
  totalOwners: number
  totalTenants: number
  totalProperties: number
  totalRevenue: number
  activeSubscriptions: number
  pendingReports: number
  newUsersThisMonth: number
}

interface Analytics {
  revenueByMonth: Array<{ month: string; amount: number }>
  usersByMonth: Array<{ month: string; count: number }>
  planDistribution: Array<{ plan: string; count: number }>
}

const kpiConfig: Array<{ key: keyof AdminStats; label: string; icon: typeof Users; iconCls: string; isCurrency?: boolean }> = [
  { key: 'totalUsers', label: 'Utilisateurs', icon: Users, iconCls: 'bg-blue-50 text-blue-600' },
  { key: 'totalOwners', label: 'Propriétaires', icon: Home, iconCls: 'bg-[#1E3A5F]/8 text-[#1E3A5F]' },
  { key: 'totalTenants', label: 'Locataires', icon: Key, iconCls: 'bg-emerald-50 text-emerald-600' },
  { key: 'totalProperties', label: 'Biens', icon: Building2, iconCls: 'bg-violet-50 text-violet-600' },
  { key: 'totalRevenue', label: 'Revenus', icon: Banknote, iconCls: 'bg-amber-50 text-amber-600', isCurrency: true },
  { key: 'activeSubscriptions', label: 'Abonnements actifs', icon: CreditCard, iconCls: 'bg-[#F97316]/10 text-[#F97316]' },
  { key: 'pendingReports', label: 'Signalements', icon: AlertTriangle, iconCls: 'bg-red-50 text-red-500' },
  { key: 'newUsersThisMonth', label: 'Nouveaux ce mois', icon: Sparkles, iconCls: 'bg-teal-50 text-teal-600' },
]

const PLAN_COLORS: Record<string, string> = {
  FREE: '#94a3b8',
  STARTER: '#3b82f6',
  PRO: '#8b5cf6',
  BUSINESS: '#D4AF37',
}

const PLAN_LABELS: Record<string, string> = {
  FREE: 'Gratuit',
  STARTER: 'Starter',
  PRO: 'Pro',
  BUSINESS: 'Business',
}

const quickLinks = [
  { to: '/admin/users', label: 'Gérer les utilisateurs', icon: Users, iconCls: 'bg-blue-50 text-blue-600' },
  { to: '/admin/properties', label: 'Voir tous les biens', icon: Building2, iconCls: 'bg-violet-50 text-violet-600' },
  { to: '/admin/payments', label: 'Tous les paiements', icon: Banknote, iconCls: 'bg-emerald-50 text-emerald-600' },
  { to: '/admin/reports', label: 'Signalements', icon: AlertTriangle, iconCls: 'bg-red-50 text-red-500' },
  { to: '/admin/subscriptions', label: 'Abonnements', icon: CreditCard, iconCls: 'bg-[#F97316]/10 text-[#F97316]' },
  { to: '/admin/settings', label: 'Paramètres admin', icon: Settings, iconCls: 'bg-gray-100 text-gray-600' },
]

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: adminService.getStats,
    staleTime: 3 * 60 * 1000, // 3 minutes
  })

  const { data: analytics } = useQuery<Analytics>({
    queryKey: ['admin-analytics'],
    queryFn: adminService.getAnalytics,
    staleTime: 3 * 60 * 1000,
  })

  const maxRevenue = Math.max(...(analytics?.revenueByMonth.map((r) => r.amount) ?? [1]), 1)
  const maxUsers = Math.max(...(analytics?.usersByMonth.map((u) => u.count) ?? [1]), 1)
  const totalPlanUsers = analytics?.planDistribution.reduce((s, p) => s + p.count, 0) ?? 1

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-display text-3xl md:text-4xl text-gray-900 font-light">Panel administrateur</h1>
        <p className="text-sm text-gray-400 mt-2">Vue globale de la plateforme Roofly</p>
      </div>

      {/* ═══ KPI Grid ═══ */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[...Array(8)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpiConfig.map((k) => {
            const Icon = k.icon
            const raw = stats?.[k.key as keyof AdminStats] ?? 0
            const value = k.isCurrency ? currencyService.format(raw as number, 'EUR') : (raw as number).toLocaleString('fr-FR')
            return (
              <div key={k.key} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-xl ${k.iconCls} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xl font-bold text-gray-900">{value}</p>
                <p className="text-[10px] text-gray-400 tracking-[0.15em] uppercase mt-1">{k.label}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* ═══ Charts Row ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart — 2/3 width */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-[#1E3A5F]" />
            <h2 className="font-display text-lg text-gray-900 font-medium">Revenus mensuels</h2>
          </div>
          {analytics?.revenueByMonth.length ? (
            <div className="flex items-end gap-3 h-48">
              {analytics.revenueByMonth.map((r, i) => {
                const pct = Math.max(Math.round((r.amount / maxRevenue) * 100), 4)
                const isLast = i === analytics.revenueByMonth.length - 1
                return (
                  <div key={r.month} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-[10px] text-gray-400 font-medium">
                      {r.amount > 0 ? currencyService.format(r.amount, 'EUR') : '—'}
                    </span>
                    <div
                      className={`w-full rounded-xl transition-all ${isLast ? 'bg-[#1E3A5F]' : 'bg-[#1E3A5F]/15'}`}
                      style={{ height: `${pct}%` }}
                    />
                    <span className="text-[10px] text-gray-500 font-medium">{r.month}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-300 text-center py-16">Aucune donnée de revenus</p>
          )}
        </div>

        {/* Plan Distribution — 1/3 width */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <PieChart className="w-5 h-5 text-[#1E3A5F]" />
            <h2 className="font-display text-lg text-gray-900 font-medium">Plans</h2>
          </div>
          {analytics?.planDistribution.length ? (
            <div className="space-y-4">
              {/* Visual donut via SVG */}
              <svg viewBox="0 0 36 36" className="w-32 h-32 mx-auto">
                {(() => {
                  let offset = 0
                  return analytics.planDistribution.map((p) => {
                    const pct = (p.count / totalPlanUsers) * 100
                    const el = (
                      <circle
                        key={p.plan}
                        cx="18" cy="18" r="15.9"
                        fill="none"
                        stroke={PLAN_COLORS[p.plan] ?? '#e2e8f0'}
                        strokeWidth="3.5"
                        strokeDasharray={`${pct} ${100 - pct}`}
                        strokeDashoffset={-offset}
                        strokeLinecap="round"
                      />
                    )
                    offset += pct
                    return el
                  })
                })()}
                <text x="18" y="19" textAnchor="middle" className="fill-gray-900 text-[7px] font-bold">
                  {totalPlanUsers}
                </text>
                <text x="18" y="23" textAnchor="middle" className="fill-gray-400 text-[3px]">
                  utilisateurs
                </text>
              </svg>

              {/* Legend */}
              <div className="space-y-2">
                {analytics.planDistribution.map((p) => (
                  <div key={p.plan} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PLAN_COLORS[p.plan] ?? '#e2e8f0' }} />
                      <span className="text-sm text-gray-600">{PLAN_LABELS[p.plan] ?? p.plan}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900">{p.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-300 text-center py-16">Aucune donnée</p>
          )}
        </div>
      </div>

      {/* ═══ User Growth Chart ═══ */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-5 h-5 text-emerald-600" />
          <h2 className="font-display text-lg text-gray-900 font-medium">Inscriptions mensuelles</h2>
        </div>
        {analytics?.usersByMonth.length ? (
          <div className="flex items-end gap-3 h-36">
            {analytics.usersByMonth.map((u, i) => {
              const pct = Math.max(Math.round((u.count / maxUsers) * 100), 4)
              const isLast = i === analytics.usersByMonth.length - 1
              return (
                <div key={u.month} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-[10px] text-gray-400 font-medium">{u.count}</span>
                  <div
                    className={`w-full rounded-xl transition-all ${isLast ? 'bg-emerald-500' : 'bg-emerald-500/15'}`}
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-[10px] text-gray-500 font-medium">{u.month}</span>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-300 text-center py-10">Aucune donnée</p>
        )}
      </div>

      {/* ═══ Quick Links ═══ */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {quickLinks.map((link) => {
          const Icon = link.icon
          return (
            <Link key={link.to} to={link.to} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all group">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${link.iconCls} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors flex-1">{link.label}</span>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
