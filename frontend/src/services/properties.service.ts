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
  getAll: () => api.get<Property[]>('/properties').then((r) => r.data),
  getById: (id: string) => api.get<Property>(`/properties/${id}`).then((r) => r.data),
  create: (data: CreatePropertyData) => api.post<Property>('/properties', data).then((r) => r.data),
  update: (id: string, data: Partial<CreatePropertyData>) =>
    api.patch<Property>(`/properties/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/properties/${id}`),
  togglePublish: (id: string) => api.patch<Property>(`/properties/${id}/publish`).then((r) => r.data),
}
