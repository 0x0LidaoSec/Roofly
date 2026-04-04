import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { authService } from '../../services/auth.service'
import { supabase } from '../../lib/supabase'

const schema = z.object({
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { message: 'Les mots de passe ne correspondent pas', path: ['confirmPassword'] })

type Form = z.infer<typeof schema>

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function ResetPasswordPage() {
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) })

  // Supabase échange automatiquement le token depuis le hash de l'URL
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  // Vérifier s'il y a déjà une session (cas où l'événement est déjà passé)
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setReady(true)
    })
  }, [])

  const onSubmit = async (data: Form) => {
    try {
      await authService.resetPassword(data.password)
      setDone(true)
    } catch {
      setError('Erreur lors de la mise a jour du mot de passe')
    }
  }

  if (!ready) return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center max-w-sm w-full">
        <div className="w-16 h-16 rounded-2xl bg-[#1E3A5F]/8 flex items-center justify-center mx-auto mb-5">
          <Loader2 className="w-8 h-8 text-[#1E3A5F] animate-spin" />
        </div>
        <p className="text-gray-600 font-medium">Verification du lien...</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-12 bg-gray-50/50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {done ? (
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <h2 className="font-bold text-xl text-gray-900 mb-2">Mot de passe mis a jour</h2>
              <Link to="/login" className="text-[#1E3A5F] font-medium hover:underline text-sm">Se connecter</Link>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#1E3A5F]/8 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-[#1E3A5F]" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">Nouveau mot de passe</h1>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 rounded-xl px-4 py-3 border border-red-100 mb-4">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                </div>
              )}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className={labelClass}>Nouveau mot de passe</label>
                  <input {...register('password')} type="password" className={inputClass} />
                  {errors.password && <p className="text-red-500 text-xs mt-1.5">{errors.password.message}</p>}
                </div>
                <div>
                  <label className={labelClass}>Confirmer</label>
                  <input {...register('confirmPassword')} type="password" className={inputClass} />
                  {errors.confirmPassword && <p className="text-red-500 text-xs mt-1.5">{errors.confirmPassword.message}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-[#1E3A5F] text-white rounded-xl font-semibold text-sm hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md disabled:opacity-50">
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Mise a jour...
                    </span>
                  ) : 'Mettre a jour'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
