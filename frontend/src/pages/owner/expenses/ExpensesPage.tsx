import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2, Receipt } from 'lucide-react'
import { useExpenses, useDeleteExpense } from '../../../hooks/useExpenses'
import { useProperties } from '../../../hooks/useProperties'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const EXPENSE_TYPE_I18N: Record<string, { key: string; cls: string }> = {
  REPAIRS: { key: 'ownerPages.expenseTypes.REPAIRS', cls: 'bg-orange-50 text-orange-700 border-orange-100' },
  TAXES: { key: 'ownerPages.expenseTypes.TAXES', cls: 'bg-blue-50 text-blue-700 border-blue-100' },
  INSURANCE: { key: 'ownerPages.expenseTypes.INSURANCE', cls: 'bg-violet-50 text-violet-700 border-violet-100' },
  MANAGEMENT: { key: 'ownerPages.expenseTypes.MANAGEMENT', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  OTHER: { key: 'ownerPages.expenseTypes.OTHER', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export default function ExpensesPage() {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR'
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
          <h1 className="text-2xl font-bold text-gray-900">{t('nav.expenses')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('ownerPages.expensesCount', { count: expenses.length })} — {t('common.total')} : <span className="font-semibold text-gray-700">{fmt(total)}</span></p>
        </div>
        <Link to="/expenses/new" className="flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" /> {t('ownerPages.addExpense')}
        </Link>
      </div>

      <select value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)} className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all">
        <option value="">{t('ownerPages.allProperties')}</option>
        {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : expenses.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Receipt className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">{t('ownerPages.noExpenses')}</p>
          <p className="text-gray-400 text-sm mt-1 mb-6">{t('ownerPages.trackExpenses')}</p>
          <Link to="/expenses/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-semibold rounded-xl">
            <Plus className="w-4 h-4" /> {t('ownerPages.addExpense')}
          </Link>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">{t('nav.properties')}</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">{t('ownerPages.type')}</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden md:table-cell">{t('common.date')}</th>
                <th className="px-5 py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">{t('common.amount')}</th>
                <th className="px-5 py-3.5 text-right text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {expenses.map((e) => {
                const tc = EXPENSE_TYPE_I18N[e.type]
                return (
                  <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 text-gray-700 font-medium">{e.property?.name}</td>
                    <td className="px-5 py-3.5"><span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${tc?.cls}`}>{tc ? t(tc.key) : e.type}</span></td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-gray-500">{new Date(e.date).toLocaleDateString(locale)}</td>
                    <td className="px-5 py-3.5 font-semibold">{fmt(e.amount)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => { if (confirm(t('ownerPages.confirmDeleteExpense'))) deleteExpense.mutate(e.id) }} className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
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
