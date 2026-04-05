import { useQuery } from '@tanstack/react-query'
import { Building2 } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { currencyService } from '../../services/currency.service'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  AVAILABLE: { label: 'Disponible', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  RENTED: { label: 'Loue', cls: 'bg-blue-50 text-blue-700 border-blue-100' },
  MAINTENANCE: { label: 'Maintenance', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
}

export default function AdminPropertiesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-properties'],
    queryFn: adminService.getAllProperties,
  })

  const properties = data?.properties ?? data ?? []

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Biens immobiliers</h1>
          <p className="text-sm text-gray-500 mt-0.5">{properties.length} bien{properties.length > 1 ? 's' : ''}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : properties.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Building2 className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">Aucun bien</p>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Bien</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Proprietaire</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Type</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Loyer</th>
                  <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {properties.map((p: { id: string; name: string; city: string; country: string; type: string; rentAmount: number; currency: string; status: string; owner?: { firstName: string; lastName: string } }) => {
                  const cfg = STATUS_CFG[p.status]
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.city}, {p.country}</p>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600 text-xs">{p.owner ? `${p.owner.firstName} ${p.owner.lastName}` : '—'}</td>
                      <td className="px-5 py-3.5 hidden md:table-cell text-gray-500 text-xs">{p.type}</td>
                      <td className="px-5 py-3.5 font-semibold text-[#1E3A5F]">{currencyService.format(p.rentAmount, p.currency)}</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${cfg?.cls ?? 'bg-gray-100 text-gray-500 border-gray-200'}`}>{cfg?.label ?? p.status}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
