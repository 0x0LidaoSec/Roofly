import { Link } from 'react-router-dom'
import { useAuthStore } from '../../../store/authStore'

const PLAN_INFO: Record<string, { label: string; color: string; next: string }> = {
  FREE: { label: 'Gratuit', color: 'bg-gray-100 text-gray-700', next: 'Starter' },
  STARTER: { label: 'Starter', color: 'bg-blue-100 text-blue-700', next: 'Pro' },
  PRO: { label: 'Pro', color: 'bg-orange-100 text-[#F97316]', next: 'Business' },
  BUSINESS: { label: 'Business', color: 'bg-[#1E3A5F] text-white', next: '' },
}

export default function BillingPage() {
  const user = useAuthStore((s) => s.user)
  const plan = user?.plan ?? 'FREE'
  const info = PLAN_INFO[plan] ?? PLAN_INFO['FREE']

  return (
    <div className="p-4 md:p-6 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Facturation</h1>

      {/* Plan actuel */}
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-900">Plan actuel</h2>
        <div className="flex items-center justify-between">
          <div>
            <span className={`text-sm px-3 py-1 rounded-full font-semibold ${info.color}`}>{info.label}</span>
          </div>
          {user?.trialEndsAt && new Date(user.trialEndsAt) > new Date() && (
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">
              Essai jusqu'au {new Date(user.trialEndsAt).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>

        {info.next && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm">
            <p className="font-medium text-[#1E3A5F] mb-1">Passez au plan {info.next}</p>
            <p className="text-gray-500 text-xs mb-3">Débloquez plus de biens et de fonctionnalités avancées.</p>
            <Link to="/pricing" className="inline-block px-4 py-2 bg-[#F97316] text-white rounded-lg text-xs font-semibold hover:bg-orange-600 transition-colors">
              Voir les offres
            </Link>
          </div>
        )}
      </div>

      {/* Paiement — agrégateurs africains */}
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
        <h2 className="font-semibold text-gray-900">Modes de paiement acceptés</h2>
        <div className="grid grid-cols-2 gap-2">
          {['CinetPay', 'Flutterwave', 'FedaPay', 'KKiaPay', 'Hub2'].map((gw) => (
            <div key={gw} className="flex items-center gap-2 text-gray-600 bg-gray-50 rounded-lg px-3 py-2 text-xs">
              <span className="text-[#1E3A5F]">✓</span> {gw}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 pt-2">Paiements sécurisés via les principaux agrégateurs panafricains (Mobile Money, carte bancaire).</p>
      </div>

      {/* Historique */}
      <div className="bg-white rounded-xl shadow-sm p-5">
        <h2 className="font-semibold text-gray-900 mb-3">Historique</h2>
        <p className="text-sm text-gray-400 text-center py-4">Aucune transaction enregistrée</p>
      </div>
    </div>
  )
}
