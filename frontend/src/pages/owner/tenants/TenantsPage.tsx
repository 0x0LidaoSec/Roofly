import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTenants, useDeleteTenant } from '../../../hooks/useTenants'

export default function TenantsPage() {
  const { data: tenants = [], isLoading } = useTenants()
  const deleteTenant = useDeleteTenant()
  const [search, setSearch] = useState('')

  const filtered = tenants.filter((t) =>
    `${t.firstName} ${t.lastName} ${t.phone}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Locataires</h1>
          <p className="text-sm text-gray-500">{tenants.length} locataire{tenants.length > 1 ? 's' : ''}</p>
        </div>
        <Link to="/tenants/new" className="px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg hover:bg-[#162d4a] transition-colors">
          + Ajouter
        </Link>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Rechercher par nom ou téléphone..."
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
      />

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">👤</p>
          <p className="text-gray-500">{search ? 'Aucun résultat' : 'Aucun locataire'}</p>
          {!search && <Link to="/tenants/new" className="mt-4 inline-block px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg">Ajouter un locataire</Link>}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Nom</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Téléphone</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Bail actif</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((t) => {
                const activeLease = t.leases?.[0]
                return (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{t.firstName} {t.lastName}</p>
                      <p className="text-xs text-gray-400 md:hidden">{t.phone}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-gray-600">{t.phone}</td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {activeLease ? (
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">{activeLease.property?.name}</span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/tenants/${t.id}`} className="text-xs px-2 py-1 rounded bg-[#1E3A5F] text-white hover:bg-[#162d4a]">Voir</Link>
                        <Link to={`/tenants/${t.id}/edit`} className="text-xs px-2 py-1 rounded border border-gray-200 text-gray-600 hover:bg-gray-50">Modifier</Link>
                        <button
                          onClick={() => { if (confirm('Supprimer ce locataire ?')) deleteTenant.mutate(t.id) }}
                          className="text-xs px-2 py-1 rounded border border-red-100 text-red-500 hover:bg-red-50"
                        >🗑</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
