import api from './api'
import type { Tenant } from '../types'

export interface CreateTenantData {
  firstName: string
  lastName: string
  phone: string
  email?: string
  idType?: string
  idNumber?: string
  notes?: string
}

export const tenantsService = {
  getAll: () => api.get<Tenant[]>('/api/tenants').then((r) => r.data),
  getById: (id: string) => api.get<Tenant>(`/api/tenants/${id}`).then((r) => r.data),
  create: (data: CreateTenantData) => api.post<Tenant>('/api/tenants', data).then((r) => r.data),
  update: (id: string, data: Partial<CreateTenantData>) =>
    api.patch<Tenant>(`/api/tenants/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/tenants/${id}`),
}
