import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, ArrowRight, ArrowLeft, Building2, Key, Check, Mail } from 'lucide-react'
import axios from 'axios'
import { authService } from '../../services/auth.service'
import { maskEmail } from '../../lib/utils'

type Role = 'OWNER' | 'TENANT'
type Step = 1 | 2 | 3

const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z
    .string()
    .min(8, 'Au moins 8 caractères')
    .regex(/[A-Z]/, 'Au moins une majuscule')
    .regex(/[0-9]/, 'Au moins un chiffre'),
  confirmPassword: z.string(),
  firstName: z.string().min(2, 'Requis'),
  lastName: z.string().min(2, 'Requis'),
  phone: z.string().min(8, 'Téléphone invalide'),
  country: z.string().min(2, 'Requis'),
  ownerType: z.enum(['INDIVIDUAL', 'AGENCY']).optional(),
  acceptTerms: z.boolean().refine((v) => v, 'Requis'),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
})

type RegisterForm = z.infer<typeof registerSchema>

const AFRICAN_COUNTRIES = [
  'Bénin', 'Burkina Faso', 'Cameroun', 'Côte d\'Ivoire', 'Ghana',
  'Guinée', 'Mali', 'Niger', 'Nigeria', 'Sénégal', 'Togo',
  'Afrique du Sud', 'Kenya', 'Autres',
]

const BRAND_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1400&auto=format&fit=crop&q=85',
  'https://images.unsplash.com/photo-1505843513577-22bb7d21e455?w=1400&auto=format&fit=crop&q=85',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1400&auto=format&fit=crop&q=85',
]

function FieldInput({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.2em] uppercase mb-2">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
    </div>
  )
}

