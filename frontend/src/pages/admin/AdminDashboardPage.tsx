import { useQuery } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service'
import { currencyService } from '../../services/currency.service'

interface AdminStats {
  totalUsers: number
  totalOwners: number
  totalTenants: number
  totalProperties: number
  totalRevenue: number
  activeSubscriptions: number
  pendingReports: number
  newUsersThisMonth: number
}

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: adminService.getStats,
  })

  const kpis = [
    { label: 'Utilisateurs', value: stats?.totalUsers ?? 0, icon: '👥', color: 'border-blue-400' },
    { label: 'Propriétaires', value: stats?.totalOwners ?? 0, icon: '🏠', color: 'border-[#1E3A5F]' },
    { label: 'Locataires', value: stats?.totalTenants ?? 0, icon: '🔑', color: 'border-green-500' },
    { label: 'Biens', value: stats?.totalProperties ?? 0, icon: '🏢', color: 'border-purple-400' },
    { label: 'Revenus', value: currencyService.format(stats?.totalRevenue ?? 0, 'EUR'), icon: '💰', color: 'border-yellow-400' },
    { label: 'Abonnements actifs', value: stats?.activeSubscriptions ?? 0, icon: '📋', color: 'border-orange-400' },
    { label: 'Signalements', value: stats?.pendingReports ?? 0, icon: '⚠️', color: 'border-red-400' },
    { label: 'Nouveaux ce mois', value: stats?.newUsersThisMonth ?? 0, icon: '✨', color: 'border-teal-400' },
  ]

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Panel administrateur</h1>
        <p className="text-sm text-gray-500 mt-1">Vue globale de la plateforme Roofly</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[...Array(8)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div key={k.label} className={`bg-white rounded-xl p-4 shadow-sm border-l-4 ${k.color}`}>
              <p className="text-xs text-gray-500">{k.label}</p>
              <p className="text-xl font-bold text-gray-900 mt-1">{typeof k.value === 'number' ? k.value.toLocaleString('fr-FR') : k.value}</p>
              <span className="text-lg">{k.icon}</span>
            </div>
          ))}
        </div>
      )}

      {/* Liens rapides */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { to: '/admin/users', label: 'Gérer les utilisateurs', icon: '👥' },
          { to: '/admin/properties', label: 'Voir tous les biens', icon: '🏠' },
          { to: '/admin/payments', label: 'Tous les paiements', icon: '💳' },
          { to: '/admin/reports', label: 'Signalements', icon: '⚠️' },
          { to: '/admin/subscriptions', label: 'Abonnements', icon: '📋' },
          { to: '/admin/settings', label: 'Paramètres admin', icon: '⚙️' },
        ].map((link) => (
          <a key={link.to} href={link.to} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex items-center gap-3 border border-gray-100">
            <span className="text-2xl">{link.icon}</span>
            <span className="text-sm font-medium text-gray-700">{link.label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
