import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: import.meta.env.DEV ? (import.meta.env.VITE_API_URL as string || 'http://localhost:3001') : '',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Intercepteur de réponse — déconnexion automatique sur 401
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      // Déconnexion automatique si session expirée
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default api
