import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Home, AlertCircle, Clock, FileText, CreditCard, ChevronRight,
  MapPin, Calendar, Banknote, MessageSquare, Settings, ArrowRight,
  Sparkles, Shield, Download,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import { useAuthStore } from '../../store/authStore'
import { useCurrencyStore } from '../../store/currencyStore'
import { currencyService } from '../../services/currency.service'
import { cn } from '../../lib/utils'

interface TenantDashboardData {
  tenant: { firstName: string; lastName: string; phone: string }
  lease: {
    id: string
    rentAmount: number
    currency: string
    paymentDay: number
    status: string
    portalToken: string | null
    property: { name: string; address: string; city: string }
    payments: Array<{ id: string; month: string; amount: number; status: string; dueDate: string }>
  } | null
}

// Données de démo pour que le dashboard ne soit jamais vide
const DEMO_LEASE = {
  id: 'demo',
  rentAmount: 150000,
  currency: 'XOF',
  paymentDay: 5,
  status: 'ACTIVE',
  portalToken: null,
  property: { name: 'Villa Les Almadies', address: '24 Rue de la Corniche', city: 'Dakar' },
  payments: [
    { id: 'dp1', month: 'Juin 2025', amount: 150000, status: 'PENDING', dueDate: '2025-06-05' },
    { id: 'dp2', month: 'Mai 2025', amount: 150000, status: 'PAID', dueDate: '2025-05-05' },
    { id: 'dp3', month: 'Avril 2025', amount: 150000, status: 'PAID', dueDate: '2025-04-05' },
    { id: 'dp4', month: 'Mars 2025', amount: 150000, status: 'PAID', dueDate: '2025-03-05' },
    { id: 'dp5', month: 'Février 2025', amount: 150000, status: 'PAID', dueDate: '2025-02-05' },
    { id: 'dp6', month: 'Janvier 2025', amount: 150000, status: 'LATE', dueDate: '2025-01-05' },
  ],
}

