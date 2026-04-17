import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, Check, Eye, Banknote, X } from 'lucide-react'
import { usePayments, useUpdatePaymentStatus, useCreatePayment } from '../../../hooks/usePayments'
import { useLeases } from '../../../hooks/useLeases'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_I18N: Record<string, { key: string; cls: string }> = {
  PAID: { key: 'payment.statuses.PAID', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  PENDING: { key: 'payment.statuses.PENDING', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
  LATE: { key: 'payment.statuses.LATE', cls: 'bg-red-50 text-red-700 border-red-100' },
  FAILED: { key: 'payment.statuses.FAILED', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

const FILTER_KEYS: [string, string][] = [
  ['', 'ownerPages.allFilter'],
  ['PENDING', 'payment.statuses.PENDING'],
  ['PAID', 'payment.statuses.PAID'],
  ['LATE', 'payment.statuses.LATE'],
]

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'

export default function PaymentsPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') ?? '')
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState({ leaseId: '', amount: '', month: '', dueDate: '', method: 'CASH' })

  const { data: payments = [], isLoading } = usePayments(statusFilter ? { status: statusFilter } : undefined)
  const updateStatus = useUpdatePaymentStatus()
  const createPayment = useCreatePayment()
  const { data: leases = [] } = useLeases()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const activeLeases = leases.filter((l) => l.status === 'ACTIVE')

  const handleAdd = async () => {
    const lease = leases.find((l) => l.id === form.leaseId)
    if (!lease) return
    try {
      await createPayment.mutateAsync({
        leaseId: form.leaseId, tenantId: lease.tenantId,
        amount: Number(form.amount), month: form.month,
        dueDate: new Date(form.dueDate).toISOString(),
        method: form.method as 'CASH',
      })
      setShowAddForm(false)
      setForm({ leaseId: '', amount: '', month: '', dueDate: '', method: 'CASH' })
    } catch { alert(t('ownerPages.error')) }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('payment.title')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('ownerPages.entriesCount', { count: payments.length })}</p>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} className="flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? t('ownerPages.closeForm') : t('ownerPages.addPayment')}
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 space-y-4">
          <h3 className="font-semibold text-gray-900">{t('ownerPages.newPayment')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1.5">{t('ownerPages.leaseSelect')}</label>
              <select value={form.leaseId} onChange={(e) => { const l = leases.find((x) => x.id === e.target.value); setForm((f) => ({ ...f, leaseId: e.target.value, amount: l ? String(l.rentAmount) : '' })) }} className={inputClass}>
                <option value="">{t('ownerPages.selectLease')}</option>
                {activeLeases.map((l) => <option key={l.id} value={l.id}>{l.property?.name} — {l.tenant?.firstName} {l.tenant?.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1.5">{t('ownerPages.monthLabel')}</label>
              <input type="month" value={form.month} onChange={(e) => setForm((f) => ({ ...f, month: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1.5">{t('ownerPages.amountLabel')}</label>
              <input type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1.5">{t('ownerPages.dueDateLabel')}</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} className={inputClass} />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1.5">{t('ownerPages.paymentMethod')}</label>
              <select value={form.method} onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))} className={inputClass}>
                {['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER'].map((m) => <option key={m} value={m}>{t(`payment.methods.${m}`)}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button onClick={() => setShowAddForm(false)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">{t('ownerPages.cancel')}</button>
            <button onClick={handleAdd} disabled={!form.leaseId || !form.month || !form.amount || !form.dueDate || createPayment.isPending} className="px-4 py-2.5 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] disabled:opacity-60 transition-all">
              {createPayment.isPending ? t('ownerPages.saving') : t('ownerPages.save')}
            </button>
          </div>
        </div>
      )}

      <div className="dash-actions flex gap-2 flex-wrap">
        {FILTER_KEYS.map(([val, key]) => (
          <button key={val} onClick={() => setStatusFilter(val)} className={`px-4 py-2.5 text-xs rounded-xl font-medium transition-all ${statusFilter === val ? 'bg-[#1E3A5F] text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {t(key)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : payments.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Banknote className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">{t('ownerPages.noPaymentsEmpty')}</p>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('nav.tenants')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase hidden md:table-cell whitespace-nowrap">{t('nav.properties')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('payment.month')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('common.amount')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('common.status')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-right text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('common.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.map((p) => {
                  const cfg = STATUS_I18N[p.status]
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-3 md:px-5 py-3 md:py-3.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#1E3A5F]/8 text-[#1E3A5F] flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                            {p.tenant?.firstName?.[0]}{p.tenant?.lastName?.[0]}
                          </div>
                          <span className="font-medium text-gray-900 whitespace-nowrap">{p.tenant?.firstName} {p.tenant?.lastName}</span>
                        </div>
                      </td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 hidden md:table-cell text-gray-500 text-xs">{p.lease?.property?.name}</td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 text-gray-600 whitespace-nowrap">{p.month}</td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 font-semibold whitespace-nowrap">{fmt(p.amount)}</td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5"><span className={`text-[10px] px-2 md:px-2.5 py-1 rounded-full font-semibold border whitespace-nowrap ${cfg?.cls}`}>{cfg ? t(cfg.key) : p.status}</span></td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 text-right whitespace-nowrap">
                        {p.status !== 'PAID' ? (
                          <button onClick={() => updateStatus.mutate({ id: p.id, data: { status: 'PAID' } })} className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-medium transition-colors">
                            <Check className="w-3 h-3" /> {t('ownerPages.markPaid')}
                          </button>
                        ) : (
                          <Link to={`/payments/${p.id}`} className="p-2 rounded-lg text-gray-400 hover:text-[#1E3A5F] hover:bg-[#1E3A5F]/5 transition-colors inline-block">
                            <Eye className="w-4 h-4" />
                          </Link>
                        )}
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
