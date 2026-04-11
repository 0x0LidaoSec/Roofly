import api from './api'
import type { Property } from '../types'

export interface CreatePropertyData {
  name: string
  type: 'HOUSE' | 'APARTMENT' | 'COMMERCIAL' | 'LAND' | 'STUDIO' | 'VILLA'
  address: string
  city: string
  country: string
  currency?: string
  rentAmount: number
  surface?: number
  rooms?: number
  bathrooms?: number
  description?: string
  photos?: string[]
  amenities?: string[]
}

export const propertiesService = {
  getAll: () => api.get<Property[]>('/api/properties').then((r) => r.data),
  getById: (id: string) => api.get<Property>(`/api/properties/${id}`).then((r) => r.data),
  create: (data: CreatePropertyData) => api.post<Property>('/api/properties', data).then((r) => r.data),
  update: (id: string, data: Partial<CreatePropertyData>) =>
    api.patch<Property>(`/api/properties/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/api/properties/${id}`),
  togglePublish: (id: string) => api.patch<Property>(`/api/properties/${id}/publish`).then((r) => r.data),
}
