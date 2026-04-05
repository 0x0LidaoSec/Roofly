import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Eye, Pencil, Trash2, Users, Phone } from 'lucide-react'
import { useTenants, useDeleteTenant } from '../../../hooks/useTenants'

export default function TenantsPage() {
  const { data: tenants = [], isLoading } = useTenants()
  const deleteTenant = useDeleteTenant()
  const [search, setSearch] = useState('')

  const filtered = tenants.filter((t) =>
    `${t.firstName} ${t.lastName} ${t.phone}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Locataires</h1>
          <p className="text-sm text-gray-500 mt-0.5">{tenants.length} locataire{tenants.length > 1 ? 's' : ''}</p>
        </div>
        <Link to="/tenants/new" className="flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" /> Ajouter
        </Link>
      </div>

      <div className="dash-actions relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par nom ou telephone..."
          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Users className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">{search ? 'Aucun resultat' : 'Aucun locataire'}</p>
          <p className="text-gray-400 text-sm mt-1 mb-6">{search ? 'Essayez un autre terme' : 'Ajoutez votre premier locataire'}</p>
          {!search && (
            <Link to="/tenants/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-semibold rounded-xl hover:bg-[#162d4a]">
              <Plus className="w-4 h-4" /> Ajouter un locataire
            </Link>
          )}
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Desktop table */}
          <table className="w-full text-sm hidden md:table">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Nom</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Telephone</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Bail actif</th>
                <th className="px-5 py-3.5 text-right text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((t) => {
                const activeLease = t.leases?.[0]
                return (
                  <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#1E3A5F]/8 text-[#1E3A5F] flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {t.firstName[0]}{t.lastName[0]}
                        </div>
                        <p className="font-medium text-gray-900">{t.firstName} {t.lastName}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{t.phone}</td>
                    <td className="px-5 py-3.5">
                      {activeLease ? (
                        <span className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full font-medium border border-blue-100">{activeLease.property?.name}</span>
                      ) : (
                        <span className="text-xs text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link to={`/tenants/${t.id}`} className="p-2 rounded-lg text-gray-400 hover:text-[#1E3A5F] hover:bg-[#1E3A5F]/5 transition-colors"><Eye className="w-4 h-4" /></Link>
                        <Link to={`/tenants/${t.id}/edit`} className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"><Pencil className="w-4 h-4" /></Link>
                        <button onClick={() => { if (confirm('Supprimer ce locataire ?')) deleteTenant.mutate(t.id) }} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-gray-50">
            {filtered.map((t) => {
              const activeLease = t.leases?.[0]
              return (
                <Link key={t.id} to={`/tenants/${t.id}`} className="flex items-center gap-3 p-4 hover:bg-gray-50/50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-[#1E3A5F]/8 text-[#1E3A5F] flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {t.firstName[0]}{t.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm">{t.firstName} {t.lastName}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                      <Phone className="w-3 h-3" /> {t.phone}
                    </div>
                  </div>
                  {activeLease && (
                    <span className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full font-medium">{activeLease.property?.name}</span>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
