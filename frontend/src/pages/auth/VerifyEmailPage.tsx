import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { authService } from '../../services/auth.service'

export default function VerifyEmailPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)
  const setAccessToken = useAuthStore((s) => s.setAccessToken)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        setAccessToken(session.access_token)
        try {
          const { data } = await authService.me()
          if (data.user) {
            setUser(data.user)
            setStatus('success')
            const dest = data.user.role === 'TENANT' ? '/tenant/dashboard' : '/dashboard'
            setTimeout(() => navigate(dest, { replace: true }), 2000)
            return
          }
        } catch { /* profile not yet created */ }
        setStatus('success')
        setTimeout(() => navigate('/login', { replace: true }), 2000)
      } else {
        setStatus('error')
      }
    })
  }, [navigate, setUser, setAccessToken])

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 bg-gray-50/50">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center max-w-sm w-full">
        {status === 'loading' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-[#1E3A5F]/8 flex items-center justify-center mx-auto mb-5">
              <Loader2 className="w-8 h-8 text-[#1E3A5F] animate-spin" />
            </div>
            <p className="text-gray-600 font-medium">{t('authPages.verifying')}</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="font-bold text-xl text-gray-900 mb-2">{t('authPages.emailVerified')}</h2>
            <p className="text-gray-500 text-sm">{t('authPages.welcomeRedirect')}</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="font-bold text-xl text-gray-900 mb-2">{t('authPages.invalidLink')}</h2>
            <p className="text-gray-500 text-sm">{t('authPages.invalidLinkDesc')}</p>
          </>
        )}
      </div>
    </div>
  )
}
