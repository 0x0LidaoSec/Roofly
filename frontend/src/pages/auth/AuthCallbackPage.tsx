import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, AlertCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuthStore } from '../../store/authStore'
import { authService } from '../../services/auth.service'

/**
 * Page de callback OAuth — Supabase redirige ici après Google OAuth.
 * Synchronise le profil Prisma puis redirige vers le dashboard.
 */
export default function AuthCallbackPage() {
  const navigate = useNavigate()
  const { setUser, setAccessToken } = useAuthStore()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function handleCallback() {
      try {
        const { data: { session } } = await supabase.auth.getSession()

        if (!session) {
          setError('Session introuvable')
          return
        }

        setAccessToken(session.access_token)

        // Synchroniser le profil Prisma (le crée s'il n'existe pas)
        const { user } = await authService.syncProfile()
        setUser(user)

        // Redirection selon rôle
        if (user.role === 'ADMIN') navigate('/admin', { replace: true })
        else if (user.role === 'OWNER') navigate('/dashboard', { replace: true })
        else navigate('/tenant/dashboard', { replace: true })
      } catch {
        setError('Erreur lors de la connexion')
      }
    }

    handleCallback()
  }, [navigate, setUser, setAccessToken])

  if (error) {
    return (
      <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 bg-gray-50/50">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center max-w-sm w-full">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="font-bold text-xl text-gray-900 mb-2">Erreur</h2>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 bg-gray-50/50">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center max-w-sm w-full">
        <div className="w-16 h-16 rounded-2xl bg-[#1E3A5F]/8 flex items-center justify-center mx-auto mb-5">
          <Loader2 className="w-8 h-8 text-[#1E3A5F] animate-spin" />
        </div>
        <p className="text-gray-600 font-medium">Connexion en cours...</p>
      </div>
    </div>
  )
}
