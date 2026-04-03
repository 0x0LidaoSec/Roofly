import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { useCreateExpense } from '../../../hooks/useExpenses'
import { useProperties } from '../../../hooks/useProperties'

const schema = z.object({
  propertyId: z.string().min(1, 'Bien requis'),
  type: z.enum(['REPAIRS', 'TAXES', 'INSURANCE', 'MANAGEMENT', 'OTHER']),
  amount: z.coerce.number().positive('Montant requis'),
  currency: z.string().default('XOF'),
  date: z.string().min(1, 'Date requise'),
  description: z.string().optional(),
})

type FormData = z.infer<typeof schema>

const TYPE_OPTIONS = [
  { value: 'REPAIRS', label: 'Reparations' },
  { value: 'TAXES', label: 'Taxes' },
  { value: 'INSURANCE', label: 'Assurance' },
  { value: 'MANAGEMENT', label: 'Gestion' },
  { value: 'OTHER', label: 'Autre' },
]

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function ExpenseFormPage() {
  const navigate = useNavigate()
  const { data: properties = [] } = useProperties()
  const create = useCreateExpense()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { currency: 'XOF', type: 'REPAIRS' },
  })

  const onSubmit = async (data: FormData) => {
    try {
      await create.mutateAsync({ ...data, date: new Date(data.date).toISOString() })
      navigate('/expenses')
    } catch { alert('Erreur lors de l\'enregistrement') }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Nouvelle charge</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div>
          <label className={labelClass}>Bien *</label>
          <select {...register('propertyId')} className={inputClass}>
            <option value="">Selectionner un bien</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          {errors.propertyId && <p className="text-xs text-red-500 mt-1.5">{errors.propertyId.message}</p>}
        </div>

        <div>
          <label className={labelClass}>Type *</label>
          <select {...register('type')} className={inputClass}>
            {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Montant *</label>
            <input {...register('amount')} type="number" placeholder="50000" className={inputClass} />
            {errors.amount && <p className="text-xs text-red-500 mt-1.5">{errors.amount.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Date *</label>
            <input {...register('date')} type="date" className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <textarea {...register('description')} rows={3} className={`${inputClass} resize-none`} />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Annuler</button>
          <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md disabled:opacity-50">
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Enregistrement...
              </span>
            ) : 'Enregistrer'}
          </button>
        </div>
      </form>
    </div>
  )
}
