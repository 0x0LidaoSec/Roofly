import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Users, Home, Key, Building2, Banknote, CreditCard, AlertTriangle, Sparkles, ChevronRight, Settings, TrendingUp, PieChart, BarChart3, Activity } from 'lucide-react'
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

// Données de démo pour un dashboard toujours rempli
const DEMO_STATS: AdminStats = {
  totalUsers: 847,
  totalOwners: 312,
  totalTenants: 489,
  totalProperties: 1243,
  totalRevenue: 28500000,
  activeSubscriptions: 156,
  pendingReports: 7,
  newUsersThisMonth: 64,
}

const DEMO_ANALYTICS: Analytics = {
  revenueByMonth: [
    { month: 'Jan', amount: 3200000 },
    { month: 'Fév', amount: 3800000 },
    { month: 'Mar', amount: 4100000 },
    { month: 'Avr', amount: 4600000 },
    { month: 'Mai', amount: 5200000 },
    { month: 'Jun', amount: 5800000 },
  ],
  usersByMonth: [
    { month: 'Jan', count: 42 },
    { month: 'Fév', count: 58 },
    { month: 'Mar', count: 51 },
    { month: 'Avr', count: 73 },
    { month: 'Mai', count: 89 },
    { month: 'Jun', count: 64 },
  ],
  planDistribution: [
    { plan: 'FREE', count: 412 },
    { plan: 'STARTER', count: 198 },
    { plan: 'PRO', count: 156 },
    { plan: 'BUSINESS', count: 81 },
  ],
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
  const { data: rawStats, isLoading } = useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: adminService.getStats,
    staleTime: 3 * 60 * 1000,
  })

  const { data: rawAnalytics } = useQuery<Analytics>({
    queryKey: ['admin-analytics'],
    queryFn: adminService.getAnalytics,
    staleTime: 3 * 60 * 1000,
  })

  // Fallback sur démo si les données sont vides
  const stats = rawStats?.totalUsers ? rawStats : DEMO_STATS
  const analytics = rawAnalytics?.revenueByMonth?.length ? rawAnalytics : DEMO_ANALYTICS
  const isDemo = !rawStats?.totalUsers

  const maxRevenue = Math.max(...analytics.revenueByMonth.map((r) => r.amount), 1)
  const maxUsers = Math.max(...analytics.usersByMonth.map((u) => u.count), 1)
  const totalPlanUsers = analytics.planDistribution.reduce((s, p) => s + p.count, 0) || 1

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">

      {/* ═══ Header ═══ */}
      <div className="dash-header flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-[0.15em]">Système opérationnel</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl text-gray-900 font-light">Panel administrateur</h1>
          <p className="text-sm text-gray-400 mt-2">Vue globale de la plateforme Roofly</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-[#1E3A5F]/5 rounded-xl text-xs font-medium text-[#1E3A5F]">
            <Activity className="w-3.5 h-3.5" />
            {stats.totalUsers.toLocaleString('fr-FR')} utilisateurs
          </div>
        </div>
      </div>

      {/* Demo banner */}
      {isDemo && (
        <div className="flex items-center gap-3 px-5 py-3 bg-[#D4AF37]/8 border border-[#D4AF37]/20 rounded-xl text-sm text-[#1E3A5F] fade-up">
          <Sparkles className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
          <span>Aperçu avec données de démonstration. Les vraies statistiques s'afficheront quand la plateforme sera alimentée.</span>
        </div>
      )}

      {/* ═══ KPI Grid ═══ */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[...Array(8)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpiConfig.map((k) => {
            const Icon = k.icon
            const raw = stats[k.key] ?? 0
            const value = k.isCurrency ? currencyService.format(raw as number, 'EUR') : (raw as number).toLocaleString('fr-FR')
            return (
              <div key={k.key} className="dash-kpi group bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-default overflow-hidden relative">
                <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-0 group-hover:opacity-[0.06] transition-opacity duration-500 blur-2xl bg-current" />
                <div className={`w-10 h-10 rounded-xl ${k.iconCls} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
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
        <div className="dash-chart lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#1E3A5F]/8 flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-[#1E3A5F]" />
              </div>
              <div>
                <h2 className="font-display text-lg text-gray-900 font-medium">Revenus mensuels</h2>
                <p className="text-[11px] text-gray-400">6 derniers mois</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display text-xl font-medium text-gray-900">
                {currencyService.format(analytics.revenueByMonth[analytics.revenueByMonth.length - 1]?.amount ?? 0, 'EUR')}
              </p>
              <p className="text-[11px] text-emerald-600 font-medium">dernier mois</p>
            </div>
          </div>
          <div className="flex items-end gap-3 h-48">
            {analytics.revenueByMonth.map((r, i) => {
              const pct = Math.max(Math.round((r.amount / maxRevenue) * 100), 4)
              const isLast = i === analytics.revenueByMonth.length - 1
              return (
                <div key={r.month} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-[10px] text-gray-400 font-medium">
                    {r.amount > 0 ? currencyService.format(r.amount, 'EUR') : '—'}
                  </span>
                  <div className="w-full relative group">
                    <div
                      className={`dash-bar w-full rounded-xl transition-all cursor-pointer hover:opacity-80 ${isLast ? 'bg-gradient-to-t from-[#1E3A5F] to-[#2a5080]' : 'bg-[#1E3A5F]/15 hover:bg-[#1E3A5F]/25'}`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-medium ${isLast ? 'text-[#1E3A5F] font-semibold' : 'text-gray-500'}`}>{r.month}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Plan Distribution — 1/3 width */}
        <div className="dash-panel bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-lg bg-violet-50 flex items-center justify-center">
              <PieChart className="w-4 h-4 text-violet-600" />
            </div>
            <h2 className="font-display text-lg text-gray-900 font-medium">Plans</h2>
          </div>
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
                      className="dash-ring"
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
            <div className="space-y-2.5">
              {analytics.planDistribution.map((p) => {
                const pct = Math.round((p.count / totalPlanUsers) * 100)
                return (
                  <div key={p.plan} className="group">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full transition-transform group-hover:scale-125" style={{ backgroundColor: PLAN_COLORS[p.plan] ?? '#e2e8f0' }} />
                        <span className="text-sm text-gray-600">{PLAN_LABELS[p.plan] ?? p.plan}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{p.count}</span>
                    </div>
                    {/* Progress bar */}
                    <div className="h-1 bg-gray-100 rounded-full overflow-hidden ml-5">
                      <div
                        className="h-full rounded-full dash-bar"
                        style={{ width: `${pct}%`, backgroundColor: PLAN_COLORS[p.plan] ?? '#e2e8f0' }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ═══ User Growth Chart ═══ */}
      <div className="dash-table bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <h2 className="font-display text-lg text-gray-900 font-medium">Inscriptions mensuelles</h2>
              <p className="text-[11px] text-gray-400">Croissance des utilisateurs</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-lg">
            <TrendingUp className="w-3 h-3 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-600">
              +{analytics.usersByMonth[analytics.usersByMonth.length - 1]?.count ?? 0} ce mois
            </span>
          </div>
        </div>
        <div className="flex items-end gap-3 h-36">
          {analytics.usersByMonth.map((u, i) => {
            const pct = Math.max(Math.round((u.count / maxUsers) * 100), 4)
            const isLast = i === analytics.usersByMonth.length - 1
            return (
              <div key={u.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-[10px] text-gray-400 font-medium">{u.count}</span>
                <div className="w-full relative group">
                  <div
                    className={`dash-bar w-full rounded-xl transition-all cursor-pointer hover:opacity-80 ${isLast ? 'bg-gradient-to-t from-emerald-500 to-emerald-400' : 'bg-emerald-500/15 hover:bg-emerald-500/25'}`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className={`text-[10px] font-medium ${isLast ? 'text-emerald-600 font-semibold' : 'text-gray-500'}`}>{u.month}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* ═══ Quick Links ═══ */}
      <div className="dash-actions grid grid-cols-2 md:grid-cols-3 gap-4">
        {quickLinks.map((link) => {
          const Icon = link.icon
          return (
            <Link
              key={link.to}
              to={link.to}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${link.iconCls} flex items-center justify-center flex-shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors flex-1">{link.label}</span>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#D4AF37] group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
