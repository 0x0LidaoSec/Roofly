import api from './api'
import type { Expense } from '../types'

export interface CreateExpenseData {
  propertyId: string
  type: 'REPAIRS' | 'TAXES' | 'INSURANCE' | 'MANAGEMENT' | 'OTHER'
  amount: number
  currency?: string
  date: string
  description?: string
}

export const expensesService = {
  getAll: (propertyId?: string) =>
    api.get<Expense[]>('/api/expenses', { params: propertyId ? { propertyId } : {} }).then((r) => r.data),
  create: (data: CreateExpenseData) => api.post<Expense>('/api/expenses', data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/expenses/${id}`),
}
