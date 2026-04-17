import { useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { authService } from '../services/auth.service'
import { supabase } from '../lib/supabase'
import type { User } from '../types'

export function useAuth() {
  const { user, isAuthenticated, setUser, setAccessToken, logout: storeLogout } = useAuthStore()
  const navigate = useNavigate()

  // Écouter les changements de session Supabase
  useEffect(() => {
    // Initialiser avec la session existante — et hydrater le profil si manquant
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return
      setAccessToken(session.access_token)

      // Si la session Supabase est valide mais le store n'a pas d'utilisateur
      // (refresh, cache localStorage vidé, sync OAuth), re-fetch le profil
      if (!useAuthStore.getState().user) {
        try {
          const { data } = await authService.me()
          setUser(data.user)
        } catch {
          // /me échoue (401 / profil manquant) → on laisse onAuthStateChange gérer
        }
      }
    })

    // Écouter les changements d'état auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAccessToken(session?.access_token ?? null)

      if (!session) {
        storeLogout()
      }
    })

    return () => subscription.unsubscribe()
  }, [setAccessToken, setUser, storeLogout])

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await authService.login(email, password)
      setUser(data.user)
      // Redirection selon rôle
      if (data.user.role === 'ADMIN') navigate('/admin')
      else if (data.user.role === 'OWNER') navigate('/dashboard')
      else navigate('/tenant/dashboard')
    },
    [setUser, navigate],
  )

  const loginWithGoogle = useCallback(async () => {
    await authService.loginWithGoogle()
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      storeLogout()
      navigate('/login')
    }
  }, [storeLogout, navigate])

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authService.me()
      setUser(data.user)
      return data.user
    } catch {
      storeLogout()
      return null
    }
  }, [setUser, storeLogout])

  return {
    user: user as User | null,
    isAuthenticated,
    login,
    loginWithGoogle,
    logout,
    refreshUser,
  }
}
