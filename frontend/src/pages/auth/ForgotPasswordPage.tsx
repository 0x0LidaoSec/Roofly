import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, ArrowLeft, AlertCircle } from 'lucide-react'
import { authService } from '../../services/auth.service'

const schema = z.object({ email: z.string().email() })
type Form = z.infer<typeof schema>

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: Form) => {
    try {
      setError(null)
      await authService.forgotPassword(data.email)
      // Redirige vers /reset-password avec l'email preremplie
      navigate(`/reset-password?email=${encodeURIComponent(data.email)}`)
    } catch {
      setError(t('authPages.resetError'))
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-12 bg-gray-50/50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#1E3A5F]/8 flex items-center justify-center">
              <Mail className="w-5 h-5 text-[#1E3A5F]" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{t('authPages.forgotTitle')}</h1>
              <p className="text-sm text-gray-400 mt-0.5">{t('authPages.forgotSubtitle')}</p>
            </div>
          </div>
          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 rounded-xl px-4 py-3 border border-red-100 mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2">{t('auth.email')}</label>
              <input {...register('email')} type="email" placeholder={t('auth.emailPlaceholder')} className={inputClass} />
              {errors.email && <p className="text-red-500 text-xs mt-1.5">{t('auth.invalidEmail')}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-[#1E3A5F] text-white rounded-xl font-semibold text-sm hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md disabled:opacity-50">
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {t('authPages.sending')}
                </span>
              ) : t('authPages.sendCode')}
            </button>
          </form>
          <p className="text-center text-sm text-gray-400 mt-5">
            <Link to="/login" className="text-[#1E3A5F] hover:underline font-medium inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> {t('authPages.backToLogin')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
