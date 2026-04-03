import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, AlertCircle } from 'lucide-react'
import api from '../../services/api'

const schema = z.object({
  type: z.string().min(1, 'Choisissez un type'),
  targetUserId: z.string().optional(),
  description: z.string().min(10, 'Decrivez le probleme (10 caracteres min)'),
})
type FormData = z.infer<typeof schema>

const REPORT_TYPES = [
  { value: 'FRAUD', label: 'Arnaque / Fraude' },
  { value: 'FAKE_LISTING', label: 'Annonce frauduleuse' },
  { value: 'HARASSMENT', label: 'Harcelement' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Contenu inapproprie' },
  { value: 'OTHER', label: 'Autre' },
]

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function ReportPage() {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.post('/reports', data),
    onSuccess: () => setSent(true),
  })

  if (sent) return (
    <div className="min-h-screen bg-gray-50/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Signalement envoye</h2>
        <p className="text-gray-500 text-sm">Notre equipe examinera votre signalement dans les plus brefs delais.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50/50 py-12 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Signaler un probleme</h1>
            <p className="text-gray-400 text-sm mt-0.5">Aidez-nous a maintenir une communaute sure.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-5">
          <div>
            <label className={labelClass}>Type de signalement *</label>
            <select {...register('type')} className={inputClass}>
              <option value="">Selectionner...</option>
              {REPORT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            {errors.type && <p className="text-red-500 text-xs mt-1.5">{errors.type.message}</p>}
          </div>

          <div>
            <label className={labelClass}>ID de l'utilisateur concerne (optionnel)</label>
            <input {...register('targetUserId')} placeholder="ex. usr_abc123" className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Description *</label>
            <textarea
              {...register('description')}
              rows={5}
              placeholder="Decrivez le probleme en detail..."
              className={`${inputClass} resize-none`}
            />
            {errors.description && <p className="text-red-500 text-xs mt-1.5">{errors.description.message}</p>}
          </div>

          {mutation.isError && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 rounded-xl px-4 py-3 border border-red-100">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> Une erreur est survenue. Reessayez.
            </div>
          )}

          <button type="submit" disabled={mutation.isPending} className="w-full py-3 bg-[#1E3A5F] text-white rounded-xl font-semibold text-sm hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md disabled:opacity-50">
            {mutation.isPending ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Envoi...
              </span>
            ) : 'Envoyer le signalement'}
          </button>
        </form>
      </div>
    </div>
  )
}
