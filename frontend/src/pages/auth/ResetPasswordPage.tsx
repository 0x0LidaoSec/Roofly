import { useState, useRef, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lock, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react'
import { authService } from '../../services/auth.service'

const schema = z.object({
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'] })

type Form = z.infer<typeof schema>

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'
const labelClass = 'block text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2'

export default function ResetPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const emailFromQuery = params.get('email') ?? ''

  const [email, setEmail] = useState(emailFromQuery)
  const [code, setCode] = useState<string[]>(Array(6).fill(''))
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const codeInputsRef = useRef<Array<HTMLInputElement | null>>([])
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (!emailFromQuery) {
      navigate('/forgot-password', { replace: true })
    }
  }, [emailFromQuery, navigate])

  const handleCodeChange = (idx: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const next = [...code]
    next[idx] = digit
    setCode(next)
    if (digit && idx < 5) codeInputsRef.current[idx + 1]?.focus()
  }

  const handleCodeKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) {
      codeInputsRef.current[idx - 1]?.focus()
    }
  }

  const handleCodePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length) {
      const next = pasted.split('').concat(Array(6).fill('')).slice(0, 6)
      setCode(next)
      codeInputsRef.current[Math.min(pasted.length, 5)]?.focus()
    }
  }

  const onSubmit = async (data: Form) => {
    const joined = code.join('')
    if (joined.length !== 6) {
      setError(t('authPages.codeIncomplete'))
      return
    }
    try {
      setError(null)
      await authService.resetPassword({ email, code: joined, newPassword: data.password })
      setDone(true)
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('authPages.resetError')
      setError(msg)
    }
  }

  const resendCode = async () => {
    try {
      setError(null)
      await authService.forgotPassword(email)
    } catch {
      setError(t('authPages.resetError'))
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-12 bg-gray-50/50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {done ? (
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <h2 className="font-bold text-xl text-gray-900 mb-2">{t('authPages.passwordUpdated')}</h2>
              <Link to="/login" className="text-[#1E3A5F] font-medium hover:underline text-sm">{t('auth.signIn')}</Link>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#1E3A5F]/8 flex items-center justify-center">
                  <KeyRound className="w-5 h-5 text-[#1E3A5F]" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">{t('authPages.newPassword')}</h1>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{email}</p>
                </div>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 rounded-xl px-4 py-3 border border-red-100 mb-4">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                </div>
              )}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className={labelClass}>{t('authPages.codeLabel')}</label>
                  <div className="flex gap-2 justify-between">
                    {code.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => { codeInputsRef.current[idx] = el }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleCodeChange(idx, e.target.value)}
                        onKeyDown={(e) => handleCodeKeyDown(idx, e)}
                        onPaste={idx === 0 ? handleCodePaste : undefined}
                        className="w-11 h-12 text-center text-lg font-bold bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all"
                      />
                    ))}
                  </div>
                  <button type="button" onClick={resendCode} className="text-xs text-[#1E3A5F] hover:underline mt-2">
                    {t('authPages.resendCode')}
                  </button>
                </div>
                <div>
                  <label className={labelClass}>{t('authPages.newPasswordLabel')}</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-300 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input {...register('password')} type="password" className={`${inputClass} pl-10`} />
                  </div>
                  {errors.password && <p className="text-red-500 text-xs mt-1.5">{t('errors.passwordTooShort')}</p>}
                </div>
                <div>
                  <label className={labelClass}>{t('authPages.confirmLabel')}</label>
                  <input {...register('confirmPassword')} type="password" className={inputClass} />
                  {errors.confirmPassword && <p className="text-red-500 text-xs mt-1.5">{t('errors.passwordsNotMatch')}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-[#1E3A5F] text-white rounded-xl font-semibold text-sm hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md disabled:opacity-50">
                  {isSubmitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {t('authPages.updating')}
                    </span>
                  ) : t('authPages.updatePassword')}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
