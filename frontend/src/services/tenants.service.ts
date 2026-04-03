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
  getAll: () => api.get<Tenant[]>('/tenants').then((r) => r.data),
  getById: (id: string) => api.get<Tenant>(`/tenants/${id}`).then((r) => r.data),
  create: (data: CreateTenantData) => api.post<Tenant>('/tenants', data).then((r) => r.data),
  update: (id: string, data: Partial<CreateTenantData>) =>
    api.patch<Tenant>(`/tenants/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/tenants/${id}`),
}
