import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { Check, AlertCircle, User, Shield, Calendar } from 'lucide-react'
import { useAuthStore } from '../../../store/authStore'
import api from '../../../services/api'

const schema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  country: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'en' ? 'en-GB' : 'fr-FR'
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user?.firstName ?? '', lastName: user?.lastName ?? '',
      phone: user?.phone ?? '', country: user?.country ?? '',
    },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.patch('/auth/profile', data).then((r) => r.data),
    onSuccess: (updated) => setUser(updated),
  })

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('ownerPages.accountSettings')}</h1>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#1E3A5F]/8 flex items-center justify-center">
            <User className="w-5 h-5 text-[#1E3A5F]" />
          </div>
          <h2 className="font-semibold text-gray-900">{t('ownerPages.myProfile')}</h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t('auth.firstName')}</label>
            <input {...register('firstName')} className={inputClass} />
            {errors.firstName && <p className="text-red-500 text-xs mt-1.5">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className={labelClass}>{t('auth.lastName')}</label>
            <input {...register('lastName')} className={inputClass} />
            {errors.lastName && <p className="text-red-500 text-xs mt-1.5">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className={labelClass}>{t('auth.email')}</label>
          <input value={user?.email ?? ''} disabled className="w-full border border-gray-100 rounded-xl px-4 py-3 text-sm bg-gray-50 text-gray-400 cursor-not-allowed" />
          <p className="text-xs text-gray-400 mt-1.5">{t('ownerPages.emailNotEditable')}</p>
        </div>

        <div>
          <label className={labelClass}>{t('auth.phone')}</label>
          <input {...register('phone')} placeholder="+225 07 00 00 00 00" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>{t('auth.country')}</label>
          <input {...register('country')} placeholder="Côte d'Ivoire" className={inputClass} />
        </div>

        {mutation.isSuccess && (
          <div className="flex items-center gap-2 text-emerald-600 text-sm bg-emerald-50 rounded-xl px-4 py-3 border border-emerald-100">
            <Check className="w-4 h-4 flex-shrink-0" /> {t('ownerPages.profileUpdated')}
          </div>
        )}
        {mutation.isError && (
          <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 rounded-xl px-4 py-3 border border-red-100">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {t('common.error')}
          </div>
        )}

        <button type="submit" disabled={mutation.isPending} className="w-full py-3 bg-[#1E3A5F] text-white rounded-xl font-semibold text-sm hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md disabled:opacity-50">
          {mutation.isPending ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {t('ownerPages.saving')}
            </span>
          ) : t('ownerPages.saveChanges')}
        </button>
      </form>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">{t('ownerPages.accountInfo')}</h2>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-500"><Shield className="w-4 h-4" /> {t('tenantDash.role')}</span>
            <span className="font-semibold text-gray-900">{user?.role}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-500"><User className="w-4 h-4" /> {t('admin.planCol')}</span>
            <span className="font-semibold text-[#1E3A5F]">{user?.plan}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-gray-500"><Calendar className="w-4 h-4" /> {t('ownerPages.memberSince')}</span>
            <span className="font-medium text-gray-700">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString(locale) : '—'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
