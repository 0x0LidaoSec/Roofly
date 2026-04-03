import api from './api'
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
  register: (data: RegisterData) =>
    api.post<{ message: string }>('/api/auth/register', data),

  login: (email: string, password: string) =>
    api.post<{ user: User }>('/api/auth/login', { email, password }),

  logout: () => api.post('/api/auth/logout'),

  forgotPassword: (email: string) =>
    api.post('/api/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string) =>
    api.post('/api/auth/reset-password', { token, password }),

  verifyEmail: (token: string) =>
    api.get<{ user: User }>(`/api/auth/verify-email/${token}`),

  me: () => api.get<{ user: User }>('/api/auth/me'),

  resendVerification: (email: string) =>
    api.post('/api/auth/resend-verification', { email }),
}
