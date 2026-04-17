import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Banknote, AlertTriangle, Trash2, ExternalLink } from 'lucide-react'
import { useLease, useUpdateLease, useDeleteLease } from '../../../hooks/useLeases'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_I18N: Record<string, { key: string; cls: string }> = {
  ACTIVE: { key: 'lease.statuses.ACTIVE', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  EXPIRED: { key: 'lease.statuses.EXPIRED', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  TERMINATED: { key: 'lease.statuses.TERMINATED', cls: 'bg-red-50 text-red-700 border-red-100' },
}
const PAY_I18N: Record<string, { key: string; cls: string }> = {
  PAID: { key: 'payment.statuses.PAID', cls: 'bg-emerald-50 text-emerald-700' },
  PENDING: { key: 'payment.statuses.PENDING', cls: 'bg-amber-50 text-amber-700' },
  LATE: { key: 'payment.statuses.LATE', cls: 'bg-red-50 text-red-700' },
  FAILED: { key: 'payment.statuses.FAILED', cls: 'bg-gray-100 text-gray-600' },
}

export default function LeaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR'
  const { data: lease, isLoading } = useLease(id!)
  const updateLease = useUpdateLease()
  const deleteLease = useDeleteLease()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return (
    <div className="p-6 lg:p-8 animate-pulse max-w-4xl mx-auto">
      <div className="h-6 bg-gray-100 rounded-lg w-48 mb-6" />
      <div className="grid md:grid-cols-2 gap-4"><div className="h-48 bg-gray-100 rounded-2xl" /><div className="h-48 bg-gray-100 rounded-2xl" /></div>
    </div>
  )
  if (!lease) return <div className="p-6 text-center py-20"><p className="text-gray-400 text-lg">{t('ownerPages.leaseNotFound')}</p></div>

  const cfg = STATUS_I18N[lease.status]

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(-1)} className="mt-1 p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{t('ownerPages.leaseTitle', { name: lease.property?.name })}</h1>
            <p className="text-sm text-gray-400 mt-0.5">{lease.tenant?.firstName} {lease.tenant?.lastName}</p>
          </div>
        </div>
        <span className={`text-xs px-3 py-1.5 rounded-full font-semibold border ${cfg?.cls}`}>{cfg ? t(cfg.key) : lease.status}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">{t('ownerPages.leaseDetails')}</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-gray-400">{t('nav.properties')}</span><Link to={`/properties/${lease.propertyId}`} className="text-[#1E3A5F] hover:underline font-medium">{lease.property?.name}</Link></div>
            <div className="flex justify-between"><span className="text-gray-400">{t('nav.tenants')}</span><Link to={`/tenants/${lease.tenantId}`} className="text-[#1E3A5F] hover:underline font-medium">{lease.tenant?.firstName} {lease.tenant?.lastName}</Link></div>
            <div className="h-px bg-gray-50" />
            <div className="flex justify-between"><span className="text-gray-400">{t('property.rentAmount')}</span><span className="font-semibold">{fmt(lease.rentAmount)}{t('ownerPages.perMonth')}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">{t('lease.deposit')}</span><span>{fmt(lease.deposit)}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">{t('lease.startDate')}</span><span>{new Date(lease.startDate).toLocaleDateString(locale)}</span></div>
            {lease.endDate && <div className="flex justify-between"><span className="text-gray-400">{t('lease.endDate')}</span><span>{new Date(lease.endDate).toLocaleDateString(locale)}</span></div>}
            <div className="flex justify-between"><span className="text-gray-400">{t('lease.paymentDay')}</span><span>{t('ownerPages.paymentDayOfMonth', { day: lease.paymentDay })}</span></div>
            {lease.portalToken && (
              <div className="flex justify-between items-center">
                <span className="text-gray-400">{t('ownerPages.tenantPortal')}</span>
                <a href={`/portal/${lease.portalToken}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-[#1E3A5F] hover:underline font-medium">
                  {t('ownerPages.openPortal')} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <Link to={`/payments?leaseId=${lease.id}`} className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-all shadow-sm">
            <Banknote className="w-4 h-4" /> {t('ownerPages.viewPayments')}
          </Link>
          {lease.status === 'ACTIVE' && (
            <button
              onClick={() => { if (confirm(t('ownerPages.confirmTerminate'))) updateLease.mutate({ id: lease.id, data: { status: 'TERMINATED' } }) }}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-red-100 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors"
            >
              <AlertTriangle className="w-4 h-4" /> {t('ownerPages.terminateLease')}
            </button>
          )}
          <button
            onClick={() => { if (confirm(t('ownerPages.confirmDeleteLease'))) deleteLease.mutate(lease.id, { onSuccess: () => navigate('/leases') }) }}
            className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-200 text-gray-500 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> {t('common.delete')}
          </button>
        </div>
      </div>

      {(lease.payments?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-4 md:px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">{t('ownerPages.paymentHistory')}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="px-3 md:px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('payment.month')}</th>
                  <th className="px-3 md:px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('common.amount')}</th>
                  <th className="px-3 md:px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase hidden sm:table-cell whitespace-nowrap">{t('ownerPages.dueDateLabel')}</th>
                  <th className="px-3 md:px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.12em] md:tracking-[0.15em] uppercase whitespace-nowrap">{t('common.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lease.payments?.map((p) => {
                  const pc = PAY_I18N[p.status]
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50">
                      <td className="px-3 md:px-5 py-3 font-medium whitespace-nowrap">{p.month}</td>
                      <td className="px-3 md:px-5 py-3 font-semibold whitespace-nowrap">{fmt(p.amount)}</td>
                      <td className="px-3 md:px-5 py-3 text-gray-500 hidden sm:table-cell whitespace-nowrap">{new Date(p.dueDate).toLocaleDateString(locale)}</td>
                      <td className="px-3 md:px-5 py-3"><span className={`text-[10px] px-2 md:px-2.5 py-1 rounded-full font-semibold whitespace-nowrap ${pc?.cls}`}>{pc ? t(pc.key) : p.status}</span></td>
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
