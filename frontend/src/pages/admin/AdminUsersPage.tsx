import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Search, Eye, Users, Crown } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { ManagePlanModal } from '../../components/admin/ManagePlanModal'

interface AdminUser {
  id: string
  firstName: string
  lastName: string
  email: string
  role: string
  plan: string
  isActive: boolean
  trialPlan?: string | null
  trialEndsAt?: string | null
}

const PLAN_CFG: Record<string, { cls: string }> = {
  FREE: { cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  STARTER: { cls: 'bg-blue-50 text-blue-700 border-blue-100' },
  PRO: { cls: 'bg-[#F97316]/10 text-[#F97316] border-[#F97316]/20' },
  BUSINESS: { cls: 'bg-[#1E3A5F] text-white border-[#1E3A5F]' },
}
const ROLE_I18N: Record<string, string> = { OWNER: 'admin.owner', TENANT: 'admin.tenant', ADMIN: 'auth.administrator' }

const inputClass = 'bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F2937]/15 focus:border-[#1F2937] transition-all placeholder-gray-300'

export default function AdminUsersPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [plan, setPlan] = useState('')
  const [planUser, setPlanUser] = useState<AdminUser | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', { search, role, plan }],
    queryFn: () => adminService.getUsers({ search: search || undefined, role: role || undefined, plan: plan || undefined }),
  })

  const toggleMutation = useMutation({
    mutationFn: (id: string) => adminService.toggleUserActive(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  })

  const users = data?.users ?? data ?? []

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header">
        <h1 className="text-2xl font-bold text-gray-900">{t('admin.users')}</h1>
        <p className="text-sm text-gray-500 mt-0.5">{t('admin.userCount', { count: users.length })}</p>
      </div>

      {/* Filtres */}
      <div className="dash-actions flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('admin.searchUsers')} className={`${inputClass} w-full pl-10`} />
        </div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
          <option value="">{t('admin.allRoles')}</option>
          <option value="OWNER">{t('admin.owner')}</option>
          <option value="TENANT">{t('admin.tenant')}</option>
          <option value="ADMIN">{t('auth.administrator')}</option>
        </select>
        <select value={plan} onChange={(e) => setPlan(e.target.value)} className={inputClass}>
          <option value="">{t('admin.allPlans')}</option>
          <option value="FREE">Free</option>
          <option value="STARTER">Starter</option>
          <option value="PRO">Pro</option>
          <option value="BUSINESS">Business</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : users.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Users className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">{t('admin.noUsersFound')}</p>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('admin.users')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase hidden md:table-cell whitespace-nowrap">{t('admin.role')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase hidden md:table-cell whitespace-nowrap">{t('admin.planCol')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('admin.statusCol')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-right text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('admin.actionsCol')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u: AdminUser) => {
                  const planCfg = PLAN_CFG[u.plan]
                  return (
                    <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-3 md:px-5 py-3 md:py-3.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#1F2937]/8 text-[#1F2937] flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                            {u.firstName?.[0]}{u.lastName?.[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">{u.firstName} {u.lastName}</p>
                            <p className="text-xs text-gray-400 truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 hidden md:table-cell text-gray-600 text-xs whitespace-nowrap">{t(ROLE_I18N[u.role] ?? u.role)}</td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 hidden md:table-cell">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border whitespace-nowrap ${planCfg?.cls ?? 'bg-gray-100'}`}>{u.plan}</span>
                          {u.trialPlan && u.trialEndsAt && (
                            <span
                              className="text-[9px] px-2 py-0.5 rounded-full bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/20 font-semibold whitespace-nowrap"
                              title={`Essai ${u.trialPlan} — expire ${new Date(u.trialEndsAt).toLocaleDateString('fr-FR')}`}
                            >
                              Essai {u.trialPlan}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5">
                        <span className={`text-[10px] px-2 md:px-2.5 py-1 rounded-full font-semibold border whitespace-nowrap ${u.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                          {u.isActive ? t('admin.active') : t('admin.suspended')}
                        </span>
                      </td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5 md:gap-2">
                          <button
                            onClick={() => setPlanUser(u)}
                            className="flex items-center gap-1.5 text-xs px-2.5 md:px-3 py-1.5 rounded-lg font-semibold transition-all bg-gradient-to-r from-[#1E3A5F] to-[#2a5080] text-white hover:shadow-md hover:shadow-[#1E3A5F]/20 whitespace-nowrap"
                            title="Gérer le plan"
                          >
                            <Crown className="w-3 h-3" />
                            Plan
                          </button>
                          <Link to={`/admin/users/${u.id}`} className="p-2 rounded-lg text-gray-400 hover:text-[#1E3A5F] hover:bg-[#1E3A5F]/5 transition-colors" title="Détails">
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button onClick={() => toggleMutation.mutate(u.id)} className="hidden sm:inline-flex text-xs px-2.5 md:px-3 py-1.5 rounded-lg font-medium transition-colors border border-gray-200 text-gray-500 hover:bg-gray-50 whitespace-nowrap">
                            {u.isActive ? t('admin.suspend') : t('admin.activate')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {planUser && (
        <ManagePlanModal user={planUser} onClose={() => setPlanUser(null)} />
      )}
    </div>
  )
}
