import api from './api'
import type { Property } from '../types'

export interface ListingFilters {
  country?: string
  city?: string
  type?: string
  minPrice?: number
  maxPrice?: number
  rooms?: number
}

export const marketplaceService = {
  getListings: (filters?: ListingFilters) =>
    api.get<Property[]>('/marketplace/listings', { params: filters }).then((r) => r.data),
  getListingById: (id: string) => api.get<Property>(`/marketplace/listings/${id}`).then((r) => r.data),
}
