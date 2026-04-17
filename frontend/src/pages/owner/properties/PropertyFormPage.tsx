import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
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
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { currency: 'XOF', type: 'APARTMENT' },
  })

  const isPending = create.isPending || update.isPending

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
    setSubmitError(null)
    const payload = { ...data, photos }
    try {
      const result = isEdit
        ? await update.mutateAsync({ id: id!, data: payload })
        : await create.mutateAsync(payload)
      setJustSaved(true)
      // Laisse le temps a l'utilisateur de voir le feedback "Enregistre !"
      setTimeout(() => {
        navigate(`/properties/${isEdit ? id : result.id}`)
      }, 700)
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : t('ownerPages.error'))
      // Scroll en haut pour voir le banner d'erreur
      window.scrollTo({ top: 0, behavior: 'smooth' })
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

      {submitError && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold mb-0.5">Impossible d'enregistrer</p>
            <p className="text-red-700/80 text-xs">{submitError}</p>
          </div>
        </div>
      )}

      {justSaved && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <div className="text-sm">
            <p className="font-semibold">{isEdit ? 'Bien mis à jour' : 'Bien enregistré'}</p>
            <p className="text-emerald-700/80 text-xs">Redirection vers la fiche...</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5 relative">
        {isPending && (
          <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[1px] rounded-2xl pointer-events-none" />
        )}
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

        <div className="flex gap-3 pt-2 relative z-20">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={isPending || justSaved}
            className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {t('ownerPages.cancel')}
          </button>
          <button
            type="submit"
            disabled={isPending || justSaved}
            className={`flex-1 py-3 rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2 ${
              justSaved
                ? 'bg-emerald-600 text-white'
                : 'bg-[#1E3A5F] text-white hover:bg-[#162d4a] hover:shadow-md disabled:opacity-70 disabled:cursor-wait'
            }`}
          >
            {justSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Enregistré
              </>
            ) : isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t('ownerPages.saving')}
              </>
            ) : (
              isEdit ? t('ownerPages.update') : t('ownerPages.create')
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
