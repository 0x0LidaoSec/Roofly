import { useAuthStore } from '../../store/authStore'

export default function AdminSettingsPage() {
  const user = useAuthStore((s) => s.user)

  return (
    <div className="p-4 md:p-6 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Paramètres administrateur</h1>

      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
        <h2 className="font-semibold text-gray-900">Compte admin</h2>
        <div className="flex justify-between"><span className="text-gray-500">Prénom</span><span>{user?.firstName}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Nom</span><span>{user?.lastName}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Email</span><span>{user?.email}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Rôle</span><span className="font-medium text-red-600">ADMIN</span></div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
        <h2 className="font-semibold text-gray-900">Plateforme</h2>
        <div className="flex justify-between"><span className="text-gray-500">Version</span><span>Roofly v1.0</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Région</span><span>Afrique subsaharienne</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Paiements</span><span>CinetPay, Flutterwave, FedaPay</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Emails</span><span>Resend</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Monitoring</span><span>Sentry</span></div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-700">
        <p className="font-medium mb-1">⚙️ Actions système</p>
        <p className="text-xs">Les actions avancées (purge cache, recalcul, migration) doivent être effectuées via l'API ou la console Supabase directement.</p>
      </div>
    </div>
  )
}
