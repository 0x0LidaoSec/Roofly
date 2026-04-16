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

    // Récupérer le profil complet depuis le backend
    const { data } = await api.get<{ user: User }>('/api/auth/me')
    return { data }
  },

  /**
   * Déconnexion Supabase
   */
  logout: async () => {
    await supabase.auth.signOut()
  },

  /**
   * Mot de passe oublié — Supabase envoie l'email de reset
   */
  forgotPassword: async (email: string) => {
    const redirectTo = `${window.location.origin}/reset-password`
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
    if (error) throw new Error(error.message)
  },

  /**
   * Réinitialisation du mot de passe (après clic sur le lien email)
   */
  resetPassword: async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(error.message)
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
   * Renvoyer l'email de vérification via Supabase OTP
   */
  resendVerification: async (email: string) => {
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    if (error) throw new Error(error.message)
  },

  /**
   * Écouter les changements d'état auth
   */
  onAuthStateChange: (callback: (event: string, session: unknown) => void) =>
    supabase.auth.onAuthStateChange(callback),
}
