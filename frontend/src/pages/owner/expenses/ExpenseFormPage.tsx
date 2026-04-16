import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft } from 'lucide-react'
import { useCreateExpense } from '../../../hooks/useExpenses'
import { useProperties } from '../../../hooks/useProperties'

const schema = z.object({
  propertyId: z.string().min(1),
  type: z.enum(['REPAIRS', 'TAXES', 'INSURANCE', 'MANAGEMENT', 'OTHER']),
  amount: z.coerce.number().positive(),
  currency: z.string().default('XOF'),
  date: z.string().min(1),
  description: z.string().optional(),
})

type FormData = z.infer<typeof schema>

const TYPE_KEYS: { value: string; key: string }[] = [
  { value: 'REPAIRS', key: 'ownerPages.expenseTypes.REPAIRS' },
  { value: 'TAXES', key: 'ownerPages.expenseTypes.TAXES' },
  { value: 'INSURANCE', key: 'ownerPages.expenseTypes.INSURANCE' },
  { value: 'MANAGEMENT', key: 'ownerPages.expenseTypes.MANAGEMENT' },
  { value: 'OTHER', key: 'ownerPages.expenseTypes.OTHER' },
]

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function ExpenseFormPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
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
    } catch { alert(t('common.error')) }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{t('ownerPages.newExpense')}</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
        <div>
          <label className={labelClass}>{t('ownerPages.propertyLabel')} *</label>
          <select {...register('propertyId')} className={inputClass}>
            <option value="">{t('ownerPages.selectProperty')}</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          {errors.propertyId && <p className="text-xs text-red-500 mt-1.5">{errors.propertyId.message}</p>}
        </div>

        <div>
          <label className={labelClass}>{t('ownerPages.typeLabel')} *</label>
          <select {...register('type')} className={inputClass}>
            {TYPE_KEYS.map((tk) => <option key={tk.value} value={tk.value}>{t(tk.key)}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{t('ownerPages.amountLabel')} *</label>
            <input {...register('amount')} type="number" placeholder="50000" className={inputClass} />
            {errors.amount && <p className="text-xs text-red-500 mt-1.5">{errors.amount.message}</p>}
          </div>
          <div>
            <label className={labelClass}>{t('ownerPages.dateLabel')} *</label>
            <input {...register('date')} type="date" className={inputClass} />
          </div>
        </div>

        <div>
          <label className={labelClass}>{t('ownerPages.descriptionLabel')}</label>
          <textarea {...register('description')} rows={3} className={`${inputClass} resize-none`} />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">{t('ownerPages.cancel')}</button>
          <button type="submit" disabled={isSubmitting} className="flex-1 py-3 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md disabled:opacity-50">
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {t('ownerPages.saving')}
              </span>
            ) : t('ownerPages.save')}
          </button>
        </div>
      </form>
    </div>
  )
}
