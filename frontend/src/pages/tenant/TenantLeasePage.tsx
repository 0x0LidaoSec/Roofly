import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { FileText, ExternalLink, MapPin, Banknote, Shield, Calendar, CreditCard, Home } from 'lucide-react'
import api from '../../services/api'
import { useCurrencyStore } from '../../store/currencyStore'
import { currencyService } from '../../services/currency.service'

const STATUS_I18N: Record<string, { key: string; cls: string }> = {
  ACTIVE: { key: 'lease.statuses.ACTIVE', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  EXPIRED: { key: 'lease.statuses.EXPIRED', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  TERMINATED: { key: 'lease.statuses.TERMINATED', cls: 'bg-red-50 text-red-700 border-red-100' },
}

export default function TenantLeasePage() {
  const { t, i18n } = useTranslation()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)
  const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR'

  const { data, isLoading } = useQuery({
    queryKey: ['tenant-lease'],
    queryFn: () => api.get('/api/tenant/lease').then((r) => r.data),
  })

  if (isLoading) return (
    <div className="p-6 lg:p-8 animate-pulse max-w-2xl mx-auto space-y-4">
      <div className="h-8 bg-gray-100 rounded-xl w-56" />
      <div className="h-64 bg-gray-100 rounded-2xl" />
    </div>
  )

  const { lease } = data ?? {}

  if (!lease) return (
    <div className="p-6 text-center py-20">
      <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
        <FileText className="w-8 h-8 text-gray-300" />
      </div>
      <p className="text-gray-500 text-lg font-medium">{t('tenantDash.noLeaseTitle')}</p>
      <p className="text-gray-400 text-sm mt-1">{t('tenantDash.noLeaseLink')}</p>
    </div>
  )

  const cfg = STATUS_I18N[lease.status] ?? STATUS_I18N.ACTIVE

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <h1 className="dash-header text-2xl font-bold text-gray-900">{t('tenantDash.leaseTitle')}</h1>

      <div className="dash-panel bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-gray-50">
          <div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center">
            <Home className="w-5 h-5 text-[#F97316]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900">{lease.property?.name}</p>
            <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
              <MapPin className="w-3 h-3" />
              {lease.property?.address}, {lease.property?.city}
            </div>
          </div>
          <span className={`text-[10px] px-3 py-1.5 rounded-full font-semibold border ${cfg.cls}`}>{t(cfg.key)}</span>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center py-1.5">
            <span className="flex items-center gap-2 text-gray-400"><Banknote className="w-4 h-4" /> {t('tenantDash.rent')}</span>
            <span className="font-bold text-[#F97316]">{fmt(lease.rentAmount)}{t('tenantDash.perMonthShort')}</span>
          </div>
          <div className="flex justify-between items-center py-1.5">
            <span className="flex items-center gap-2 text-gray-400"><Shield className="w-4 h-4" /> {t('tenantDash.deposit')}</span>
            <span className="font-semibold text-gray-900">{fmt(lease.deposit)}</span>
          </div>
          <div className="h-px bg-gray-50" />
          <div className="flex justify-between items-center py-1.5">
            <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> {t('tenantDash.startDate')}</span>
            <span className="font-medium text-gray-700">{new Date(lease.startDate).toLocaleDateString(locale)}</span>
          </div>
          {lease.endDate && (
            <div className="flex justify-between items-center py-1.5">
              <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> {t('tenantDash.endDate')}</span>
              <span className="font-medium text-gray-700">{new Date(lease.endDate).toLocaleDateString(locale)}</span>
            </div>
          )}
          <div className="flex justify-between items-center py-1.5">
            <span className="flex items-center gap-2 text-gray-400"><CreditCard className="w-4 h-4" /> {t('tenantDash.paymentDayLabel')}</span>
            <span className="font-medium text-gray-700">{t('tenantDash.dayOfMonthFull', { day: lease.paymentDay })}</span>
          </div>
        </div>
      </div>

      {lease.portalToken && (
        <div className="dash-actions bg-[#F97316]/5 border border-[#F97316]/15 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center flex-shrink-0">
              <ExternalLink className="w-5 h-5 text-[#F97316]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900">{t('tenantDash.portalLink')}</p>
              <p className="text-xs text-gray-500 mt-0.5">{t('tenantDash.portalDesc')}</p>
              <a href={`/portal/${lease.portalToken}`} target="_blank" rel="noreferrer" className="text-xs text-[#F97316] hover:underline font-medium mt-2 inline-flex items-center gap-1">
                {t('tenantDash.openPortal')} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
