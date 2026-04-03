import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { useCreateLease } from '../../../hooks/useLeases'
import { useProperties } from '../../../hooks/useProperties'
import { useTenants } from '../../../hooks/useTenants'

const schema = z.object({
  propertyId: z.string().min(1, 'Bien requis'),
  tenantId: z.string().min(1, 'Locataire requis'),
  startDate: z.string().min(1, 'Date de debut requise'),
  endDate: z.string().optional(),
  rentAmount: z.coerce.number().positive('Loyer requis'),
  currency: z.string().default('XOF'),
  deposit: z.coerce.number().min(0).default(0),
  paymentDay: z.coerce.number().int().min(1).max(31).default(1),
})

type FormData = z.infer<typeof schema>

const CURRENCIES = ['XOF', 'XAF', 'NGN', 'GHS', 'KES', 'USD', 'EUR']
const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function LeaseFormPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const create = useCreateLease()
  const { data: properties = [] } = useProperties()
  const { data: tenants = [] } = useTenants()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      propertyId: searchParams.get('propertyId') ?? '',
      tenantId: searchParams.get('tenantId') ?? '',
      currency: 'XOF',
      deposit: 0,
      paymentDay: 1,
    },
  })

  const onSubmit = async (data: FormData) => {
    try {
      const lease = await create.mutateAsync({
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.endDate ? new Date(data.endDate).toISOString() : undefined,
      })
      navigate(`/leases/${lease.id}`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur'
      alert(msg)
    }
  }

  const availableProperties = properties.filter((p) => p.status === 'AVAILABLE')

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Nouveau contrat de bail</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div>
          <label className={labelClass}>Bien *</label>
          <select {...register('propertyId')} className={inputClass}>
            <option value="">Selectionner un bien disponible</option>
            {availableProperties.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.city}</option>)}
          </select>
          {errors.propertyId && <p className="text-xs text-red-500 mt-1.5">{errors.propertyId.message}</p>}
          {availableProperties.length === 0 && <p className="text-xs text-amber-600 mt-1.5">Aucun bien disponible.</p>}
        </div>

        <div>
          <label className={labelClass}>Locataire *</label>
          <select {...register('tenantId')} className={inputClass}>
            <option value="">Selectionner un locataire</option>
            {tenants.map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName} — {t.phone}</option>)}
          </select>
          {errors.tenantId && <p className="text-xs text-red-500 mt-1.5">{errors.tenantId.message}</p>}
        </div>

        <div className="h-px bg-gray-100" />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Date de debut *</label>
            <input {...register('startDate')} type="date" className={inputClass} />
            {errors.startDate && <p className="text-xs text-red-500 mt-1.5">{errors.startDate.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Date de fin</label>
            <input {...register('endDate')} type="date" className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Loyer mensuel *</label>
            <input {...register('rentAmount')} type="number" placeholder="150000" className={inputClass} />
            {errors.rentAmount && <p className="text-xs text-red-500 mt-1.5">{errors.rentAmount.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Devise</label>
            <select {...register('currency')} className={inputClass}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Caution</label>
            <input {...register('deposit')} type="number" placeholder="0" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Jour de paiement</label>
            <input {...register('paymentDay')} type="number" min={1} max={31} placeholder="1" className={inputClass} />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Annuler</button>
          <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md disabled:opacity-50">
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creation...
              </span>
            ) : 'Creer le contrat'}
          </button>
        </div>
      </form>
    </div>
  )
}
