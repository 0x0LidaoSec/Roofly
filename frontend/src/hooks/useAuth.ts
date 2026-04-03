import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { authService } from '../services/auth.service'
import type { User } from '../types'

export function useAuth() {
  const { user, isAuthenticated, setUser, logout: storeLogout } = useAuthStore()
  const navigate = useNavigate()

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
    logout,
    refreshUser,
  }
}
