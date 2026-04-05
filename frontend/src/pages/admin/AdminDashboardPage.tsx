import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Users, Home, Key, Building2, Banknote, CreditCard, AlertTriangle, Sparkles, ChevronRight, Settings } from 'lucide-react'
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

const kpiConfig: Array<{ key: keyof AdminStats; label: string; icon: typeof Users; iconCls: string; isCurrency?: boolean }> = [
  { key: 'totalUsers', label: 'Utilisateurs', icon: Users, iconCls: 'bg-blue-50 text-blue-600' },
  { key: 'totalOwners', label: 'Proprietaires', icon: Home, iconCls: 'bg-[#1E3A5F]/8 text-[#1E3A5F]' },
  { key: 'totalTenants', label: 'Locataires', icon: Key, iconCls: 'bg-emerald-50 text-emerald-600' },
  { key: 'totalProperties', label: 'Biens', icon: Building2, iconCls: 'bg-violet-50 text-violet-600' },
  { key: 'totalRevenue', label: 'Revenus', icon: Banknote, iconCls: 'bg-amber-50 text-amber-600', isCurrency: true },
  { key: 'activeSubscriptions', label: 'Abonnements actifs', icon: CreditCard, iconCls: 'bg-[#F97316]/10 text-[#F97316]' },
  { key: 'pendingReports', label: 'Signalements', icon: AlertTriangle, iconCls: 'bg-red-50 text-red-500' },
  { key: 'newUsersThisMonth', label: 'Nouveaux ce mois', icon: Sparkles, iconCls: 'bg-teal-50 text-teal-600' },
]

const quickLinks = [
  { to: '/admin/users', label: 'Gerer les utilisateurs', icon: Users, iconCls: 'bg-blue-50 text-blue-600' },
  { to: '/admin/properties', label: 'Voir tous les biens', icon: Building2, iconCls: 'bg-violet-50 text-violet-600' },
  { to: '/admin/payments', label: 'Tous les paiements', icon: Banknote, iconCls: 'bg-emerald-50 text-emerald-600' },
  { to: '/admin/reports', label: 'Signalements', icon: AlertTriangle, iconCls: 'bg-red-50 text-red-500' },
  { to: '/admin/subscriptions', label: 'Abonnements', icon: CreditCard, iconCls: 'bg-[#F97316]/10 text-[#F97316]' },
  { to: '/admin/settings', label: 'Parametres admin', icon: Settings, iconCls: 'bg-gray-100 text-gray-600' },
]

export default function AdminDashboardPage() {
  const { data: stats, isLoading } = useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: adminService.getStats,
  })

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-display text-3xl md:text-4xl text-gray-900 font-light">Panel administrateur</h1>
        <p className="text-sm text-gray-400 mt-2">Vue globale de la plateforme Roofly</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[...Array(8)].map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpiConfig.map((k) => {
            const Icon = k.icon
            const raw = stats?.[k.key as keyof AdminStats] ?? 0
            const value = k.isCurrency ? currencyService.format(raw as number, 'EUR') : (raw as number).toLocaleString('fr-FR')
            return (
              <div key={k.key} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className={`w-10 h-10 rounded-xl ${k.iconCls} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xl font-bold text-gray-900">{value}</p>
                <p className="text-[10px] text-gray-400 tracking-[0.15em] uppercase mt-1">{k.label}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Liens rapides */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {quickLinks.map((link) => {
          const Icon = link.icon
          return (
            <Link key={link.to} to={link.to} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all group">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${link.iconCls} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors flex-1">{link.label}</span>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
