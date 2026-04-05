import { Link } from 'react-router-dom'
import { Plus, Eye, AlertTriangle, FileText } from 'lucide-react'
import { useLeases, useUpdateLease } from '../../../hooks/useLeases'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: 'Actif', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  EXPIRED: { label: 'Expire', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  TERMINATED: { label: 'Resilie', cls: 'bg-red-50 text-red-700 border-red-100' },
}

export default function LeasesPage() {
  const { data: leases = [], isLoading } = useLeases()
  const updateLease = useUpdateLease()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contrats</h1>
          <p className="text-sm text-gray-500 mt-0.5">{leases.length} contrat{leases.length > 1 ? 's' : ''}</p>
        </div>
        <Link to="/leases/new" className="flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" /> Nouveau contrat
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl" />)}</div>
      ) : leases.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <FileText className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">Aucun contrat de bail</p>
          <p className="text-gray-400 text-sm mt-1 mb-6">Creez votre premier bail</p>
          <Link to="/leases/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-semibold rounded-xl">
            <Plus className="w-4 h-4" /> Creer un contrat
          </Link>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Bien</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Locataire</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Loyer</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Debut</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Statut</th>
                <th className="px-5 py-3.5 text-right text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leases.map((l) => {
                const cfg = STATUS_CFG[l.status]
                return (
                  <tr key={l.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-900 truncate max-w-[160px]">{l.property?.name}</p>
                      <p className="text-xs text-gray-400">{l.property?.city}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-700">{l.tenant?.firstName} {l.tenant?.lastName}</td>
                    <td className="px-5 py-3.5 hidden md:table-cell font-semibold">{fmt(l.rentAmount)}</td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-gray-500">{new Date(l.startDate).toLocaleDateString('fr-FR')}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${cfg.cls}`}>{cfg.label}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link to={`/leases/${l.id}`} className="p-2 rounded-lg text-gray-400 hover:text-[#1E3A5F] hover:bg-[#1E3A5F]/5 transition-colors">
                          <Eye className="w-4 h-4" />
                        </Link>
                        {l.status === 'ACTIVE' && (
                          <button
                            onClick={() => { if (confirm('Resilier ce contrat ?')) updateLease.mutate({ id: l.id, data: { status: 'TERMINATED' } }) }}
                            className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <AlertTriangle className="w-4 h-4" />
                          </button>
                        )}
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
