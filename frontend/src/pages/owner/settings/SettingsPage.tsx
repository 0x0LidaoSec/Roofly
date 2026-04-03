import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '../../../store/authStore'
import api from '../../../services/api'

const schema = z.object({
  firstName: z.string().min(1, 'Requis'),
  lastName: z.string().min(1, 'Requis'),
  phone: z.string().optional(),
  country: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone ?? '',
      country: user?.country ?? '',
    },
  })

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.patch('/auth/profile', data).then((r) => r.data),
    onSuccess: (updated) => setUser(updated),
  })

  return (
    <div className="p-4 md:p-6 max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Paramètres du compte</h1>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="bg-white rounded-xl shadow-sm p-5 space-y-4">
        <h2 className="font-semibold text-gray-900">Mon profil</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
            <input {...register('firstName')} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
            {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input {...register('lastName')} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
            {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input value={user?.email ?? ''} disabled className="w-full border border-gray-100 rounded-xl px-3 py-2.5 text-sm bg-gray-50 text-gray-400 cursor-not-allowed" />
          <p className="text-xs text-gray-400 mt-1">L'email ne peut pas être modifié</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
          <input {...register('phone')} placeholder="+225 07 00 00 00 00" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Pays</label>
          <input {...register('country')} placeholder="ex. Côte d'Ivoire" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]" />
        </div>

        {mutation.isSuccess && <p className="text-green-600 text-sm">Profil mis à jour avec succès ✓</p>}
        {mutation.isError && <p className="text-red-500 text-sm">Une erreur est survenue.</p>}

        <button type="submit" disabled={mutation.isPending} className="w-full py-2.5 bg-[#1E3A5F] text-white rounded-xl font-semibold text-sm hover:bg-blue-900 transition-colors disabled:opacity-50">
          {mutation.isPending ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </button>
      </form>

      {/* Infos compte */}
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
        <h2 className="font-semibold text-gray-900">Informations compte</h2>
        <div className="flex justify-between text-gray-600">
          <span>Rôle</span><span className="font-medium">{user?.role}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Plan</span><span className="font-medium">{user?.plan}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Membre depuis</span>
          <span className="font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : '—'}</span>
        </div>
      </div>
    </div>
  )
}
