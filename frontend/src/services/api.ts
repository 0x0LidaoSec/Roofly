import axios from 'axios'
import { useAuthStore } from '../store/authStore'

// Normalise la baseURL : on retire un éventuel suffixe /api pour que
// tous les services puissent appeler /api/... sans doubler le préfixe
const rawBase = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3001'
const baseURL = rawBase.replace(/\/api\/?$/, '').replace(/\/$/, '')

const api = axios.create({
  baseURL,
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
})

// Intercepteur de requête — ajouter le token Supabase
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Intercepteur de réponse — déconnexion automatique sur 401
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default api
