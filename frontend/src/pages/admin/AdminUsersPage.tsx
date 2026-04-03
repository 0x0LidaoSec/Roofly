import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service'

const PLAN_COLORS: Record<string, string> = { FREE: 'bg-gray-100 text-gray-600', STARTER: 'bg-blue-100 text-blue-700', PRO: 'bg-orange-100 text-[#F97316]', BUSINESS: 'bg-[#1E3A5F] text-white' }
const ROLE_LABELS: Record<string, string> = { OWNER: 'Propriétaire', TENANT: 'Locataire', ADMIN: 'Admin' }

export default function AdminUsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [plan, setPlan] = useState('')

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
    <div className="p-4 md:p-6 space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>

      {/* Filtres */}
      <div className="flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher nom, email..."
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F2937] flex-1 min-w-48"
        />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none">
          <option value="">Tous rôles</option>
          <option value="OWNER">Propriétaire</option>
          <option value="TENANT">Locataire</option>
          <option value="ADMIN">Admin</option>
        </select>
        <select value={plan} onChange={(e) => setPlan(e.target.value)} className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none">
          <option value="">Tous plans</option>
          <option value="FREE">Free</option>
          <option value="STARTER">Starter</option>
          <option value="PRO">Pro</option>
          <option value="BUSINESS">Business</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-2 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Utilisateur</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Rôle</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Plan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u: { id: string; firstName: string; lastName: string; email: string; role: string; plan: string; isActive: boolean }) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{u.firstName} {u.lastName}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-600">{ROLE_LABELS[u.role] ?? u.role}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${PLAN_COLORS[u.plan] ?? 'bg-gray-100'}`}>{u.plan}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {u.isActive ? 'Actif' : 'Suspendu'}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    <Link to={`/admin/users/${u.id}`} className="text-xs text-[#1E3A5F] hover:underline">Voir</Link>
                    <button
                      onClick={() => toggleMutation.mutate(u.id)}
                      className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                    >
                      {u.isActive ? 'Suspendre' : 'Activer'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">Aucun utilisateur trouvé</p>}
        </div>
      )}
    </div>
  )
}
