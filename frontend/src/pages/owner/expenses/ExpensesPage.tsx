import { useExpenses, useDeleteExpense } from '../../../hooks/useExpenses'
import { useProperties } from '../../../hooks/useProperties'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'
import { Link } from 'react-router-dom'
import { useState } from 'react'

const TYPE_LABELS: Record<string, string> = { REPAIRS: 'Réparations', TAXES: 'Taxes', INSURANCE: 'Assurance', MANAGEMENT: 'Gestion', OTHER: 'Autre' }

export default function ExpensesPage() {
  const [propertyFilter, setPropertyFilter] = useState('')
  const { data: expenses = [], isLoading } = useExpenses(propertyFilter || undefined)
  const { data: properties = [] } = useProperties()
  const deleteExpense = useDeleteExpense()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Charges</h1>
          <p className="text-sm text-gray-500">{expenses.length} charge{expenses.length > 1 ? 's' : ''} · Total : {fmt(total)}</p>
        </div>
        <Link to="/expenses/new" className="px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg hover:bg-[#162d4a] transition-colors">+ Ajouter une charge</Link>
      </div>

      <select value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]">
        <option value="">Tous les biens</option>
        {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}</div>
      ) : expenses.length === 0 ? (
        <div className="text-center py-16"><p className="text-4xl mb-3">📋</p><p className="text-gray-500">Aucune charge enregistrée</p><Link to="/expenses/new" className="mt-4 inline-block px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg">Ajouter une charge</Link></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Bien</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Type</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Date</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Montant</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {expenses.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-700">{e.property?.name}</td>
                  <td className="px-4 py-3"><span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">{TYPE_LABELS[e.type]}</span></td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500">{new Date(e.date).toLocaleDateString('fr-FR')}</td>
                  <td className="px-4 py-3 font-semibold">{fmt(e.amount)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => { if (confirm('Supprimer cette charge ?')) deleteExpense.mutate(e.id) }} className="text-xs px-2 py-1 rounded border border-red-100 text-red-500 hover:bg-red-50">🗑</button>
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
