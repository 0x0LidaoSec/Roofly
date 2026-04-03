import api from './api'
import type { Lease } from '../types'

export interface CreateLeaseData {
  propertyId: string
  tenantId: string
  startDate: string
  endDate?: string
  rentAmount: number
  currency?: string
  deposit?: number
  paymentDay?: number
}

export const leasesService = {
  getAll: () => api.get<Lease[]>('/leases').then((r) => r.data),
  getById: (id: string) => api.get<Lease>(`/leases/${id}`).then((r) => r.data),
  create: (data: CreateLeaseData) => api.post<Lease>('/leases', data).then((r) => r.data),
  update: (id: string, data: Partial<CreateLeaseData> & { status?: string }) =>
    api.patch<Lease>(`/leases/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/leases/${id}`),
}
