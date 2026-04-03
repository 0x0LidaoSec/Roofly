import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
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

const STATUS_COLORS: Record<string, string> = { PAID: 'text-green-600', PENDING: 'text-yellow-600', LATE: 'text-red-600' }
const STATUS_LABELS: Record<string, string> = { PAID: '✅ Payé', PENDING: '⏳ En attente', LATE: '🔴 En retard' }

export default function TenantDashboardPage() {
  const user = useAuthStore((s) => s.user)
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const { data, isLoading } = useQuery<TenantDashboardData>({
    queryKey: ['tenant-dashboard'],
    queryFn: () => api.get('/tenant/lease').then((r) => r.data),
  })

  if (isLoading) return <div className="p-6 animate-pulse"><div className="h-8 bg-gray-100 rounded w-48 mb-4" /><div className="h-40 bg-gray-100 rounded-xl" /></div>

  const { lease } = data ?? {}

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bonjour, {user?.firstName} 👋</h1>
        <p className="text-sm text-gray-500">Votre espace locataire</p>
      </div>

      {!lease ? (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 text-center">
          <p className="text-3xl mb-2">🏠</p>
          <p className="text-orange-700 font-medium">Aucun bail actif associé à votre compte.</p>
          <p className="text-orange-600 text-sm mt-1">Contactez votre propriétaire pour lier votre compte.</p>
        </div>
      ) : (
        <>
          {/* Bien loué */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Mon logement</h2>
            <div className="flex items-start gap-4">
              <div className="text-3xl">🏠</div>
              <div>
                <p className="font-bold text-gray-900">{lease.property.name}</p>
                <p className="text-sm text-gray-500">{lease.property.address}, {lease.property.city}</p>
                <p className="text-lg font-bold text-[#F97316] mt-1">{fmt(lease.rentAmount)}<span className="text-sm font-normal text-gray-400">/mois</span></p>
                <p className="text-xs text-gray-400">Paiement le {lease.paymentDay} de chaque mois</p>
              </div>
            </div>
          </div>

          {/* Prochain paiement */}
          {(() => {
            const nextPending = lease.payments.find((p) => p.status === 'PENDING' || p.status === 'LATE')
            if (!nextPending) return null
            return (
              <div className={`rounded-xl p-5 ${nextPending.status === 'LATE' ? 'bg-red-50 border border-red-200' : 'bg-orange-50 border border-orange-200'}`}>
                <p className="font-semibold text-gray-900 mb-1">{nextPending.status === 'LATE' ? '🔴 Paiement en retard' : '⏳ Prochain paiement'}</p>
                <p className="text-2xl font-bold">{fmt(nextPending.amount)}</p>
                <p className="text-sm text-gray-600">Mois : {nextPending.month} · Échéance : {new Date(nextPending.dueDate).toLocaleDateString('fr-FR')}</p>
              </div>
            )
          })()}

          {/* Historique rapide */}
          <div className="bg-white rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-900">Historique récent</h2>
              <Link to="/tenant/payments" className="text-sm text-[#F97316] hover:underline">Voir tout →</Link>
            </div>
            {lease.payments.length === 0 ? (
              <p className="text-gray-400 text-sm">Aucun paiement</p>
            ) : (
              <div className="space-y-2">
                {lease.payments.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{p.month}</span>
                    <span className="font-medium">{fmt(p.amount)}</span>
                    <span className={`text-xs font-medium ${STATUS_COLORS[p.status] ?? 'text-gray-500'}`}>{STATUS_LABELS[p.status] ?? p.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Liens rapides */}
          <div className="grid grid-cols-2 gap-3">
            <Link to="/tenant/lease" className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3 border border-gray-100">
              <span className="text-2xl">📄</span>
              <span className="text-sm font-medium text-gray-700">Mon contrat</span>
            </Link>
            <Link to="/tenant/payments" className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3 border border-gray-100">
              <span className="text-2xl">💳</span>
              <span className="text-sm font-medium text-gray-700">Mes paiements</span>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
