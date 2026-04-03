import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { authService } from '../../services/auth.service'
import { useAuthStore } from '../../store/authStore'

export default function VerifyEmailPage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    if (!token) { setStatus('error'); return }

    authService.verifyEmail(token)
      .then(({ data }) => {
        if (data.user) {
          setUser(data.user)
          setStatus('success')
          const dest = data.user.role === 'TENANT' ? '/tenant/dashboard' : '/dashboard'
          setTimeout(() => navigate(dest, { replace: true }), 2000)
        } else {
          setStatus('success')
          setTimeout(() => navigate('/login', { replace: true }), 2000)
        }
      })
      .catch(() => setStatus('error'))
  }, [token, navigate, setUser])

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 bg-gray-50/50">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center max-w-sm w-full">
        {status === 'loading' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-[#1E3A5F]/8 flex items-center justify-center mx-auto mb-5">
              <Loader2 className="w-8 h-8 text-[#1E3A5F] animate-spin" />
            </div>
            <p className="text-gray-600 font-medium">Verification en cours...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h2 className="font-bold text-xl text-gray-900 mb-2">Email verifie !</h2>
            <p className="text-gray-500 text-sm">Bienvenue sur Roofly. Redirection...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="font-bold text-xl text-gray-900 mb-2">Lien invalide</h2>
            <p className="text-gray-500 text-sm">Ce lien est invalide ou expire.</p>
          </>
        )}
      </div>
    </div>
  )
}
