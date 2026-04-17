import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { CreditCard, Clock, AlertCircle, Banknote } from 'lucide-react'
import api from '../../services/api'
import { useCurrencyStore } from '../../store/currencyStore'
import { currencyService } from '../../services/currency.service'
import type { Payment } from '../../types'

const STATUS_I18N: Record<string, { key: string; cls: string }> = {
  PAID: { key: 'payment.statuses.PAID', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  PENDING: { key: 'payment.statuses.PENDING', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
  LATE: { key: 'payment.statuses.LATE', cls: 'bg-red-50 text-red-700 border-red-100' },
  FAILED: { key: 'payment.statuses.FAILED', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export default function TenantPaymentsPage() {
  const { t, i18n } = useTranslation()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)
  const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR'

  const { data: payments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ['tenant-payments'],
    queryFn: () => api.get('/api/tenant/payments').then((r) => r.data),
  })

  const paid = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)
  const pendingCount = payments.filter((p) => p.status === 'PENDING').length
  const lateCount = payments.filter((p) => p.status === 'LATE').length

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <h1 className="dash-header text-2xl font-bold text-gray-900">{t('tenantDash.myPayments')}</h1>

      <div className="grid grid-cols-3 gap-2 md:gap-4">
        <div className="dash-kpi bg-white rounded-2xl p-3 md:p-5 shadow-sm border border-gray-100 min-w-0">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-2 md:mb-3">
            <CreditCard className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" />
          </div>
          <p className="text-sm md:text-lg font-bold text-gray-900 truncate">{fmt(paid)}</p>
          <p className="text-[9px] md:text-[10px] text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase mt-1 truncate">{t('tenantDash.totalPaidKpi')}</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-3 md:p-5 shadow-sm border border-gray-100 min-w-0">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-2 md:mb-3">
            <Clock className="w-4 h-4 md:w-5 md:h-5 text-amber-600" />
          </div>
          <p className="text-sm md:text-lg font-bold text-gray-900">{pendingCount}</p>
          <p className="text-[9px] md:text-[10px] text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase mt-1 truncate">{t('payment.statuses.PENDING')}</p>
        </div>
        <div className="dash-kpi bg-white rounded-2xl p-3 md:p-5 shadow-sm border border-gray-100 min-w-0">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-red-50 flex items-center justify-center mb-2 md:mb-3">
            <AlertCircle className="w-4 h-4 md:w-5 md:h-5 text-red-500" />
          </div>
          <p className={`text-sm md:text-lg font-bold ${lateCount > 0 ? 'text-red-500' : 'text-gray-900'}`}>{lateCount}</p>
          <p className="text-[9px] md:text-[10px] text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase mt-1 truncate">{t('payment.statuses.LATE')}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-2xl" />)}</div>
      ) : payments.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Banknote className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">{t('tenantDash.noPayments')}</p>
        </div>
      ) : (
        <div className="dash-table bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase">{t('tenantDash.monthCol')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase">{t('tenantDash.amountCol')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase hidden md:table-cell">{t('tenantDash.dueDateCol')}</th>
                  <th className="px-3 md:px-5 py-3 md:py-3.5 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase">{t('tenantDash.statusCol')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.map((p) => {
                  const cfg = STATUS_I18N[p.status]
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-3 md:px-5 py-3 md:py-3.5 font-medium text-gray-900 whitespace-nowrap">{p.month}</td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 font-semibold whitespace-nowrap">{fmt(p.amount)}</td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5 hidden md:table-cell text-gray-500 whitespace-nowrap">{new Date(p.dueDate).toLocaleDateString(locale)}</td>
                      <td className="px-3 md:px-5 py-3 md:py-3.5"><span className={`text-[10px] px-2 md:px-2.5 py-1 rounded-full font-semibold border whitespace-nowrap ${cfg?.cls}`}>{cfg ? t(cfg.key) : p.status}</span></td>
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
