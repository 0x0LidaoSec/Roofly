import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Trash2, Receipt } from 'lucide-react'
import { useExpenses, useDeleteExpense } from '../../../hooks/useExpenses'
import { useProperties } from '../../../hooks/useProperties'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const TYPE_CFG: Record<string, { label: string; cls: string }> = {
  REPAIRS: { label: 'Reparations', cls: 'bg-orange-50 text-orange-700 border-orange-100' },
  TAXES: { label: 'Taxes', cls: 'bg-blue-50 text-blue-700 border-blue-100' },
  INSURANCE: { label: 'Assurance', cls: 'bg-violet-50 text-violet-700 border-violet-100' },
  MANAGEMENT: { label: 'Gestion', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  OTHER: { label: 'Autre', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export default function ExpensesPage() {
  const [propertyFilter, setPropertyFilter] = useState('')
  const { data: expenses = [], isLoading } = useExpenses(propertyFilter || undefined)
  const { data: properties = [] } = useProperties()
  const deleteExpense = useDeleteExpense()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Charges</h1>
          <p className="text-sm text-gray-500 mt-0.5">{expenses.length} charge{expenses.length > 1 ? 's' : ''} — Total : <span className="font-semibold text-gray-700">{fmt(total)}</span></p>
        </div>
        <Link to="/expenses/new" className="flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" /> Ajouter une charge
        </Link>
      </div>

      <select value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)} className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all">
        <option value="">Tous les biens</option>
        {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : expenses.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Receipt className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">Aucune charge enregistree</p>
          <p className="text-gray-400 text-sm mt-1 mb-6">Suivez vos depenses par propriete</p>
          <Link to="/expenses/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-semibold rounded-xl">
            <Plus className="w-4 h-4" /> Ajouter une charge
          </Link>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Bien</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Type</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">Date</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Montant</th>
                <th className="px-5 py-3.5 text-right text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {expenses.map((e) => {
                const tc = TYPE_CFG[e.type]
                return (
                  <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 text-gray-700 font-medium">{e.property?.name}</td>
                    <td className="px-5 py-3.5"><span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${tc?.cls}`}>{tc?.label}</span></td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-gray-500">{new Date(e.date).toLocaleDateString('fr-FR')}</td>
                    <td className="px-5 py-3.5 font-semibold">{fmt(e.amount)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => { if (confirm('Supprimer cette charge ?')) deleteExpense.mutate(e.id) }} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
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
