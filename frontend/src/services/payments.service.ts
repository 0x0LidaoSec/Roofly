import api from './api'
import type { Payment } from '../types'

export interface CreatePaymentData {
  leaseId: string
  tenantId: string
  amount: number
  currency?: string
  month: string
  dueDate: string
  method?: string
}

export interface PaymentStats {
  totalRevenue: number
  pendingCount: number
  lateCount: number
  currentMonth: string
  recentPayments: Payment[]
}

export const paymentsService = {
  getAll: (filters?: { status?: string; month?: string; leaseId?: string }) =>
    api.get<Payment[]>('/api/payments', { params: filters }).then((r) => r.data),
  getById: (id: string) => api.get<Payment>(`/api/payments/${id}`).then((r) => r.data),
  getStats: () => api.get<PaymentStats>('/api/payments/stats').then((r) => r.data),
  create: (data: CreatePaymentData) => api.post<Payment>('/api/payments', data).then((r) => r.data),
  updateStatus: (id: string, data: { status: string; paidAt?: string; method?: string }) =>
    api.patch<Payment>(`/api/payments/${id}/status`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/payments/${id}`),
}
