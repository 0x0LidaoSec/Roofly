import { useQuery } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service'
import { currencyService } from '../../services/currency.service'

const STATUS_COLORS: Record<string, string> = { AVAILABLE: 'bg-green-100 text-green-700', RENTED: 'bg-blue-100 text-blue-700', MAINTENANCE: 'bg-yellow-100 text-yellow-700' }
const STATUS_LABELS: Record<string, string> = { AVAILABLE: 'Disponible', RENTED: 'Loué', MAINTENANCE: 'Maintenance' }

export default function AdminPropertiesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-properties'],
    queryFn: adminService.getAllProperties,
  })

  const properties = data?.properties ?? data ?? []

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Biens immobiliers</h1>
        <span className="text-sm text-gray-500">{properties.length} biens</span>
      </div>

      {isLoading ? (
        <div className="space-y-2 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Bien</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Propriétaire</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Type</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Loyer</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {properties.map((p: { id: string; name: string; city: string; country: string; type: string; rentAmount: number; currency: string; status: string; owner?: { firstName: string; lastName: string } }) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.city}, {p.country}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.owner ? `${p.owner.firstName} ${p.owner.lastName}` : '—'}</td>
                  <td className="px-4 py-3 text-gray-500">{p.type}</td>
                  <td className="px-4 py-3 font-semibold text-[#1E3A5F]">{currencyService.format(p.rentAmount, p.currency)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[p.status] ?? 'bg-gray-100 text-gray-500'}`}>{STATUS_LABELS[p.status] ?? p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {properties.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">Aucun bien</p>}
        </div>
      )}
    </div>
  )
}
