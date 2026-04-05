import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Home, AlertCircle, Clock, FileText, CreditCard, ChevronRight,
  MapPin, Calendar, Banknote, MessageSquare, Settings, ArrowRight,
} from 'lucide-react'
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

const STATUS_CFG: Record<string, { label: string; cls: string; dot: string }> = {
  PAID: { label: 'Payé', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/60', dot: 'bg-emerald-500' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-200/60', dot: 'bg-amber-500' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700 border-red-200/60', dot: 'bg-red-500' },
  FAILED: { label: 'Échoué', cls: 'bg-gray-100 text-gray-600 border-gray-200/60', dot: 'bg-gray-400' },
}

// ─── Payment timeline ring ───────────────────────────────

function PaymentRing({ paid, total }: { paid: number; total: number }) {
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
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-gray-900">{paid}/{total}</span>
        <span className="text-[9px] text-gray-400 uppercase tracking-wider">Payés</span>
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
  const user = useAuthStore((s) => s.user)
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const { data, isLoading } = useQuery<TenantDashboardData>({
    queryKey: ['tenant-dashboard'],
    queryFn: () => api.get('/tenant/lease').then((r) => r.data),
  })

  if (isLoading) return <Skeleton />

  const { lease } = data ?? {}
  const today = new Date()
  const dateStr = today.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  // Stats
  const paidCount = lease?.payments.filter((p) => p.status === 'PAID').length ?? 0
  const totalPayments = lease?.payments.length ?? 0

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-8 max-w-4xl mx-auto">

      {/* ═══ Header ═══ */}
      <div>
        <h1 className="font-display text-3xl md:text-4xl text-gray-900 font-light leading-tight">
          Bonjour, <span className="font-normal">{user?.firstName}</span>
        </h1>
        <div className="flex items-center gap-2 mt-2 text-gray-400 text-sm">
          <Calendar className="w-4 h-4" />
          <span className="capitalize">{dateStr}</span>
        </div>
      </div>

      {!lease ? (
        /* ═══ No lease state ═══ */
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
          <div className="w-20 h-20 rounded-2xl bg-[#F97316]/8 flex items-center justify-center mx-auto mb-6">
            <Home className="w-10 h-10 text-[#F97316]" />
          </div>
          <h2 className="font-display text-2xl text-gray-900 font-light mb-2">Aucun bail actif</h2>
          <p className="text-gray-400 text-sm max-w-sm mx-auto mb-6">
            Votre compte n'est pas encore lié à un bail. Contactez votre propriétaire pour recevoir une invitation.
          </p>
          <Link
            to="/tenant/messages"
            className="inline-flex items-center gap-2 bg-[#F97316] text-white text-sm font-semibold px-6 py-3 rounded-xl hover:bg-[#e86b10] transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            Contacter le support
          </Link>
        </div>
      ) : (
        <>
          {/* ═══ Property card ═══ */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Orange accent bar */}
            <div className="h-1.5 bg-gradient-to-r from-[#F97316] via-[#FB923C] to-[#FDBA74]" />

            <div className="p-5 md:p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#F97316]/8 flex items-center justify-center flex-shrink-0">
                  <Home className="w-6 h-6 text-[#F97316]" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-semibold text-[#F97316] uppercase tracking-[0.15em] mb-1">Mon logement</p>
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
                      <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1">Loyer mensuel</p>
                      <p className="font-display text-2xl font-medium text-[#F97316]">
                        {fmt(lease.rentAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1">Jour d'échéance</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-lg font-semibold text-gray-900">Le {lease.paymentDay}</span>
                        <span className="text-sm text-gray-400">du mois</span>
                      </div>
                    </div>
                  </div>
                </div>

                <PaymentRing paid={paidCount} total={totalPayments} />
              </div>
            </div>
          </div>

          {/* ═══ Next payment alert ═══ */}
          {(() => {
            const nextPending = lease.payments.find((p) => p.status === 'PENDING' || p.status === 'LATE')
            if (!nextPending) return null
            const isLate = nextPending.status === 'LATE'

            return (
              <div className={cn(
                'rounded-2xl p-5 md:p-6 border-2 transition-all',
                isLate
                  ? 'bg-red-50/80 border-red-200 shadow-sm shadow-red-100'
                  : 'bg-amber-50/80 border-amber-200 shadow-sm shadow-amber-100',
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
                      {isLate ? 'Paiement en retard' : 'Prochain paiement'}
                    </p>
                    <p className="font-display text-3xl font-medium text-gray-900 mt-1">
                      {fmt(nextPending.amount)}
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                      Mois : <span className="font-medium">{nextPending.month}</span>
                      <span className="mx-2 text-gray-300">·</span>
                      Échéance : <span className="font-medium">{new Date(nextPending.dueDate).toLocaleDateString('fr-FR')}</span>
                    </p>
                  </div>
                </div>
              </div>
            )
          })()}

          {/* ═══ Payment history ═══ */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100">
              <div>
                <h2 className="font-semibold text-gray-900 text-lg">Historique des paiements</h2>
                <p className="text-xs text-gray-400 mt-0.5">{totalPayments} opération{totalPayments > 1 ? 's' : ''}</p>
              </div>
              <Link
                to="/tenant/payments"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#F97316] hover:text-[#e86b10] transition-colors"
              >
                Voir tout <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {lease.payments.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <CreditCard className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Aucun paiement enregistré</p>
              </div>
            ) : (
              <div>
                {lease.payments.slice(0, 5).map((p, i) => {
                  const cfg = STATUS_CFG[p.status]
                  return (
                    <div
                      key={p.id}
                      className={cn(
                        'flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors',
                        i < Math.min(lease.payments.length, 5) - 1 && 'border-b border-gray-50',
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={cn(
                          'w-2 h-2 rounded-full flex-shrink-0',
                          cfg?.dot ?? 'bg-gray-300',
                        )} />
                        <span className="text-sm font-medium text-gray-700">{p.month}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-bold text-gray-900">{fmt(p.amount)}</span>
                        <span className={cn(
                          'inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full font-semibold border',
                          cfg?.cls,
                        )}>
                          <span className={cn('w-1.5 h-1.5 rounded-full', cfg?.dot)} />
                          {cfg?.label ?? p.status}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* ═══ Quick links ═══ */}
          <div>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-[0.15em] mb-3">Accès rapide</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { to: '/tenant/lease', label: 'Mon contrat', icon: FileText, color: 'text-[#1E3A5F] bg-[#1E3A5F]/8', hover: 'hover:border-[#1E3A5F]/20' },
                { to: '/tenant/payments', label: 'Mes paiements', icon: Banknote, color: 'text-[#F97316] bg-[#F97316]/8', hover: 'hover:border-[#F97316]/20' },
                { to: '/tenant/messages', label: 'Messages', icon: MessageSquare, color: 'text-emerald-600 bg-emerald-50', hover: 'hover:border-emerald-200' },
                { to: '/tenant/settings', label: 'Paramètres', icon: Settings, color: 'text-violet-600 bg-violet-50', hover: 'hover:border-violet-200' },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      'bg-white rounded-2xl p-4 shadow-sm hover:shadow-md border border-gray-100 flex flex-col gap-3 transition-all duration-300 group',
                      item.hover,
                    )}
                  >
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110', item.color)}>
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">{item.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-gray-500 transition-all group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
