import { Link } from 'react-router-dom'
import { CreditCard, Check, Clock, ChevronRight, Zap } from 'lucide-react'
import { useAuthStore } from '../../../store/authStore'

const PLAN_CFG: Record<string, { label: string; cls: string; next: string }> = {
  FREE: { label: 'Gratuit', cls: 'bg-gray-100 text-gray-700 border-gray-200', next: 'Starter' },
  STARTER: { label: 'Starter', cls: 'bg-blue-50 text-blue-700 border-blue-100', next: 'Pro' },
  PRO: { label: 'Pro', cls: 'bg-[#F97316]/10 text-[#F97316] border-[#F97316]/20', next: 'Business' },
  BUSINESS: { label: 'Business', cls: 'bg-[#1E3A5F] text-white border-[#1E3A5F]', next: '' },
}

export default function BillingPage() {
  const user = useAuthStore((s) => s.user)
  const plan = user?.plan ?? 'FREE'
  const cfg = PLAN_CFG[plan] ?? PLAN_CFG['FREE']

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Facturation</h1>

      {/* Plan actuel */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1E3A5F]/8 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-[#1E3A5F]" />
          </div>
          <h2 className="font-semibold text-gray-900">Plan actuel</h2>
        </div>
        <div className="flex items-center justify-between">
          <span className={`text-xs px-3 py-1.5 rounded-full font-semibold border ${cfg.cls}`}>{cfg.label}</span>
          {user?.trialEndsAt && new Date(user.trialEndsAt) > new Date() && (
            <span className="flex items-center gap-1.5 text-xs bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full border border-amber-100 font-medium">
              <Clock className="w-3 h-3" /> Essai jusqu'au {new Date(user.trialEndsAt).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>

        {cfg.next && (
          <div className="bg-[#1E3A5F]/5 border border-[#1E3A5F]/10 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-[#F97316]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm">Passez au plan {cfg.next}</p>
                <p className="text-gray-500 text-xs mt-0.5">Debloquez plus de biens et de fonctionnalites avancees.</p>
                <Link to="/pricing" className="inline-flex items-center gap-1 mt-3 px-4 py-2 bg-[#F97316] text-white rounded-xl text-xs font-semibold hover:bg-orange-600 transition-colors shadow-sm">
                  Voir les offres <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modes de paiement */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Modes de paiement acceptes</h2>
        <div className="grid grid-cols-2 gap-2">
          {['CinetPay', 'Flutterwave', 'FedaPay', 'KKiaPay', 'Hub2'].map((gw) => (
            <div key={gw} className="flex items-center gap-2 text-gray-700 bg-gray-50 rounded-xl px-3.5 py-2.5 text-xs font-medium">
              <Check className="w-3.5 h-3.5 text-emerald-500" /> {gw}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 pt-1">Paiements securises via les principaux agregateurs panafricains (Mobile Money, carte bancaire).</p>
      </div>

      {/* Historique */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Historique</h2>
        <div className="text-center py-8">
          <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
            <CreditCard className="w-7 h-7 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">Aucune transaction enregistree</p>
        </div>
      </div>
    </div>
  )
}
