import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search, MapPin, SlidersHorizontal, ArrowRight, Bed, Maximize2 } from 'lucide-react'
import { marketplaceService, type ListingFilters } from '../../services/marketplace.service'
import { currencyService } from '../../services/currency.service'
import type { Property } from '../../types'

const TYPE_LABELS: Record<string, string> = {
  HOUSE: 'Villa', APARTMENT: 'Appartement', COMMERCIAL: 'Commerce',
  LAND: 'Terrain', STUDIO: 'Studio', VILLA: 'Villa de Prestige',
}

const HERO_STATS = [
  { value: '2 400+', label: 'Propriétés' },
  { value: '15', label: 'Pays' },
  { value: '98%', label: 'Satisfaction' },
  { value: '10K+', label: 'Clients' },
]

const FEATURED_IMAGES = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1505843513577-22bb7d21e455?w=800&auto=format&fit=crop&q=80',
]

function PropertyCard({ property, index }: { property: Property; index: number }) {
  const img = property.photos[0] ?? FEATURED_IMAGES[index % FEATURED_IMAGES.length]
  return (
    <Link
      to={`/marketplace/${property.id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Image */}
      <div className="card-img-wrap relative h-56 bg-gray-100">
        <img src={img} alt={property.name} className="w-full h-full object-cover" />
        {/* Type badge */}
        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[#1E3A5F] text-[11px] font-semibold px-2.5 py-1 rounded-full tracking-wide">
          {TYPE_LABELS[property.type] ?? property.type}
        </span>
        {/* Price overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-2 group-hover:translate-y-0 transform">
          <span className="text-white font-display text-lg font-medium">
            {currencyService.format(property.rentAmount, property.currency)}
            <span className="text-white/70 text-sm font-sans font-normal">/mois</span>
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-semibold text-gray-900 text-base truncate group-hover:text-[#1E3A5F] transition-colors">
          {property.name}
        </h3>
        <div className="flex items-center gap-1 text-gray-400 text-sm mt-1">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{property.city}, {property.country}</span>
        </div>

        {/* Features */}
        {(property.rooms || property.surface) && (
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-50">
            {property.rooms && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Bed className="w-3.5 h-3.5" />
                <span>{property.rooms} pièces</span>
              </div>
            )}
            {property.surface && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{property.surface} m²</span>
              </div>
            )}
          </div>
        )}

        {/* Price (always visible) */}
        <div className="mt-3 flex items-center justify-between">
          <p className="font-display text-xl font-medium text-[#1E3A5F]">
            {currencyService.format(property.rentAmount, property.currency)}
            <span className="text-sm font-sans font-normal text-gray-400 ml-1">/mois</span>
          </p>
          <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#F97316] group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </Link>
  )
}

export default function MarketplacePage() {
  const [filters, setFilters] = useState<ListingFilters>({})
  const [search, setSearch] = useState({ city: '', type: '', minPrice: '', maxPrice: '' })
  const [showFilters, setShowFilters] = useState(false)

  const { data: listings = [], isLoading } = useQuery<Property[]>({
    queryKey: ['marketplace', filters],
    queryFn: () => marketplaceService.getListings(filters),
  })

  const handleSearch = () => {
    setFilters({
      city: search.city || undefined,
      type: search.type || undefined,
      minPrice: search.minPrice ? Number(search.minPrice) : undefined,
      maxPrice: search.maxPrice ? Number(search.maxPrice) : undefined,
    })
  }

  return (
    <div className="min-h-screen bg-white">
      {/* ── HERO ── */}
      <section className="relative h-screen min-h-[600px] flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600&auto=format&fit=crop&q=85"
            alt="Luxury villa"
            className="w-full h-full object-cover hero-img"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0D1B2E]/60 via-[#0D1B2E]/40 to-[#0D1B2E]/70" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 w-full pt-20">
          <div className="max-w-3xl">
            {/* Eyebrow */}
            <p className="fade-up text-[#D4AF37] text-xs tracking-[0.35em] uppercase font-medium mb-6">
              L'immobilier de prestige en Afrique
            </p>

            {/* Heading */}
            <h1 className="fade-up fade-up-1 font-display text-5xl md:text-7xl text-white leading-[1.05] font-light mb-8">
              Trouvez votre<br />
              <em className="font-normal not-italic text-[#D4AF37]">havre de paix</em><br />
              en Afrique.
            </h1>

            {/* Search bar */}
            <div className="fade-up fade-up-2 bg-white/95 backdrop-blur-md rounded-2xl p-2 flex flex-col md:flex-row gap-2 shadow-2xl max-w-2xl">
              <div className="flex-1 flex items-center gap-3 px-4 py-2.5 bg-gray-50 rounded-xl">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <input
                  value={search.city}
                  onChange={(e) => setSearch((s) => ({ ...s, city: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Ville, quartier, pays..."
                  className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span className="hidden md:inline">Filtres</span>
                </button>
                <button
                  onClick={handleSearch}
                  className="flex items-center gap-2 bg-[#1E3A5F] text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-colors shadow-lg shadow-[#1E3A5F]/30"
                >
                  <Search className="w-4 h-4" />
                  Rechercher
                </button>
              </div>
            </div>

            {/* Advanced filters */}
            {showFilters && (
              <div className="fade-up mt-3 bg-white/95 backdrop-blur-md rounded-2xl p-4 flex flex-wrap gap-3 shadow-xl max-w-2xl">
                <select
                  value={search.type}
                  onChange={(e) => setSearch((s) => ({ ...s, type: e.target.value }))}
                  className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#1E3A5F] bg-gray-50"
                >
                  <option value="">Tous types</option>
                  {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <input
                  value={search.minPrice}
                  onChange={(e) => setSearch((s) => ({ ...s, minPrice: e.target.value }))}
                  type="number"
                  placeholder="Prix min"
                  className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-32 focus:outline-none focus:border-[#1E3A5F] bg-gray-50"
                />
                <input
                  value={search.maxPrice}
                  onChange={(e) => setSearch((s) => ({ ...s, maxPrice: e.target.value }))}
                  type="number"
                  placeholder="Prix max"
                  className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-32 focus:outline-none focus:border-[#1E3A5F] bg-gray-50"
                />
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="fade-up fade-up-3 mt-16 flex flex-wrap gap-10">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl md:text-4xl text-white font-light">{stat.value}</p>
                <p className="text-white/50 text-xs tracking-widest uppercase mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40">
          <div className="w-px h-12 bg-white/20 animate-pulse" />
          <p className="text-[10px] tracking-[0.3em] uppercase">Défiler</p>
        </div>
      </section>

      {/* ── EDITORIAL STRIP ── */}
      <section className="bg-[#FAFAF8] py-6 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs tracking-[0.25em] uppercase text-gray-400 font-medium">Paiements sécurisés via</p>
          <div className="flex items-center gap-6 text-sm font-medium text-gray-500">
            {['CinetPay', 'Flutterwave', 'FedaPay', 'KKiaPay', 'Hub2'].map((gw) => (
              <span key={gw} className="hover:text-[#1E3A5F] transition-colors cursor-default">{gw}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── LISTINGS ── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        {/* Section header */}
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-[#D4AF37] text-[11px] tracking-[0.3em] uppercase font-medium mb-3">
              Sélection exclusive
            </p>
            <h2 className="font-display text-4xl md:text-5xl text-[#1E3A5F] font-light leading-tight">
              {Object.keys(filters).some(k => filters[k as keyof ListingFilters] !== undefined)
                ? `${listings.length} résultat${listings.length > 1 ? 's' : ''}`
                : 'Nos propriétés'}
            </h2>
          </div>
          {Object.keys(filters).some(k => filters[k as keyof ListingFilters] !== undefined) && (
            <button
              onClick={() => { setFilters({}); setSearch({ city: '', type: '', minPrice: '', maxPrice: '' }) }}
              className="text-sm text-gray-400 hover:text-gray-700 transition-colors border border-gray-200 px-4 py-2 rounded-xl"
            >
              Réinitialiser
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden">
                <div className="h-56 bg-gray-100" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-5 bg-gray-100 rounded w-1/3 mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-32">
            <p className="font-display text-6xl text-gray-100 mb-4">∅</p>
            <p className="text-gray-400 text-lg">Aucune propriété disponible</p>
            <p className="text-gray-300 text-sm mt-2">Modifiez vos critères de recherche</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}
          </div>
        )}
      </section>

      {/* ── PRESTIGE BANNER ── */}
      <section className="relative h-80 overflow-hidden mx-6 md:mx-10 mb-24 rounded-3xl">
        <img
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&auto=format&fit=crop&q=80"
          alt="Interior luxury"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#0D1B2E]/65" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <p className="text-[#D4AF37] text-xs tracking-[0.35em] uppercase mb-4">Pour les propriétaires</p>
          <h2 className="font-display text-3xl md:text-4xl text-white font-light mb-6">
            Gérez votre patrimoine<br />avec élégance.
          </h2>
          <Link
            to="/register"
            className="bg-white text-[#1E3A5F] text-sm font-semibold px-8 py-3 rounded-xl hover:bg-[#FAFAF8] transition-colors shadow-lg"
          >
            Démarrer gratuitement
          </Link>
        </div>
      </section>
    </div>
  )
}
