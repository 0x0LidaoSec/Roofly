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
    api.get<Expense[]>('/expenses', { params: propertyId ? { propertyId } : {} }).then((r) => r.data),
  create: (data: CreateExpenseData) => api.post<Expense>('/expenses', data).then((r) => r.data),
  delete: (id: string) => api.delete(`/expenses/${id}`),
}