export default function RegisterPage() {
  const { t } = useTranslation()
  const [step, setStep] = useState<Step>(1)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'

  const onSubmit = async (data: RegisterForm) => {
    if (!selectedRole) return
    try {
      setError(null)
      await authService.register({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        country: data.country,
        role: selectedRole,
        ownerType: selectedRole === 'OWNER' ? data.ownerType : undefined,
      })
      // Inscription réussie — redirection vers login
      navigate('/login?registered=1')
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message || err.response?.data?.error || err.message
        setError(msg)
      } else {
        setError(err instanceof Error ? err.message : 'Erreur d\'inscription')
      }
    }
  }

  const startResendCooldown = () => {
    setResendCooldown(60)
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  const handleResend = async () => {
    if (resendCooldown > 0 || !email) return
    try {
      await authService.resendVerification(email)
      startResendCooldown()
    } catch { /* silencieux */ }
  }

  const bgImage = BRAND_IMAGES[step - 1] ?? BRAND_IMAGES[0]

  return (
    <div className="min-h-screen flex">
      {/* ── LEFT — Brand panel ── */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden">
        <img
          src={bgImage}
          alt="Luxury property"
          className="absolute inset-0 w-full h-full object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0D1B2E]/85 via-[#1E3A5F]/60 to-[#0D1B2E]/90" />

        <div className="relative z-10 flex flex-col justify-between p-14 w-full">
          {/* Logo */}
          <Link to="/marketplace" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
              <span className="font-display text-xl text-white font-semibold">R</span>
            </div>
            <span className="font-display text-2xl text-white font-light tracking-wide">Roofly</span>
          </Link>

          {/* Center content */}
          <div>
            <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium mb-6">
              {step === 1 ? 'Bienvenue' : step === 2 ? 'Votre profil' : 'Presque terminé'}
            </p>
            <h1 className="font-display text-4xl xl:text-5xl text-white font-light leading-[1.1] mb-8">
              {step === 1 ? (
                <>Rejoignez la communauté<br /><em className="italic text-[#D4AF37]">d'élite</em> africaine.</>
              ) : step === 2 ? (
                <>Votre patrimoine,<br /><em className="italic text-[#D4AF37]">sécurisé.</em></>
              ) : (
                <>Un dernier pas<br />vers votre <em className="italic text-[#D4AF37]">avenir.</em></>
              )}
            </h1>
            <div className="h-px bg-white/20 mb-8 w-20" />

            {/* Step indicators */}
            <div className="flex items-center gap-4">
              {[
                { num: 1, label: 'Profil' },
                { num: 2, label: 'Informations' },
                { num: 3, label: 'Confirmation' },
              ].map((s, i) => (
                <div key={s.num} className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium border transition-all ${
                      step > s.num
                        ? 'bg-[#D4AF37] border-[#D4AF37] text-white'
                        : step === s.num
                        ? 'bg-white/20 border-white text-white'
                        : 'bg-transparent border-white/30 text-white/40'
                    }`}>
                      {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
                    </div>
                    <span className={`text-xs tracking-wide ${step === s.num ? 'text-white' : step > s.num ? 'text-[#D4AF37]' : 'text-white/40'}`}>
                      {s.label}
                    </span>
                  </div>
                  {i < 2 && <div className={`w-6 h-px ${step > s.num ? 'bg-[#D4AF37]' : 'bg-white/20'}`} />}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom */}
          <div className="flex gap-10">
            {[['2 400+', 'Propriétés'], ['15', 'Pays'], ['98%', 'Satisfaction']].map(([v, l]) => (
              <div key={l}>
                <p className="font-display text-2xl text-white font-light">{v}</p>
                <p className="text-white/50 text-[10px] tracking-widest uppercase mt-1">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT — Form ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[#FAFAF8] overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-lg bg-[#1E3A5F] flex items-center justify-center">
              <span className="font-display text-lg text-white font-semibold">R</span>
            </div>
            <span className="font-display text-2xl text-[#1E3A5F] font-light">Roofly</span>
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm">
              <span className="mt-0.5 flex-shrink-0">⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* ── STEP 1: Role selection ── */}
          {step === 1 && (
            <div>
              <div className="mb-10">
                <h2 className="font-display text-4xl text-[#1E3A5F] font-light leading-tight">
                  Créer un compte
                </h2>
                <p className="text-gray-500 text-sm mt-2">Choisissez votre profil pour commencer</p>
              </div>

              <div className="grid grid-cols-1 gap-4 mb-8">
                {/* OWNER */}
                <button
                  onClick={() => setSelectedRole('OWNER')}
                  className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-300 ${
                    selectedRole === 'OWNER'
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] shadow-xl shadow-[#1E3A5F]/20'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  {selectedRole === 'OWNER' && (
                    <div className="absolute top-4 right-4 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${selectedRole === 'OWNER' ? 'bg-white/15' : 'bg-[#1E3A5F]/8'}`}>
                    <Building2 className={`w-5 h-5 ${selectedRole === 'OWNER' ? 'text-white' : 'text-[#1E3A5F]'}`} />
                  </div>
                  <h3 className={`font-semibold text-base mb-2 ${selectedRole === 'OWNER' ? 'text-white' : 'text-gray-900'}`}>
                    {t('auth.ownerProfile')}
                  </h3>
                  <ul className={`text-xs space-y-1.5 ${selectedRole === 'OWNER' ? 'text-white/70' : 'text-gray-400'}`}>
                    {['Gérez vos biens & locataires', 'Suivi des paiements', 'Rapports & exports'].map(f => (
                      <li key={f} className="flex items-center gap-2">
                        <div className={`w-1 h-1 rounded-full flex-shrink-0 ${selectedRole === 'OWNER' ? 'bg-[#D4AF37]' : 'bg-gray-300'}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </button>

                {/* TENANT */}
                <button
                  onClick={() => setSelectedRole('TENANT')}
                  className={`relative p-6 rounded-2xl border-2 text-left transition-all duration-300 ${
                    selectedRole === 'TENANT'
                      ? 'border-[#F97316] bg-[#F97316] shadow-xl shadow-[#F97316]/20'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  {selectedRole === 'TENANT' && (
                    <div className="absolute top-4 right-4 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${selectedRole === 'TENANT' ? 'bg-white/15' : 'bg-[#F97316]/8'}`}>
                    <Key className={`w-5 h-5 ${selectedRole === 'TENANT' ? 'text-white' : 'text-[#F97316]'}`} />
                  </div>
                  <h3 className={`font-semibold text-base mb-2 ${selectedRole === 'TENANT' ? 'text-white' : 'text-gray-900'}`}>
                    {t('auth.tenantProfile')}
                  </h3>
                  <ul className={`text-xs space-y-1.5 ${selectedRole === 'TENANT' ? 'text-white/70' : 'text-gray-400'}`}>
                    {['Accédez à votre contrat', 'Historique des paiements', 'Toujours gratuit'].map(f => (
                      <li key={f} className="flex items-center gap-2">
                        <div className={`w-1 h-1 rounded-full flex-shrink-0 ${selectedRole === 'TENANT' ? 'bg-white' : 'bg-gray-300'}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </button>
              </div>

              <button
                disabled={!selectedRole}
                onClick={() => setStep(2)}
                className="w-full flex items-center justify-center gap-2.5 bg-[#1E3A5F] text-white font-semibold py-4 rounded-xl hover:bg-[#162d4a] disabled:opacity-40 transition-all hover:shadow-xl hover:shadow-[#1E3A5F]/20 text-sm"
              >
                Continuer <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-center text-sm text-gray-500 mt-6">
                Déjà un compte ?{' '}
                <Link to="/login" className="font-semibold text-[#1E3A5F] hover:underline">
                  {t('auth.login')}
                </Link>
              </p>
            </div>
          )}

          {/* ── STEP 2: Form ── */}
          {step === 2 && (
            <div>
              <div className="mb-8">
                <button onClick={() => setStep(1)} className="flex items-center gap-2 text-gray-400 hover:text-gray-700 text-sm mb-6 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Retour
                </button>
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-4 ${selectedRole === 'OWNER' ? 'bg-[#1E3A5F]/8 text-[#1E3A5F]' : 'bg-orange-50 text-[#F97316]'}`}>
                  {selectedRole === 'OWNER' ? <Building2 className="w-3.5 h-3.5" /> : <Key className="w-3.5 h-3.5" />}
                  {selectedRole === 'OWNER' ? 'Propriétaire' : 'Locataire'}
                </div>
                <h2 className="font-display text-4xl text-[#1E3A5F] font-light">Vos informations</h2>
              </div>

              <form onSubmit={handleSubmit(onSubmit, () => {
                setError('Veuillez remplir tous les champs correctement.')
              })} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <FieldInput label={t('auth.firstName')} error={errors.firstName?.message}>
                    <input {...register('firstName')} className={inputClass} placeholder="Jean" />
                  </FieldInput>
                  <FieldInput label={t('auth.lastName')} error={errors.lastName?.message}>
                    <input {...register('lastName')} className={inputClass} placeholder="Dupont" />
                  </FieldInput>
                </div>

                <FieldInput label={t('auth.email')} error={errors.email?.message}>
                  <input {...register('email')} type="email" autoComplete="email" className={inputClass} placeholder="vous@exemple.com" />
                </FieldInput>

                <FieldInput label={t('auth.password')} error={errors.password?.message}>
                  <div className="relative">
                    <input {...register('password')} type={showPassword ? 'text' : 'password'} autoComplete="new-password" className={`${inputClass} pr-12`} placeholder="••••••••" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </FieldInput>

                <FieldInput label={t('auth.confirmPassword')} error={errors.confirmPassword?.message}>
                  <div className="relative">
                    <input {...register('confirmPassword')} type={showConfirm ? 'text' : 'password'} autoComplete="new-password" className={`${inputClass} pr-12`} placeholder="••••••••" />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors">
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </FieldInput>

                <div className="grid grid-cols-2 gap-3">
                  <FieldInput label={t('auth.phone')} error={errors.phone?.message}>
                    <input {...register('phone')} type="tel" className={inputClass} placeholder="+225 07..." />
                  </FieldInput>
                  <FieldInput label={t('auth.country')} error={errors.country?.message}>
                    <select {...register('country')} className={inputClass}>
                      <option value="">Sélectionner</option>
                      {AFRICAN_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </FieldInput>
                </div>

                {selectedRole === 'OWNER' && (
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 tracking-[0.2em] uppercase mb-3">Type de propriétaire</label>
                    <div className="flex gap-3">
                      {(['INDIVIDUAL', 'AGENCY'] as const).map((type) => (
                        <label key={type} className="flex items-center gap-2.5 cursor-pointer group">
                          <input {...register('ownerType')} type="radio" value={type} className="accent-[#1E3A5F] w-4 h-4" />
                          <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">
                            {type === 'INDIVIDUAL' ? t('auth.individual') : t('auth.agency')}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <label className="flex items-start gap-3 cursor-pointer group">
                  <input {...register('acceptTerms')} type="checkbox" className="mt-0.5 accent-[#1E3A5F] w-4 h-4 flex-shrink-0" />
                  <span className="text-xs text-gray-500 leading-relaxed group-hover:text-gray-700 transition-colors">
                    {t('auth.acceptTerms')}
                  </span>
                </label>
                {errors.acceptTerms && <p className="text-red-500 text-xs -mt-2">{t('auth.termsRequired')}</p>}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full flex items-center justify-center gap-2.5 text-white font-semibold py-4 rounded-xl disabled:opacity-50 transition-all text-sm hover:shadow-xl mt-2 ${
                    selectedRole === 'OWNER'
                      ? 'bg-[#1E3A5F] hover:bg-[#162d4a] hover:shadow-[#1E3A5F]/20'
                      : 'bg-[#F97316] hover:bg-orange-500 hover:shadow-[#F97316]/20'
                  }`}
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>S'inscrire <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ── STEP 3: Email confirmation ── */}
          {step === 3 && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-[#1E3A5F]/8 rounded-full flex items-center justify-center mx-auto mb-8">
                <Mail className="w-9 h-9 text-[#1E3A5F]" />
              </div>
              <h2 className="font-display text-4xl text-[#1E3A5F] font-light mb-4">
                {t('auth.checkEmail')}
              </h2>
              <p className="text-gray-500 text-sm mb-2">{t('auth.verifyEmailSent')}</p>
              <p className="font-semibold text-gray-800 text-sm mb-8 font-mono tracking-wide">{maskEmail(email)}</p>
              <div className="h-px bg-gray-100 mb-8" />
              <button
                onClick={() => void handleResend()}
                disabled={resendCooldown > 0}
                className="text-[#1E3A5F] text-sm font-medium hover:underline disabled:text-gray-400 disabled:no-underline transition-colors"
              >
                {resendCooldown > 0 ? `Renvoyer dans ${resendCooldown}s` : t('auth.resendLink')}
              </button>
              <div className="mt-8">
                <Link to="/login" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-gray-700 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Retour à la connexion
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
