import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, MapPin, Bed } from 'lucide-react'
import { marketplaceService, type ListingFilters } from '../../services/marketplace.service'
import { currencyService } from '../../services/currency.service'
import type { Property } from '../../types'

const TYPE_LABELS: Record<string, string> = { HOUSE: 'Maison', APARTMENT: 'Appartement', COMMERCIAL: 'Commerce', LAND: 'Terrain', STUDIO: 'Studio', VILLA: 'Villa' }
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop'

const inputClass = 'bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState<ListingFilters>({
    city: searchParams.get('city') || undefined,
    type: searchParams.get('type') || undefined,
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
  })
  const [draft, setDraft] = useState({
    city: searchParams.get('city') || '',
    type: searchParams.get('type') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  })

  const { data: listings = [], isLoading } = useQuery<Property[]>({
    queryKey: ['marketplace-search', filters],
    queryFn: () => marketplaceService.getListings(filters),
  })

  const applyFilters = () => {
    setFilters({
      city: draft.city || undefined,
      type: draft.type || undefined,
      minPrice: draft.minPrice ? Number(draft.minPrice) : undefined,
      maxPrice: draft.maxPrice ? Number(draft.maxPrice) : undefined,
    })
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Filtres */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[160px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
            <input value={draft.city} onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value }))} placeholder="Ville" className={`${inputClass} w-full pl-10`} />
          </div>
          <select value={draft.type} onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value }))} className={inputClass}>
            <option value="">Tous types</option>
            {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <input value={draft.minPrice} onChange={(e) => setDraft((d) => ({ ...d, minPrice: e.target.value }))} type="number" placeholder="Prix min" className={`${inputClass} w-28`} />
          <input value={draft.maxPrice} onChange={(e) => setDraft((d) => ({ ...d, maxPrice: e.target.value }))} type="number" placeholder="Prix max" className={`${inputClass} w-28`} />
          <button onClick={applyFilters} className="px-5 py-2.5 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
            Filtrer
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 md:p-6">
        <p className="text-sm text-gray-500 mb-5">{listings.length} resultat{listings.length > 1 ? 's' : ''}</p>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
            {[...Array(8)].map((_, i) => <div key={i} className="h-72 bg-gray-100 rounded-2xl" />)}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
              <Search className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-500 text-lg font-medium">Aucun resultat pour ces criteres</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {listings.map((p) => (
              <Link key={p.id} to={`/marketplace/${p.id}`} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden border border-gray-100 block group">
                <div className="h-44 bg-gray-100 overflow-hidden">
                  <img src={p.photos?.[0] || FALLBACK_IMG} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                </div>
                <div className="p-4">
                  <p className="font-semibold text-gray-900 truncate">{p.name}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                    <MapPin className="w-3 h-3" />
                    {TYPE_LABELS[p.type]} · {p.city}, {p.country}
                  </div>
                  <p className="text-lg font-bold text-[#1E3A5F] mt-2">
                    {currencyService.format(p.rentAmount, p.currency)}
                    <span className="text-sm font-normal text-gray-400">/mois</span>
                  </p>
                  {p.rooms && (
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-1.5">
                      <Bed className="w-3 h-3" /> {p.rooms} pieces{p.surface ? ` · ${p.surface} m²` : ''}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
