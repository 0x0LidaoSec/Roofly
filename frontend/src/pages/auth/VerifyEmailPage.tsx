import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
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
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center max-w-sm w-full">
        {status === 'loading' && (
          <>
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1E3A5F] mx-auto mb-4" />
            <p className="text-gray-600">Vérification en cours...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="text-5xl mb-4">✅</div>
            <h2 className="font-bold text-xl text-gray-900 mb-2">Email vérifié !</h2>
            <p className="text-gray-500 text-sm">Bienvenue sur Roofly 🎉 Redirection...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="text-5xl mb-4">❌</div>
            <h2 className="font-bold text-xl text-gray-900 mb-2">Lien invalide</h2>
            <p className="text-gray-500 text-sm">Ce lien est invalide ou expiré.</p>
          </>
        )}
      </div>
    </div>
  )
}
