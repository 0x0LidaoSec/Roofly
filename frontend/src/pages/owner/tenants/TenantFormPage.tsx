import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { useTenant, useCreateTenant, useUpdateTenant } from '../../../hooks/useTenants'

const schema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().min(8),
  email: z.string().email().optional().or(z.literal('')),
  idType: z.string().optional(),
  idNumber: z.string().optional(),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function TenantFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const { data: existing } = useTenant(id ?? '')
  const create = useCreateTenant()
  const update = useUpdateTenant()

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (existing) reset({
      firstName: existing.firstName, lastName: existing.lastName, phone: existing.phone,
      email: existing.email ?? '', idType: existing.idType ?? '', idNumber: existing.idNumber ?? '',
      notes: existing.notes ?? '',
    })
  }, [existing, reset])

  const onSubmit = async (data: FormData) => {
    try {
      if (isEdit) { await update.mutateAsync({ id: id!, data }); navigate(`/tenants/${id}`) }
      else { const c = await create.mutateAsync(data); navigate(`/tenants/${c.id}`) }
    } catch { alert(t('common.error')) }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? t('ownerPages.editTenant') : t('ownerPages.addTenant')}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t('auth.firstName')} *</label>
            <input {...register('firstName')} placeholder="Jean" className={inputClass} />
            {errors.firstName && <p className="text-xs text-red-500 mt-1.5">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className={labelClass}>{t('auth.lastName')} *</label>
            <input {...register('lastName')} placeholder="Dupont" className={inputClass} />
            {errors.lastName && <p className="text-xs text-red-500 mt-1.5">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className={labelClass}>{t('auth.phone')} *</label>
          <input {...register('phone')} placeholder="+229 97000000" className={inputClass} />
          {errors.phone && <p className="text-xs text-red-500 mt-1.5">{errors.phone.message}</p>}
        </div>

        <div>
          <label className={labelClass}>{t('auth.email')}</label>
          <input {...register('email')} type="email" placeholder="locataire@email.com" className={inputClass} />
        </div>

        <div className="h-px bg-gray-100" />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t('ownerPages.idType')}</label>
            <input {...register('idType')} placeholder="CNI, Passeport..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t('ownerPages.idNumber')}</label>
            <input {...register('idNumber')} placeholder="AB1234567" className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>{t('ownerPages.notes')}</label>
          <textarea {...register('notes')} rows={3} placeholder={t('ownerPages.notesPlaceholder')} className={`${inputClass} resize-none`} />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            {t('ownerPages.cancel')}
          </button>
          <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] disabled:opacity-60 transition-all shadow-sm">
            {isSubmitting ? t('ownerPages.saving') : isEdit ? t('ownerPages.update') : t('common.add')}
          </button>
        </div>
      </form>
    </div>
  )
}