const STATUS_I18N: Record<string, { key: string; cls: string; dot: string }> = {
  PAID: { key: 'payment.statuses.PAID', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/60', dot: 'bg-emerald-500' },
  PENDING: { key: 'payment.statuses.PENDING', cls: 'bg-amber-50 text-amber-700 border-amber-200/60', dot: 'bg-amber-500' },
  LATE: { key: 'payment.statuses.LATE', cls: 'bg-red-50 text-red-700 border-red-200/60', dot: 'bg-red-500' },
  FAILED: { key: 'payment.statuses.FAILED', cls: 'bg-gray-100 text-gray-600 border-gray-200/60', dot: 'bg-gray-400' },
}

// ─── Animated number ────────────────────────────────────

function AnimNum({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [d, setD] = useState(0)
  useEffect(() => {
    if (!value) { setD(0); return }
    const duration = 800
    const start = performance.now()
    let rafId = 0
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setD(t === 1 ? value : Math.floor(value * eased))
      if (t < 1) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value])
  return <>{d.toLocaleString('fr-FR')}{suffix}</>
}

// ─── Payment timeline ring ───────────────────────────────

function PaymentRing({ paid, total, label }: { paid: number; total: number; label: string }) {
  const r = 36
  const circ = 2 * Math.PI * r
  const pct = total > 0 ? (paid / total) * 100 : 0
  const offset = circ - (circ * pct) / 100

  return (
    <div className="relative w-24 h-24 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#f1f5f9" strokeWidth="7" />
        <circle
          cx="50" cy="50" r={r} fill="none"
          stroke="#F97316"
          strokeWidth="7" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          className="dash-ring"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-gray-900">{paid}/{total}</span>
        <span className="text-[9px] text-gray-400 uppercase tracking-wider">{label}</span>
      </div>
    </div>
  )
}

// ─── Skeleton ────────────────────────────────────────────

function Skeleton() {
  return (
    <div className="p-6 lg:p-8 space-y-8 animate-pulse max-w-4xl mx-auto">
      <div>
        <div className="h-9 bg-gray-100 rounded-xl w-56 mb-2" />
        <div className="h-4 bg-gray-100 rounded-lg w-40" />
      </div>
      <div className="h-48 bg-gray-100 rounded-2xl" />
      <div className="h-32 bg-gray-100 rounded-2xl" />
      <div className="h-56 bg-gray-100 rounded-2xl" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-28 bg-gray-100 rounded-2xl" />
        <div className="h-28 bg-gray-100 rounded-2xl" />
      </div>
    </div>
  )
}

// ─── Main component ──────────────────────────────────────

export default function TenantDashboardPage() {
  const { t, i18n } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const { data: rawData, isLoading, isError } = useQuery<TenantDashboardData>({
    queryKey: ['tenant-dashboard'],
    queryFn: () => api.get('/api/tenant/lease').then((r) => r.data),
    retry: 0,
    staleTime: 60_000,
  })

  const [skeletonTimedOut, setSkeletonTimedOut] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSkeletonTimedOut(true), 1200)
    return () => clearTimeout(timer)
  }, [])

  // Skeleton uniquement sur premier rendu, et jamais au-delà de 1.2s
  if (isLoading && !isError && !skeletonTimedOut && !rawData) return <Skeleton />

  const lease = rawData?.lease ?? DEMO_LEASE
  const isDemo = !rawData?.lease
  const today = new Date()
  const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR'
  const dateStr = today.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })

  const paidCount = lease.payments.filter((p) => p.status === 'PAID').length
  const totalPayments = lease.payments.length
  const totalPaid = lease.payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8 max-w-4xl mx-auto">

      {/* ═══ Header ═══ */}
      <div className="dash-header">
        <h1 className="font-display text-3xl md:text-4xl text-gray-900 font-light leading-tight">
          {t('ownerDash.welcome', { name: '' })} <span className="font-normal">{user?.firstName ?? t('auth.tenantProfile')}</span>
        </h1>
        <div className="flex items-center gap-2 mt-2 text-gray-400 text-sm">
          <Calendar className="w-4 h-4" />
          <span className="capitalize">{dateStr}</span>
        </div>
      </div>

      {/* Demo banner */}
      {isDemo && (
        <div className="flex items-center gap-3 px-5 py-3 bg-[#F97316]/8 border border-[#F97316]/20 rounded-xl text-sm text-gray-700 fade-up">
          <Sparkles className="w-4 h-4 text-[#F97316] flex-shrink-0" />
          <span>{t('tenantDash.demoBanner')}</span>
        </div>
      )}

      {/* ═══ Property card ═══ */}
      <div className="dash-kpi bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300">
        {/* Orange accent bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#F97316] via-[#FB923C] to-[#FDBA74]" />

        <div className="p-5 md:p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F97316]/10 to-[#F97316]/5 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
              <Home className="w-6 h-6 text-[#F97316]" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-semibold text-[#F97316] uppercase tracking-[0.15em] mb-1">{t('tenantDash.myHome')}</p>
              <h2 className="font-display text-xl md:text-2xl text-gray-900 font-normal truncate">
                {lease.property.name}
              </h2>
              <div className="flex items-center gap-1.5 text-sm text-gray-400 mt-1">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">{lease.property.address}, {lease.property.city}</span>
              </div>
            </div>
          </div>

          {/* Rent + payment day + ring */}
          <div className="flex items-center gap-6 mt-6 pt-5 border-t border-gray-100 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1">{t('tenantDash.monthlyRent')}</p>
                  <p className="font-display text-2xl font-medium text-[#F97316]">
                    {fmt(lease.rentAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1">{t('tenantDash.dueDay')}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-lg font-semibold text-gray-900">{t('tenantDash.the')} {lease.paymentDay}</span>
                    <span className="text-sm text-gray-400">{t('tenantDash.dayOfMonth')}</span>
                  </div>
                </div>
              </div>
            </div>

            <PaymentRing paid={paidCount} total={totalPayments} label={t('tenantDash.paidLabel')} />
          </div>
        </div>
      </div>

      {/* ═══ Stats summary row ═══ */}
      <div className="grid grid-cols-3 gap-4">
        <div className="dash-kpi bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
          <p className="font-display text-2xl font-medium text-[#F97316]"><AnimNum value={paidCount} /></p>
          <p className="text-[10px] text-gray-400 uppercase tracking-[0.12em] mt-1">{t('tenantDash.paidLabel')}</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
          <p className="font-display text-2xl font-medium text-emerald-600">{fmt(totalPaid)}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-[0.12em] mt-1">{t('tenantDash.totalPaid')}</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
          <p className="font-display text-2xl font-medium text-[#1E3A5F]">{totalPayments}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-[0.12em] mt-1">{t('tenantDash.deadlines')}</p>
        </div>
      </div>

      {/* ═══ Next payment alert ═══ */}
      {(() => {
        const nextPending = lease.payments.find((p) => p.status === 'PENDING' || p.status === 'LATE')
        if (!nextPending) return null
        const isLate = nextPending.status === 'LATE'

        return (
          <div className={cn(
            'dash-chart rounded-2xl p-5 md:p-6 border-2 transition-all',
            isLate
              ? 'bg-red-50/80 border-red-200 shadow-sm shadow-red-100'
              : 'bg-amber-50/80 border-amber-200 shadow-sm shadow-amber-100',
            isLate && 'pulse-glow',
          )}>
            <div className="flex items-start gap-4">
              <div className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                isLate ? 'bg-red-100' : 'bg-amber-100',
              )}>
                {isLate
                  ? <AlertCircle className="w-6 h-6 text-red-600" />
                  : <Clock className="w-6 h-6 text-amber-600" />
                }
              </div>

              <div className="flex-1 min-w-0">
                <p className={cn(
                  'text-sm font-semibold',
                  isLate ? 'text-red-700' : 'text-amber-700',
                )}>
                  {isLate ? t('tenantDash.latePayment') : t('tenantDash.nextPayment')}
                </p>
                <p className="font-display text-3xl font-medium text-gray-900 mt-1">
                  {fmt(nextPending.amount)}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  {t('tenantDash.monthLabel')} : <span className="font-medium">{nextPending.month}</span>
                  <span className="mx-2 text-gray-300">·</span>
                  {t('tenantDash.dueLabel')} : <span className="font-medium">{new Date(nextPending.dueDate).toLocaleDateString(locale)}</span>
                </p>
              </div>

              {!isDemo && (
                <Link
                  to="/tenant/payments"
                  className={cn(
                    'btn-magnetic hidden sm:inline-flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm',
                    isLate
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-[#F97316] text-white hover:bg-[#e86b10]',
                  )}
                >
                  <CreditCard className="w-4 h-4" />
                  {t('tenantDash.payNow')}
                </Link>
              )}
            </div>
          </div>
        )
      })()}

      {/* ═══ Payment history ═══ */}
      <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
        <div className="px-4 md:px-6 py-4 md:py-5 flex items-center justify-between gap-3 border-b border-gray-100">
          <div className="min-w-0">
            <h2 className="font-semibold text-gray-900 text-base md:text-lg truncate">{t('tenantDash.paymentHistory')}</h2>
            <p className="text-xs text-gray-400 mt-0.5">{t('tenantDash.operations', { count: totalPayments })}</p>
          </div>
          <Link
            to="/tenant/payments"
            className="flex items-center gap-1 text-xs font-semibold text-[#F97316] hover:text-[#D4AF37] transition-colors flex-shrink-0 whitespace-nowrap"
          >
            {t('ownerDash.viewAll')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div>
          {lease.payments.slice(0, 6).map((p, i) => {
            const cfg = STATUS_I18N[p.status]
            return (
              <div
                key={p.id}
                className={cn(
                  'dash-row flex items-center justify-between gap-3 px-4 md:px-6 py-3 md:py-4 hover:bg-gray-50/50 transition-all group',
                  i < Math.min(lease.payments.length, 6) - 1 && 'border-b border-gray-50',
                )}
              >
                <div className="flex items-center gap-2.5 md:gap-3 min-w-0 flex-1">
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform',
                    p.status === 'PAID' ? 'bg-emerald-50' : p.status === 'LATE' ? 'bg-red-50' : 'bg-amber-50',
                  )}>
                    {p.status === 'PAID' ? <Shield className="w-3.5 h-3.5 text-emerald-500" /> :
                     p.status === 'LATE' ? <AlertCircle className="w-3.5 h-3.5 text-red-500" /> :
                     <Clock className="w-3.5 h-3.5 text-amber-500" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-700 truncate">{p.month}</p>
                    <p className="text-[11px] text-gray-400 truncate">{new Date(p.dueDate).toLocaleDateString(locale)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
                  <span className="text-xs md:text-sm font-bold text-gray-900 whitespace-nowrap">{fmt(p.amount)}</span>
                  <span className={cn(
                    'hidden sm:inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full font-semibold border whitespace-nowrap',
                    cfg?.cls,
                  )}>
                    <span className={cn('w-1.5 h-1.5 rounded-full', cfg?.dot)} />
                    {cfg ? t(cfg.key) : p.status}
                  </span>
                  <span className={cn(
                    'sm:hidden w-2 h-2 rounded-full flex-shrink-0',
                    cfg?.dot,
                  )} aria-label={cfg ? t(cfg.key) : p.status} />
                  {p.status === 'PAID' && (
                    <Download className="hidden md:block w-3.5 h-3.5 text-gray-300 hover:text-[#F97316] transition-colors cursor-pointer" />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ═══ Quick links ═══ */}
      <div className="dash-actions">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-3">{t('tenantDash.quickAccess')}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { to: '/tenant/lease', labelKey: 'tenantDash.myLease', icon: FileText, color: 'text-[#1E3A5F] bg-[#1E3A5F]/8', hover: 'hover:border-[#1E3A5F]/20 hover:shadow-[#1E3A5F]/5' },
            { to: '/tenant/payments', labelKey: 'tenantDash.myPayments', icon: Banknote, color: 'text-[#F97316] bg-[#F97316]/8', hover: 'hover:border-[#F97316]/20 hover:shadow-[#F97316]/5' },
            { to: '/tenant/messages', labelKey: 'tenantDash.messages', icon: MessageSquare, color: 'text-emerald-600 bg-emerald-50', hover: 'hover:border-emerald-200 hover:shadow-emerald-100/50' },
            { to: '/tenant/settings', labelKey: 'tenantDash.settings', icon: Settings, color: 'text-violet-600 bg-violet-50', hover: 'hover:border-violet-200 hover:shadow-violet-100/50' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg border border-gray-100 flex flex-col gap-3 transition-all duration-300 group hover:-translate-y-0.5',
                  item.hover,
                )}
              >
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-3', item.color)}>
                  <Icon className="w-[18px] h-[18px]" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">{t(item.labelKey)}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#F97316] transition-all group-hover:translate-x-0.5" />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
