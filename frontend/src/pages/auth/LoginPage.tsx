import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { SEO } from '../../components/shared/SEO'
import { LanguageSwitcher } from '../../components/shared/LanguageSwitcher'

export default function LoginPage() {
  const { t } = useTranslation()
  const loginSchema = z.object({
    email: z.string().email(t('auth.invalidEmail')),
    password: z.string().min(1, t('auth.passwordRequired')),
  })
  type LoginForm = z.infer<typeof loginSchema>
  const { login } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    try {
      setError(null)
      await login(data.email, data.password)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('auth.loginError'))
    }
  }

  return (
    <div className="min-h-screen flex relative">
      <SEO title={t('auth.login')} description={t('auth.loginSubtitle')} canonical="/login" noIndex />

      {/* Language switcher — top-right, discret */}
      <div className="fixed top-4 right-4 z-40 lg:top-6 lg:right-6">
        <LanguageSwitcher variant="light" />
      </div>

      {/* ── LEFT — Brand panel ── */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden grain-overlay">
        {/* Hero image */}
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1400&auto=format&fit=crop&q=85"
          alt="Luxury property"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0D1B2E]/80 via-[#1E3A5F]/60 to-[#0D1B2E]/90" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-14 w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
              <span className="font-display text-xl text-white font-semibold">R</span>
            </div>
            <span className="font-display text-2xl text-white font-light tracking-wide">Roofly</span>
          </div>

          {/* Heading */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-8 bg-[#D4AF37]" />
              <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
                {t('auth.heroKicker')}
              </p>
            </div>
            <h1 className="font-display text-5xl xl:text-6xl text-white font-light leading-[1.08] mb-8">
              {t('auth.heroTitleA')}<br />
              <em className="italic badge-gold">{t('auth.heroTitleB')}</em>
            </h1>
            <div className="h-px bg-white/15 mb-8 w-20" />

            {/* Testimonial */}
            <blockquote className="border-l-2 border-[#D4AF37] pl-5">
              <p className="text-white/70 text-sm leading-relaxed italic mb-3">"{t('auth.testimonial')}"</p>
              <footer>
                <p className="text-white font-medium text-sm">{t('auth.testimonialAuthor')}</p>
                <p className="text-white/40 text-xs mt-0.5">{t('auth.testimonialRole')}</p>
              </footer>
            </blockquote>
          </div>

          {/* Bottom stats */}
          <div className="flex gap-10">
            {[['2 400+', t('auth.statProperties')], ['15', t('auth.statCountries')], ['98%', t('auth.statSatisfaction')]].map(([v, l]) => (
              <div key={l}>
                <p className="font-display text-3xl text-white font-light">{v}</p>
                <p className="text-white/40 text-[10px] tracking-[0.2em] uppercase mt-1">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT — Form ── */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[#FAFAF8]">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-lg bg-[#1E3A5F] flex items-center justify-center">
              <span className="font-display text-lg text-white font-semibold">R</span>
            </div>
            <span className="font-display text-2xl text-[#1E3A5F] font-light">Roofly</span>
          </div>

          <div className="mb-10">
            <h2 className="font-display text-4xl text-[#1E3A5F] font-light leading-tight">
              {t('auth.loginHeading')}
            </h2>
            <p className="text-gray-500 text-sm mt-2">{t('auth.loginSubtitle')}</p>
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm" role="alert">
              <span className="mt-0.5 flex-shrink-0" aria-hidden="true">⚠</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">
                {t('auth.email')}
              </label>
              <input
                {...register('email')}
                id="email"
                type="email"
                autoComplete="email"
                placeholder={t('auth.emailPlaceholder')}
                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 focus:border-[#1E3A5F] transition-all placeholder-gray-300"
              />
              {errors.email && <p className="text-red-500 text-xs mt-2" role="alert">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="text-xs font-semibold text-gray-500 tracking-wider uppercase">
                  {t('auth.password')}
                </label>
                <Link to="/forgot-password" className="text-xs text-[#1E3A5F] hover:text-[#D4AF37] transition-colors underline-gold">
                  {t('auth.forgotShort')}
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/20 focus:border-[#1E3A5F] transition-all pr-12 placeholder-gray-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition-colors"
                  aria-label={showPassword ? t('auth.passwordHidden') : t('auth.passwordVisible')}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-2" role="alert">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-magnetic w-full flex items-center justify-center gap-2.5 bg-[#1E3A5F] text-white font-semibold py-4 rounded-xl hover:bg-[#162d4a] disabled:opacity-50 transition-all shadow-xl shadow-[#1E3A5F]/15 text-sm mt-2"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>{t('auth.signIn')} <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-500">
              {t('auth.noAccount')}{' '}
              <Link to="/register" className="font-semibold text-[#1E3A5F] hover:text-[#D4AF37] transition-colors">
                {t('auth.signupFree')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
