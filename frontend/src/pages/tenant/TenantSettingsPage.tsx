import { useTranslation } from 'react-i18next'
import { User, Mail, MapPin, Shield, Calendar } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

export default function TenantSettingsPage() {
  const { t, i18n } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR'

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('tenantDash.settingsTitle')}</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#F97316]/10 flex items-center justify-center">
            <User className="w-5 h-5 text-[#F97316]" />
          </div>
          <h2 className="font-semibold text-gray-900">{t('tenantDash.myProfile')}</h2>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><User className="w-4 h-4" /> {t('tenantDash.firstName')}</span>
            <span className="font-semibold text-gray-900">{user?.firstName}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><User className="w-4 h-4" /> {t('tenantDash.lastName')}</span>
            <span className="font-semibold text-gray-900">{user?.lastName}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Mail className="w-4 h-4" /> {t('tenantDash.email')}</span>
            <span className="font-medium text-gray-700">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><MapPin className="w-4 h-4" /> {t('tenantDash.country')}</span>
            <span className="font-medium text-gray-700">{user?.country || '—'}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Shield className="w-4 h-4" /> {t('tenantDash.role')}</span>
            <span className="font-semibold text-[#F97316]">{user?.role}</span>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> {t('tenantDash.memberSince')}</span>
            <span className="font-medium text-gray-700">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString(locale) : '—'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
