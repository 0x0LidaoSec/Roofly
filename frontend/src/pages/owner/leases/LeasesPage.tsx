import { Link } from 'react-router-dom'
import { useLeases, useUpdateLease } from '../../../hooks/useLeases'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_LABELS: Record<string, string> = { ACTIVE: 'Actif', EXPIRED: 'Expiré', TERMINATED: 'Résilié' }
const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  EXPIRED: 'bg-gray-100 text-gray-600',
  TERMINATED: 'bg-red-100 text-red-700',
}

export default function LeasesPage() {
  const { data: leases = [], isLoading } = useLeases()
  const updateLease = useUpdateLease()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contrats</h1>
          <p className="text-sm text-gray-500">{leases.length} contrat{leases.length > 1 ? 's' : ''}</p>
        </div>
        <Link to="/leases/new" className="px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg hover:bg-[#162d4a] transition-colors">
          + Nouveau contrat
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-xl" />)}</div>
      ) : leases.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">📄</p>
          <p className="text-gray-500">Aucun contrat de bail</p>
          <Link to="/leases/new" className="mt-4 inline-block px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg">Créer un contrat</Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Bien</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Locataire</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Loyer</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Début</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leases.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 truncate max-w-[120px]">{l.property?.name}</p>
                    <p className="text-xs text-gray-400">{l.property?.city}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{l.tenant?.firstName} {l.tenant?.lastName}</td>
                  <td className="px-4 py-3 hidden md:table-cell font-medium">{fmt(l.rentAmount)}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500">{new Date(l.startDate).toLocaleDateString('fr-FR')}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[l.status]}`}>
                      {STATUS_LABELS[l.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/leases/${l.id}`} className="text-xs px-2 py-1 rounded bg-[#1E3A5F] text-white hover:bg-[#162d4a]">Voir</Link>
                      {l.status === 'ACTIVE' && (
                        <button
                          onClick={() => { if (confirm('Résilier ce contrat ?')) updateLease.mutate({ id: l.id, data: { status: 'TERMINATED' } }) }}
                          className="text-xs px-2 py-1 rounded border border-red-100 text-red-500 hover:bg-red-50"
                        >Résilier</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
