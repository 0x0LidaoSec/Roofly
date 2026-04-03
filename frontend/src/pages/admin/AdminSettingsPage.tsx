import { User, Mail, Shield, Calendar, Server, CreditCard, Bell, Activity } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

export default function AdminSettingsPage() {
  const user = useAuthStore((s) => s.user)

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Parametres administrateur</h1>

      {/* Compte admin */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#1F2937]/8 flex items-center justify-center">
            <Shield className="w-5 h-5 text-[#1F2937]" />
          </div>
          <h2 className="font-semibold text-gray-900">Compte admin</h2>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><User className="w-4 h-4" /> Nom</span>
            <span className="font-semibold text-gray-900">{user?.firstName} {user?.lastName}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Mail className="w-4 h-4" /> Email</span>
            <span className="font-medium text-gray-700">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Shield className="w-4 h-4" /> Role</span>
            <span className="font-semibold text-red-600">ADMIN</span>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> Membre depuis</span>
            <span className="font-medium text-gray-700">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : '—'}</span>
          </div>
        </div>
      </div>

      {/* Plateforme */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Server className="w-5 h-5 text-blue-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Plateforme</h2>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Activity className="w-4 h-4" /> Version</span>
            <span className="font-semibold text-gray-900">Roofly v1.0</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Server className="w-4 h-4" /> Region</span>
            <span className="font-medium text-gray-700">Afrique subsaharienne</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><CreditCard className="w-4 h-4" /> Paiements</span>
            <span className="font-medium text-gray-700">CinetPay, Flutterwave, FedaPay</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Bell className="w-4 h-4" /> Emails</span>
            <span className="font-medium text-gray-700">Resend</span>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="flex items-center gap-2 text-gray-400"><Activity className="w-4 h-4" /> Monitoring</span>
            <span className="font-medium text-gray-700">Sentry</span>
          </div>
        </div>
      </div>

      {/* Note systeme */}
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Server className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Actions systeme</p>
            <p className="text-xs text-gray-600 mt-1">Les actions avancees (purge cache, recalcul, migration) doivent etre effectuees via l'API ou la console Supabase directement.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
