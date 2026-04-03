import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateLease } from '../../../hooks/useLeases'
import { useProperties } from '../../../hooks/useProperties'
import { useTenants } from '../../../hooks/useTenants'

const schema = z.object({
  propertyId: z.string().min(1, 'Bien requis'),
  tenantId: z.string().min(1, 'Locataire requis'),
  startDate: z.string().min(1, 'Date de début requise'),
  endDate: z.string().optional(),
  rentAmount: z.coerce.number().positive('Loyer requis'),
  currency: z.string().default('XOF'),
  deposit: z.coerce.number().min(0).default(0),
  paymentDay: z.coerce.number().int().min(1).max(31).default(1),
})

type FormData = z.infer<typeof schema>

const CURRENCIES = ['XOF', 'XAF', 'NGN', 'GHS', 'KES', 'USD', 'EUR']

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
    <div className="p-4 md:p-6 max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">←</button>
        <h1 className="text-2xl font-bold text-gray-900">Nouveau contrat de bail</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
        {/* Bien */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bien *</label>
          <select {...register('propertyId')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]">
            <option value="">Sélectionner un bien disponible</option>
            {availableProperties.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.city}</option>)}
          </select>
          {errors.propertyId && <p className="text-xs text-red-500 mt-1">{errors.propertyId.message}</p>}
          {availableProperties.length === 0 && <p className="text-xs text-yellow-600 mt-1">Aucun bien disponible. Tous vos biens sont loués ou en maintenance.</p>}
        </div>

        {/* Locataire */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Locataire *</label>
          <select {...register('tenantId')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]">
            <option value="">Sélectionner un locataire</option>
            {tenants.map((t) => <option key={t.id} value={t.id}>{t.firstName} {t.lastName} — {t.phone}</option>)}
          </select>
          {errors.tenantId && <p className="text-xs text-red-500 mt-1">{errors.tenantId.message}</p>}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date de début *</label>
            <input {...register('startDate')} type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
            {errors.startDate && <p className="text-xs text-red-500 mt-1">{errors.startDate.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
            <input {...register('endDate')} type="date" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
          </div>
        </div>

        {/* Loyer + Devise */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Loyer mensuel *</label>
            <input {...register('rentAmount')} type="number" placeholder="150000" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
            {errors.rentAmount && <p className="text-xs text-red-500 mt-1">{errors.rentAmount.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Devise</label>
            <select {...register('currency')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]">
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Caution + Jour de paiement */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Caution</label>
            <input {...register('deposit')} type="number" placeholder="0" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jour de paiement</label>
            <input {...register('paymentDay')} type="number" min={1} max={31} placeholder="1" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Annuler</button>
          <button type="submit" disabled={isSubmitting} className="flex-1 py-2 bg-[#1E3A5F] text-white rounded-lg text-sm font-medium hover:bg-[#162d4a] disabled:opacity-60">
            {isSubmitting ? 'Création...' : 'Créer le contrat'}
          </button>
        </div>
      </form>
    </div>
  )
}
