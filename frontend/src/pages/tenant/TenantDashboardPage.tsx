import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Home, AlertCircle, Clock, FileText, CreditCard, ChevronRight, MapPin, Calendar, Banknote } from 'lucide-react'
import api from '../../services/api'
import { useAuthStore } from '../../store/authStore'
import { useCurrencyStore } from '../../store/currencyStore'
import { currencyService } from '../../services/currency.service'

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

const STATUS_CFG: Record<string, { label: string; cls: string; icon: typeof Clock }> = {
  PAID: { label: 'Paye', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100', icon: CreditCard },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-100', icon: Clock },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700 border-red-100', icon: AlertCircle },
}

export default function TenantDashboardPage() {
  const user = useAuthStore((s) => s.user)
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const { data, isLoading } = useQuery<TenantDashboardData>({
    queryKey: ['tenant-dashboard'],
    queryFn: () => api.get('/tenant/lease').then((r) => r.data),
  })

  if (isLoading) return (
    <div className="p-6 lg:p-8 space-y-6 animate-pulse max-w-4xl mx-auto">
      <div className="h-8 bg-gray-100 rounded-xl w-56" />
      <div className="grid grid-cols-2 gap-4"><div className="h-32 bg-gray-100 rounded-2xl" /><div className="h-32 bg-gray-100 rounded-2xl" /></div>
      <div className="h-48 bg-gray-100 rounded-2xl" />
    </div>
  )

  const { lease } = data ?? {}

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bonjour, {user?.firstName}</h1>
        <p className="text-sm text-gray-500 mt-0.5">Votre espace locataire</p>
      </div>

      {!lease ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#F97316]/10 flex items-center justify-center mx-auto mb-5">
            <Home className="w-8 h-8 text-[#F97316]" />
          </div>
          <p className="text-gray-900 font-semibold text-lg">Aucun bail actif associe a votre compte</p>
          <p className="text-gray-400 text-sm mt-2">Contactez votre proprietaire pour lier votre compte.</p>
        </div>
      ) : (
        <>
          {/* Mon logement */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center">
                <Home className="w-5 h-5 text-[#F97316]" />
              </div>
              <h2 className="font-semibold text-gray-900">Mon logement</h2>
            </div>
            <div className="space-y-2">
              <p className="font-bold text-gray-900 text-lg">{lease.property.name}</p>
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <MapPin className="w-3.5 h-3.5" />
                {lease.property.address}, {lease.property.city}
              </div>
              <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-50">
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Loyer</p>
                  <p className="text-xl font-bold text-[#F97316]">{fmt(lease.rentAmount)}<span className="text-sm font-normal text-gray-400">/mois</span></p>
                </div>
                <div className="h-10 w-px bg-gray-100" />
                <div>
                  <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Jour de paiement</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="font-semibold text-gray-700">Le {lease.paymentDay} du mois</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Prochain paiement */}
          {(() => {
            const nextPending = lease.payments.find((p) => p.status === 'PENDING' || p.status === 'LATE')
            if (!nextPending) return null
            const isLate = nextPending.status === 'LATE'
            return (
              <div className={`rounded-2xl p-5 md:p-6 border ${isLate ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isLate ? 'bg-red-100' : 'bg-amber-100'}`}>
                    {isLate ? <AlertCircle className="w-5 h-5 text-red-600" /> : <Clock className="w-5 h-5 text-amber-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900">{isLate ? 'Paiement en retard' : 'Prochain paiement'}</p>
                    <p className="text-2xl font-bold mt-1">{fmt(nextPending.amount)}</p>
                    <p className="text-sm text-gray-600 mt-1">Mois : {nextPending.month} · Echeance : {new Date(nextPending.dueDate).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
              </div>
            )
          })()}

          {/* Historique recent */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Historique recent</h2>
              <Link to="/tenant/payments" className="text-xs text-[#F97316] hover:underline font-medium flex items-center gap-0.5">
                Voir tout <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {lease.payments.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-gray-400 text-sm">Aucun paiement</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {lease.payments.slice(0, 4).map((p) => {
                  const cfg = STATUS_CFG[p.status]
                  return (
                    <div key={p.id} className="flex items-center justify-between px-5 py-3.5">
                      <span className="text-sm text-gray-700 font-medium">{p.month}</span>
                      <span className="text-sm font-semibold">{fmt(p.amount)}</span>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${cfg?.cls}`}>{cfg?.label ?? p.status}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Liens rapides */}
          <div className="grid grid-cols-2 gap-4">
            <Link to="/tenant/lease" className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-[#1E3A5F]/8 flex items-center justify-center mb-3">
                <FileText className="w-5 h-5 text-[#1E3A5F]" />
              </div>
              <span className="text-sm font-semibold text-gray-900 group-hover:text-[#1E3A5F] transition-colors">Mon contrat</span>
            </Link>
            <Link to="/tenant/payments" className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center mb-3">
                <Banknote className="w-5 h-5 text-[#F97316]" />
              </div>
              <span className="text-sm font-semibold text-gray-900 group-hover:text-[#F97316] transition-colors">Mes paiements</span>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
