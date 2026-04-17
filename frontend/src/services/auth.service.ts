import { supabase } from '../lib/supabase'
import api from './api'
import { useAuthStore } from '../store/authStore'
import type { User } from '../types'

export interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  phone: string
  country: string
  role: 'OWNER' | 'TENANT'
  ownerType?: 'INDIVIDUAL' | 'AGENCY'
}

export const authService = {
  /**
   * Inscription — crée le compte via le backend (Supabase Auth + Prisma),
   * puis connecte automatiquement l'utilisateur côté Supabase
   */
  register: async (data: RegisterData) => {
    // Créer le compte côté backend
    const response = await api.post<{ message: string; userId: string }>('/api/auth/register', data)

    // Connecter automatiquement après inscription
    const { data: authData } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    // Synchroniser le token dans le store immédiatement
    if (authData.session?.access_token) {
      useAuthStore.getState().setAccessToken(authData.session.access_token)
    }

    return response
  },

  /**
   * Connexion via Supabase Auth — retourne le profil Prisma
   */
  login: async (email: string, password: string) => {
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)

    // Injecter le token dans le store AVANT d'appeler le backend (évite une course avec onAuthStateChange)
    if (authData.session?.access_token) {
      useAuthStore.getState().setAccessToken(authData.session.access_token)
    }

    // Récupérer le profil complet depuis le backend — fallback sync-profile si /me échoue
    // (cas OAuth ou première connexion après migration)
    try {
      const { data } = await api.get<{ user: User }>('/api/auth/me')
      return { data }
    } catch {
      const { data } = await api.post<{ user: User }>('/api/auth/sync-profile')
      return { data }
    }
  },

  /**
   * Déconnexion Supabase
   */
  logout: async () => {
    await supabase.auth.signOut()
  },

  /**
   * Mot de passe oublié — envoie un code 6 chiffres par email (backend Resend)
   */
  forgotPassword: async (email: string) => {
    await api.post('/api/auth/forgot-password', { email })
  },

  /**
   * Vérifie le code 6 chiffres et retourne un resetToken court
   */
  verifyResetCode: async (email: string, code: string) => {
    const { data } = await api.post<{ resetToken: string }>('/api/auth/verify-reset-code', { email, code })
    return data.resetToken
  },

  /**
   * Réinitialise le mot de passe via le code ou le resetToken
   */
  resetPassword: async (payload: { email: string; code: string; newPassword: string } | { resetToken: string; newPassword: string }) => {
    await api.post('/api/auth/reset-password', payload)
  },

  /**
   * Vérifie l'email depuis le lien reçu dans le welcome email
   */
  verifyEmail: async (token: string) => {
    await api.post('/api/auth/verify-email', { token })
  },

  /**
   * Connexion Google OAuth via Supabase
   */
  loginWithGoogle: async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) throw new Error(error.message)
  },

  /**
   * Sync profil — crée l'entrée Prisma si elle n'existe pas (après OAuth)
   */
  syncProfile: async () => {
    const { data } = await api.post<{ user: User }>('/api/auth/sync-profile')
    return data
  },

  /**
   * Profil utilisateur depuis le backend
   */
  me: () => api.get<{ user: User }>('/api/auth/me'),

  /**
   * Session Supabase courante
   */
  getSession: () => supabase.auth.getSession(),

  /**
   * Renvoyer l'email de vérification via backend (Resend)
   */
  resendVerification: async (email: string) => {
    await api.post('/api/auth/resend-verification', { email })
  },

  /**
   * Écouter les changements d'état auth
   */
  onAuthStateChange: (callback: (event: string, session: unknown) => void) =>
    supabase.auth.onAuthStateChange(callback),
}
