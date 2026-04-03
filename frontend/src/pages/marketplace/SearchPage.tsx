import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { marketplaceService, type ListingFilters } from '../../services/marketplace.service'
import { currencyService } from '../../services/currency.service'
import { Link } from 'react-router-dom'
import type { Property } from '../../types'

const TYPE_LABELS: Record<string, string> = { HOUSE: 'Maison', APARTMENT: 'Appartement', COMMERCIAL: 'Commerce', LAND: 'Terrain', STUDIO: 'Studio', VILLA: 'Villa' }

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
    <div className="min-h-screen bg-gray-50">
      {/* Filtres */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap gap-2 items-center">
          <input
            value={draft.city}
            onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value }))}
            placeholder="Ville"
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
          />
          <select
            value={draft.type}
            onChange={(e) => setDraft((d) => ({ ...d, type: e.target.value }))}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
          >
            <option value="">Tous types</option>
            {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <input
            value={draft.minPrice}
            onChange={(e) => setDraft((d) => ({ ...d, minPrice: e.target.value }))}
            type="number"
            placeholder="Prix min"
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-28 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
          />
          <input
            value={draft.maxPrice}
            onChange={(e) => setDraft((d) => ({ ...d, maxPrice: e.target.value }))}
            type="number"
            placeholder="Prix max"
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-28 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
          />
          <button onClick={applyFilters} className="px-4 py-1.5 bg-[#1E3A5F] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors">
            Filtrer
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 md:p-6">
        <p className="text-sm text-gray-500 mb-4">{listings.length} résultat{listings.length > 1 ? 's' : ''}</p>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-pulse">
            {[...Array(8)].map((_, i) => <div key={i} className="h-64 bg-gray-100 rounded-xl" />)}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🔍</p>
            <p className="text-gray-500">Aucun résultat pour ces critères</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {listings.map((p) => (
              <Link key={p.id} to={`/marketplace/${p.id}`} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100 block">
                <div className="h-44 bg-gray-100">
                  {p.photos[0] ? (
                    <img src={p.photos[0]} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">🏠</div>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-semibold text-gray-900 truncate">{p.name}</p>
                  <p className="text-xs text-gray-400">{TYPE_LABELS[p.type]} · {p.city}, {p.country}</p>
                  <p className="text-lg font-bold text-[#1E3A5F] mt-2">
                    {currencyService.format(p.rentAmount, p.currency)}
                    <span className="text-sm font-normal text-gray-400">/mois</span>
                  </p>
                  {p.rooms && <p className="text-xs text-gray-400 mt-1">{p.rooms} pièces{p.surface ? ` · ${p.surface} m²` : ''}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
