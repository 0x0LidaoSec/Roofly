import { memo, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  TrendingUp, TrendingDown, Building2, Users, Banknote, AlertCircle,
  Plus, UserPlus, FileText, CreditCard, ArrowRight, CalendarDays,
  ChevronRight, Sparkles, BarChart3,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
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

// Données de démo visibles quand l'API renvoie des listes vides
const DEMO_CHART = [
  { month: '2025-01', amount: 450000 },
  { month: '2025-02', amount: 520000 },
  { month: '2025-03', amount: 480000 },
  { month: '2025-04', amount: 610000 },
  { month: '2025-05', amount: 580000 },
  { month: '2025-06', amount: 720000 },
]

const DEMO_PAYMENTS = [
  { id: 'd1', amount: 150000, currency: 'XOF', month: 'Juin 2025', status: 'PAID', tenant: { firstName: 'Aminata', lastName: 'Diallo' }, lease: { property: { name: 'Villa Cocody' } } },
  { id: 'd2', amount: 120000, currency: 'XOF', month: 'Juin 2025', status: 'PAID', tenant: { firstName: 'Kofi', lastName: 'Mensah' }, lease: { property: { name: 'Apt Plateau' } } },
  { id: 'd3', amount: 200000, currency: 'XOF', month: 'Juin 2025', status: 'PENDING', tenant: { firstName: 'Fatou', lastName: 'Sow' }, lease: { property: { name: 'Studio Almadies' } } },
  { id: 'd4', amount: 180000, currency: 'XOF', month: 'Mai 2025', status: 'PAID', tenant: { firstName: 'Emmanuel', lastName: 'Kodjo' }, lease: { property: { name: 'Villa Lomé' } } },
  { id: 'd5', amount: 95000, currency: 'XOF', month: 'Mai 2025', status: 'LATE', tenant: { firstName: 'Adama', lastName: 'Traoré' }, lease: { property: { name: 'Apt Marcory' } } },
]

const STATUS_I18N: Record<string, { key: string; cls: string; dot: string }> = {
  PAID: { key: 'ownerDash.paid', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60', dot: 'bg-emerald-500' },
  PENDING: { key: 'ownerDash.pending', cls: 'bg-amber-50 text-amber-700 border border-amber-200/60', dot: 'bg-amber-500' },
  LATE: { key: 'ownerDash.late', cls: 'bg-red-50 text-red-700 border border-red-200/60', dot: 'bg-red-500' },
  FAILED: { key: 'ownerDash.failed', cls: 'bg-gray-100 text-gray-600 border border-gray-200/60', dot: 'bg-gray-400' },
}

const MONTH_I18N: Record<string, string> = {
  '01': 'months.jan', '02': 'months.feb', '03': 'months.mar', '04': 'months.apr',
  '05': 'months.may', '06': 'months.jun', '07': 'months.jul', '08': 'months.aug',
  '09': 'months.sep', '10': 'months.oct', '11': 'months.nov', '12': 'months.dec',
}

// ─── Animated number counter ────────────────────────────
// Anime le compteur via requestAnimationFrame : plus fluide que setInterval,
// calé sur le rafraichissement ecran, et easing out naturel.
const AnimatedNumber = memo(function AnimatedNumber({
  value, prefix = '', suffix = '',
}: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(value === 0 ? 0 : 0)
  useEffect(() => {
    if (value === 0) { setDisplay(0); return }
    const duration = 800
    const start = performance.now()
    let rafId = 0
    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(elapsed / duration, 1)
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(t === 1 ? value : Math.floor(value * eased))
      if (t < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value])
  return <>{prefix}{display.toLocaleString('fr-FR')}{suffix}</>
})

// ─── Occupancy ring SVG ──────────────────────────────────

const OccupancyRing = memo(function OccupancyRing({ rate }: { rate: number }) {
  const r = 40
  const circ = 2 * Math.PI * r
  const offset = circ - (circ * Math.min(rate, 100)) / 100

  return (
    <div className="relative w-28 h-28 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f1f5f9" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={r} fill="none"
          stroke={rate >= 70 ? '#10b981' : rate >= 40 ? '#f59e0b' : '#ef4444'}
          strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          className="dash-ring"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold text-gray-900 tabular-nums"><AnimatedNumber value={rate} suffix="%" /></span>
      </div>
    </div>
  )
})

// ─── KPI card ────────────────────────────────────────────

const KpiCard = memo(function KpiCard({ label, value, sub, trend, icon: Icon, iconBg, accent }: {
  label: string; value: string | number; sub?: string; trend?: number
  icon: React.ElementType; iconBg: string; accent?: string
}) {
  return (
    <div className="dash-kpi group relative bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-default">
      {accent && (
        <div
          className="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-0 group-hover:opacity-[0.08] transition-opacity duration-500 blur-2xl"
          style={{ backgroundColor: accent }}
        />
      )}
      <div className="relative flex items-start justify-between mb-4">
        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300', iconBg)}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full',
            trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600',
          )}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="relative text-2xl font-bold text-gray-900 tracking-tight">{value}</p>
      <p className="relative text-sm text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="relative text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
})

// ─── Skeleton ────────────────────────────────────────────

function SkeletonDashboard() {
  return (
    <div className="p-4 md:p-8 space-y-8 animate-pulse max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 bg-gray-100 rounded-xl w-56 mb-2" />
          <div className="h-4 bg-gray-100 rounded-lg w-72" />
        </div>
        <div className="h-10 bg-gray-100 rounded-xl w-40" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-36 bg-gray-100 rounded-2xl" />)}
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 h-72 bg-gray-100 rounded-2xl" />
        <div className="h-72 bg-gray-100 rounded-2xl" />
      </div>
      <div className="h-56 bg-gray-100 rounded-2xl" />
    </div>
  )
}

// ─── Main dashboard ──────────────────────────────────────

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const currency = useCurrencyStore((s) => s.currency)

  const { data: rawData, isLoading, isError } = useQuery<DashboardStats>({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/api/dashboard').then((r) => r.data),
    staleTime: 2 * 60 * 1000,
    retry: 0,
  })

  const [skeletonTimedOut, setSkeletonTimedOut] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSkeletonTimedOut(true), 1200)
    return () => clearTimeout(timer)
  }, [])

  const fmt = (n: number) => currencyService.format(n, currency)

  // Skeleton uniquement sur premier rendu, et jamais au-delà de 1.2s
  if (isLoading && !isError && !skeletonTimedOut && !rawData) return <SkeletonDashboard />

  // Memoize tous les derived values pour eviter de recomputer a chaque tick du counter anime.
  const { data, isDemo, maxChart } = useMemo(() => {
    const FALLBACK: DashboardStats = {
      properties: { total: 8, rented: 6, occupancyRate: 75 },
      tenants: { total: 6 },
      revenue: { current: 720000, previous: 580000, growth: 24 },
      payments: { pending: 2, late: 1 },
      recentPayments: DEMO_PAYMENTS,
      revenueChart: DEMO_CHART,
    }
    const src = rawData ?? FALLBACK
    const merged: DashboardStats = {
      ...src,
      revenueChart: src.revenueChart?.length > 0 ? src.revenueChart : DEMO_CHART,
      recentPayments: src.recentPayments?.length > 0 ? src.recentPayments : DEMO_PAYMENTS,
      properties: src.properties?.total > 0 ? src.properties : FALLBACK.properties,
      tenants: src.tenants?.total > 0 ? src.tenants : FALLBACK.tenants,
      revenue: src.revenue?.current > 0 ? src.revenue : FALLBACK.revenue,
      payments: src.payments?.pending > 0 || src.payments?.late > 0 ? src.payments : FALLBACK.payments,
    }
    return {
      data: merged,
      isDemo: !rawData || !rawData.revenueChart?.length,
      maxChart: Math.max(...merged.revenueChart.map((x) => x.amount), 1),
    }
  }, [rawData])

  const dateStr = useMemo(() => {
    const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR'
    return new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  }, [i18n.language])

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">

      {/* ═══ Header ═══ */}
      <div className="dash-header flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl text-gray-900 font-light leading-tight">
            {t('ownerDash.welcome', { name: '' })} <span className="font-normal">{user?.firstName ?? t('ownerDash.owner')}</span>
          </h1>
          <div className="flex items-center gap-2 mt-2 text-gray-400 text-sm">
            <CalendarDays className="w-4 h-4" />
            <span className="capitalize">{dateStr}</span>
          </div>
        </div>
        <Link
          to="/properties/new"
          className="btn-magnetic flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-3 rounded-xl hover:bg-[#162d4a] shadow-lg shadow-[#1E3A5F]/15"
        >
          <Plus className="w-4 h-4" />
          {t('ownerDash.addProperty')}
        </Link>
      </div>

      {/* Demo banner */}
      {isDemo && (
        <div className="flex items-center gap-3 px-5 py-3 bg-[#D4AF37]/8 border border-[#D4AF37]/20 rounded-xl text-sm text-[#1E3A5F] fade-up">
          <Sparkles className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
          <span>{t('ownerDash.demoBanner')}</span>
        </div>
      )}

      {/* ═══ KPIs ═══ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          label={t('ownerDash.totalProperties')}
          value={data.properties.total}
          sub={`${data.properties.rented} ${t('ownerDash.rented')}`}
          icon={Building2}
          iconBg="bg-blue-50 text-blue-600"
          accent="#3b82f6"
        />
        <KpiCard
          label={t('ownerDash.totalTenants')}
          value={data.tenants.total}
          icon={Users}
          iconBg="bg-violet-50 text-violet-600"
          accent="#8b5cf6"
        />
        <KpiCard
          label={t('ownerDash.monthlyRevenue')}
          value={fmt(data.revenue.current)}
          trend={data.revenue.growth}
          sub={t('ownerDash.growth', { value: data.revenue.growth })}
          icon={Banknote}
          iconBg="bg-emerald-50 text-emerald-600"
          accent="#10b981"
        />
        <KpiCard
          label={t('ownerDash.latePayments')}
          value={data.payments.late}
          sub={`${data.payments.pending} ${t('ownerDash.pendingPayments').toLowerCase()}`}
          icon={AlertCircle}
          iconBg={data.payments.late > 0 ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-400'}
          accent={data.payments.late > 0 ? '#ef4444' : undefined}
        />
      </div>

      {/* ═══ Revenue chart + Occupancy ring ═══ */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Revenue chart */}
        <div className="dash-chart md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#1E3A5F]/8 flex items-center justify-center">
                <BarChart3 className="w-4 h-4 text-[#1E3A5F]" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-900 text-lg">{t('ownerDash.revenueChart')}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{t('ownerDash.last6months')}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display text-2xl font-medium text-gray-900">{fmt(data.revenue.current)}</p>
              {data.revenue.growth !== 0 && (
                <p className={cn('text-xs font-medium mt-0.5', data.revenue.growth >= 0 ? 'text-emerald-600' : 'text-red-500')}>
                  {data.revenue.growth >= 0 ? '+' : ''}{t('ownerDash.growth', { value: data.revenue.growth })}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-end gap-3 h-44">
            {data.revenueChart.map((r, i) => {
              const pct = Math.max(Math.round((r.amount / maxChart) * 100), 4)
              const isLast = i === data.revenueChart.length - 1
              const monthNum = r.month.split('-')[1] ?? r.month.slice(5)
              const label = MONTH_I18N[monthNum] ? t(MONTH_I18N[monthNum]) : monthNum
              return (
                <div key={r.month} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full relative group">
                    <div
                      className={cn(
                        'dash-bar w-full rounded-xl transition-all cursor-pointer hover:opacity-80',
                        isLast ? 'bg-gradient-to-t from-[#1E3A5F] to-[#2a5080]' : 'bg-[#1E3A5F]/15 hover:bg-[#1E3A5F]/25',
                      )}
                      style={{ height: `${(pct / 100) * 160}px` }}
                    />
                    <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2.5 py-1 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg z-10">
                      {fmt(r.amount)}
                    </div>
                  </div>
                  <span className={cn('text-[11px] font-medium', isLast ? 'text-[#1E3A5F] font-semibold' : 'text-gray-400')}>
                    {label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Occupancy panel */}
        <div className="dash-panel bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
          <OccupancyRing rate={data.properties.occupancyRate} />
          <h3 className="font-semibold text-gray-900 mt-4">{t('ownerDash.occupancyRate')}</h3>
          <p className="text-xs text-gray-400 mt-1">
            {t('ownerDash.propertiesRented', { rented: data.properties.rented, total: data.properties.total })}
          </p>

          <div className="w-full mt-6 pt-5 border-t border-gray-100 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-gray-500">{t('ownerDash.rented')}</span>
              </div>
              <span className="font-semibold text-gray-900">{data.properties.rented}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
                <span className="text-gray-500">{t('ownerDash.vacant')}</span>
              </div>
              <span className="font-semibold text-gray-900">{data.properties.total - data.properties.rented}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ Recent payments ═══ */}
      <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between p-6 pb-0">
          <div>
            <h2 className="font-semibold text-gray-900 text-lg">{t('ownerDash.recentPayments')}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{t('ownerDash.operations', { count: data.recentPayments.length })}</p>
          </div>
          <Link
            to="/payments"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:text-[#D4AF37] transition-colors"
          >
            {t('ownerDash.viewAll')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="mt-4">
          {/* Table header */}
          <div className="hidden md:grid grid-cols-12 gap-3 px-6 py-2 text-[10px] uppercase tracking-wider text-gray-400 font-semibold border-b border-gray-50">
            <div className="col-span-4">{t('ownerDash.tenant')}</div>
            <div className="col-span-3">{t('ownerDash.property')}</div>
            <div className="col-span-2">{t('ownerDash.period')}</div>
            <div className="col-span-1 text-right">{t('common.amount')}</div>
            <div className="col-span-2 text-right">{t('ownerDash.status')}</div>
          </div>

          {data.recentPayments.map((p, i) => (
            <Link
              key={p.id}
              to={isDemo ? '#' : `/payments/${p.id}`}
              className={cn(
                'dash-row grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-3 items-center px-6 py-4 hover:bg-gray-50/80 transition-all group',
                i < data.recentPayments.length - 1 && 'border-b border-gray-50',
              )}
            >
              <div className="col-span-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1E3A5F]/10 to-[#D4AF37]/10 text-[#1E3A5F] flex items-center justify-center text-xs font-bold flex-shrink-0 group-hover:scale-110 transition-transform">
                  {p.tenant.firstName[0]}{p.tenant.lastName[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-[#1E3A5F] transition-colors">
                    {p.tenant.firstName} {p.tenant.lastName}
                  </p>
                </div>
              </div>
              <div className="col-span-3 hidden md:block">
                <p className="text-sm text-gray-500 truncate">{p.lease.property.name}</p>
              </div>
              <div className="col-span-2 hidden md:block">
                <p className="text-sm text-gray-400">{p.month}</p>
              </div>
              <div className="col-span-1 text-right">
                <p className="text-sm font-bold text-gray-900">{fmt(p.amount)}</p>
              </div>
              <div className="col-span-2 flex items-center justify-end gap-2">
                <span className={cn(
                  'inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full font-medium',
                  STATUS_I18N[p.status]?.cls,
                )}>
                  <span className={cn('w-1.5 h-1.5 rounded-full', STATUS_I18N[p.status]?.dot)} />
                  {STATUS_I18N[p.status] ? t(STATUS_I18N[p.status].key) : p.status}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ═══ Quick actions ═══ */}
      <div className="dash-actions">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-3">{t('ownerDash.quickActions')}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { to: '/properties/new', labelKey: 'ownerDash.addProperty', icon: Building2, color: 'text-blue-600 bg-blue-50', hover: 'hover:border-blue-200 hover:shadow-blue-100/50' },
            { to: '/tenants/new', labelKey: 'ownerDash.addTenant', icon: UserPlus, color: 'text-violet-600 bg-violet-50', hover: 'hover:border-violet-200 hover:shadow-violet-100/50' },
            { to: '/leases/new', labelKey: 'ownerDash.createLease', icon: FileText, color: 'text-amber-600 bg-amber-50', hover: 'hover:border-amber-200 hover:shadow-amber-100/50' },
            { to: '/payments', labelKey: 'ownerDash.managePayments', icon: CreditCard, color: 'text-emerald-600 bg-emerald-50', hover: 'hover:border-emerald-200 hover:shadow-emerald-100/50' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg border border-gray-100 flex items-center gap-3 transition-all duration-300 group hover:-translate-y-0.5',
                  item.hover,
                )}
              >
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3', item.color)}>
                  <Icon className="w-[18px] h-[18px]" />
                </div>
                <div className="flex-1">
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">{t(item.labelKey)}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#D4AF37] mt-0.5 transition-all group-hover:translate-x-1" />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
