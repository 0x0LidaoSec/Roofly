import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import api from '../../services/api'

const schema = z.object({
  type: z.string().min(1, 'Choisissez un type'),
  targetUserId: z.string().optional(),
  description: z.string().min(10, 'Décrivez le problème (10 caractères min)'),
})
type FormData = z.infer<typeof schema>

const REPORT_TYPES = [
  { value: 'FRAUD', label: 'Arnaque / Fraude' },
  { value: 'FAKE_LISTING', label: 'Annonce frauduleuse' },
  { value: 'HARASSMENT', label: 'Harcèlement' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Contenu inapproprié' },
  { value: 'OTHER', label: 'Autre' },
]

export default function ReportPage() {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.post('/reports', data),
    onSuccess: () => setSent(true),
  })

  if (sent) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 shadow-sm max-w-md w-full text-center">
        <p className="text-5xl mb-4">✅</p>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Signalement envoyé</h2>
        <p className="text-gray-500 text-sm">Notre équipe examinera votre signalement dans les plus brefs délais.</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Signaler un problème</h1>
          <p className="text-gray-500 text-sm mt-1">Aidez-nous à maintenir une communauté sûre.</p>
        </div>

        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de signalement *</label>
            <select {...register('type')} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]">
              <option value="">Sélectionner...</option>
              {REPORT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ID de l'utilisateur concerné (optionnel)</label>
            <input {...register('targetUserId')} placeholder="ex. usr_abc123" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              {...register('description')}
              rows={5}
              placeholder="Décrivez le problème en détail..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] resize-none"
            />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>

          {mutation.isError && <p className="text-red-500 text-sm">Une erreur est survenue. Réessayez.</p>}

          <button type="submit" disabled={mutation.isPending} className="w-full py-3 bg-[#1E3A5F] text-white rounded-xl font-semibold hover:bg-blue-900 transition-colors disabled:opacity-50">
            {mutation.isPending ? 'Envoi...' : 'Envoyer le signalement'}
          </button>
        </form>
      </div>
    </div>
  )
}
