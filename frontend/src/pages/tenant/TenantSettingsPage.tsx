import { useAuthStore } from '../../store/authStore'

export default function TenantSettingsPage() {
  const user = useAuthStore((s) => s.user)

  return (
    <div className="p-4 md:p-6 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
        <h2 className="font-semibold text-gray-900">Mon profil</h2>
        <div className="flex justify-between"><span className="text-gray-500">Prénom</span><span>{user?.firstName}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Nom</span><span>{user?.lastName}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Email</span><span>{user?.email}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Pays</span><span>{user?.country}</span></div>
      </div>
    </div>
  )
}
