import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { useProperty, useCreateProperty, useUpdateProperty } from '../../../hooks/useProperties'
import { PhotoUploader } from '../../../components/shared/PhotoUploader'

const schema = z.object({
  name: z.string().min(2),
  type: z.enum(['HOUSE', 'APARTMENT', 'COMMERCIAL', 'LAND', 'STUDIO', 'VILLA']),
  address: z.string().min(5),
  city: z.string().min(2),
  country: z.string().min(2),
  currency: z.string().default('XOF'),
  rentAmount: z.coerce.number().positive(),
  surface: z.coerce.number().positive().optional(),
  rooms: z.coerce.number().int().positive().optional(),
  bathrooms: z.coerce.number().int().positive().optional(),
  description: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const TYPE_KEYS = ['HOUSE', 'APARTMENT', 'STUDIO', 'VILLA', 'COMMERCIAL', 'LAND'] as const
const CURRENCIES = ['XOF', 'XAF', 'NGN', 'GHS', 'KES', 'USD', 'EUR']

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function PropertyFormPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const { data: existing } = useProperty(id ?? '')
  const create = useCreateProperty()
  const update = useUpdateProperty()

  const [photos, setPhotos] = useState<string[]>([])

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { currency: 'XOF', type: 'APARTMENT' },
  })

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name, type: existing.type, address: existing.address,
        city: existing.city, country: existing.country, currency: existing.currency,
        rentAmount: existing.rentAmount, surface: existing.surface ?? undefined,
        rooms: existing.rooms ?? undefined, bathrooms: existing.bathrooms ?? undefined,
        description: existing.description ?? undefined,
      })
      setPhotos(existing.photos ?? [])
    }
  }, [existing, reset])

  const onSubmit = async (data: FormData) => {
    try {
      const payload = { ...data, photos }
      if (isEdit) {
        await update.mutateAsync({ id: id!, data: payload })
        navigate(`/properties/${id}`)
      } else {
        const created = await create.mutateAsync(payload)
        navigate(`/properties/${created.id}`)
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : t('ownerPages.error'))
    }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? t('ownerPages.editProperty') : t('ownerPages.createProperty')}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div>
          <label className={labelClass}>{t('ownerPages.propertyName')}</label>
          <input {...register('name')} placeholder={t('ownerPages.propertyNamePlaceholder')} className={inputClass} />
          {errors.name && <p className="text-xs text-red-500 mt-1.5">{errors.name.message}</p>}
        </div>

        <div>
          <label className={labelClass}>{t('ownerPages.type')}</label>
          <select {...register('type')} className={inputClass}>
            {TYPE_KEYS.map((k) => <option key={k} value={k}>{t(`property.types.${k}`)}</option>)}
          </select>
        </div>

        <div>
          <label className={labelClass}>{t('ownerPages.addressLabel')}</label>
          <input {...register('address')} placeholder={t('ownerPages.addressPlaceholder')} className={inputClass} />
          {errors.address && <p className="text-xs text-red-500 mt-1.5">{errors.address.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t('ownerPages.city')}</label>
            <input {...register('city')} placeholder="Abidjan" className={inputClass} />
            {errors.city && <p className="text-xs text-red-500 mt-1.5">{errors.city.message}</p>}
          </div>
          <div>
            <label className={labelClass}>{t('ownerPages.country')}</label>
            <input {...register('country')} placeholder="Côte d'Ivoire" className={inputClass} />
            {errors.country && <p className="text-xs text-red-500 mt-1.5">{errors.country.message}</p>}
          </div>
        </div>

        <div className="h-px bg-gray-100" />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t('ownerPages.monthlyRent')}</label>
            <input {...register('rentAmount')} type="number" placeholder="150000" className={inputClass} />
            {errors.rentAmount && <p className="text-xs text-red-500 mt-1.5">{errors.rentAmount.message}</p>}
          </div>
          <div>
            <label className={labelClass}>{t('ownerPages.currency')}</label>
            <select {...register('currency')} className={inputClass}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>{t('ownerPages.surfaceLabel')}</label>
            <input {...register('surface')} type="number" placeholder="80" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t('ownerPages.roomsLabel')}</label>
            <input {...register('rooms')} type="number" placeholder="3" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>{t('ownerPages.bathroomsLabel')}</label>
            <input {...register('bathrooms')} type="number" placeholder="1" className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>{t('ownerPages.descriptionLabel')}</label>
          <textarea {...register('description')} rows={4} placeholder={t('ownerPages.descriptionPlaceholder')} className={`${inputClass} resize-none`} />
        </div>

        <div className="h-px bg-gray-100" />

        <PhotoUploader
          label={t('ownerPages.photosLabel')}
          hint={t('ownerPages.photosHint')}
          value={photos}
          onChange={setPhotos}
          max={10}
        />

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            {t('ownerPages.cancel')}
          </button>
          <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] disabled:opacity-60 transition-all shadow-sm hover:shadow-md">
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {t('ownerPages.saving')}
              </span>
            ) : isEdit ? t('ownerPages.update') : t('ownerPages.create')}
          </button>
        </div>
      </form>
    </div>
  )
}
