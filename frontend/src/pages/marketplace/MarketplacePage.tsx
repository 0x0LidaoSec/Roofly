import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Search, MapPin, SlidersHorizontal, ArrowRight, Bed, Maximize2,
  Shield, Bell, BarChart3, Globe2, MessageSquare, CreditCard,
  Building2, Users, TrendingUp, Star, ChevronRight, Sparkles,
} from 'lucide-react'
import { marketplaceService, type ListingFilters } from '../../services/marketplace.service'
import { currencyService } from '../../services/currency.service'
import { SEO } from '../../components/shared/SEO'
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

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Créez votre espace',
    desc: 'Inscrivez-vous en 30 secondes. Choisissez votre profil : propriétaire, agence ou locataire.',
    icon: Building2,
  },
  {
    step: '02',
    title: 'Ajoutez vos biens',
    desc: 'Enregistrez vos propriétés avec photos, loyers et documents. Tout est centralisé.',
    icon: Sparkles,
  },
  {
    step: '03',
    title: 'Gérez sans effort',
    desc: 'Suivi des paiements, rappels automatiques, messagerie intégrée. Roofly travaille pour vous.',
    icon: TrendingUp,
  },
]

const FEATURES = [
  {
    icon: CreditCard,
    title: 'Paiements africains',
    desc: 'CinetPay, Flutterwave, FedaPay, Mobile Money. Vos locataires paient comme ils veulent.',
    accent: '#D4AF37',
  },
  {
    icon: Bell,
    title: 'Rappels automatiques',
    desc: 'SMS et email avant chaque échéance. Fini les relances manuelles et les retards.',
    accent: '#F97316',
  },
  {
    icon: BarChart3,
    title: 'Tableaux de bord',
    desc: 'Revenus, taux d\'occupation, dépenses. Visualisez la santé de votre patrimoine en temps réel.',
    accent: '#1E3A5F',
  },
  {
    icon: MessageSquare,
    title: 'Messagerie intégrée',
    desc: 'Communiquez directement avec vos locataires. Historique complet et notifications.',
    accent: '#10B981',
  },
  {
    icon: Shield,
    title: 'Portail locataire',
    desc: 'Vos locataires consultent leur bail, paient en ligne et signalent les incidents.',
    accent: '#8B5CF6',
  },
  {
    icon: Globe2,
    title: 'Multi-devises',
    desc: 'XOF, XAF, NGN, GHS, KES, USD. Gérez vos biens dans n\'importe quel pays africain.',
    accent: '#EC4899',
  },
]

const TESTIMONIALS = [
  {
    text: "Roofly a transformé la gestion de mes 12 villas à Abidjan. Je recevais mes loyers en retard, maintenant tout est automatisé. Un gain de temps incroyable.",
    author: 'Kofi Mensah',
    role: 'Propriétaire · 12 biens',
    location: "Côte d'Ivoire",
    flag: '🇨🇮',
    rating: 5,
  },
  {
    text: "En tant qu'agence, on gérait tout sur Excel. Avec Roofly, chaque agent a son espace, les locataires paient en ligne et on a enfin une vue d'ensemble.",
    author: 'Aminata Diallo',
    role: 'Directrice · Agence Immobilière',
    location: 'Sénégal',
    flag: '🇸🇳',
    rating: 5,
  },
  {
    text: "Le portail locataire est génial. Je vois mon bail, je paie mon loyer en 2 clics via Mobile Money. Plus besoin de me déplacer ou d'appeler le propriétaire.",
    author: 'Emmanuel Kodjo',
    role: 'Locataire',
    location: 'Togo',
    flag: '🇹🇬',
    rating: 5,
  },
]

const COUNTRIES = [
  { name: 'Sénégal', flag: '🇸🇳', properties: '340+' },
  { name: "Côte d'Ivoire", flag: '🇨🇮', properties: '520+' },
  { name: 'Cameroun', flag: '🇨🇲', properties: '280+' },
  { name: 'Bénin', flag: '🇧🇯', properties: '190+' },
  { name: 'Togo', flag: '🇹🇬', properties: '150+' },
  { name: 'Nigeria', flag: '🇳🇬', properties: '420+' },
  { name: 'Ghana', flag: '🇬🇭', properties: '310+' },
  { name: 'Mali', flag: '🇲🇱', properties: '90+' },
]

// ────────────────────────── PropertyCard ──────────────────────────

function PropertyCard({ property, index }: { property: Property; index: number }) {
  const img = property.photos[0] ?? FEATURED_IMAGES[index % FEATURED_IMAGES.length]
  return (
    <Link
      to={`/marketplace/${property.id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="card-img-wrap relative h-56 bg-gray-100">
        <img src={img} alt={property.name} className="w-full h-full object-cover" loading="lazy" />
        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[#1E3A5F] text-[11px] font-semibold px-2.5 py-1 rounded-full tracking-wide">
          {TYPE_LABELS[property.type] ?? property.type}
        </span>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-2 group-hover:translate-y-0 transform">
          <span className="text-white font-display text-lg font-medium">
            {currencyService.format(property.rentAmount, property.currency)}
            <span className="text-white/70 text-sm font-sans font-normal">/mois</span>
          </span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-semibold text-gray-900 text-base truncate group-hover:text-[#1E3A5F] transition-colors">
          {property.name}
        </h3>
        <div className="flex items-center gap-1 text-gray-400 text-sm mt-1">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{property.city}, {property.country}</span>
        </div>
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

// ────────────────────────── Page ──────────────────────────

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
      <SEO
        title="Marketplace — Immobilier en Afrique"
        description="Trouvez votre bien immobilier en Afrique. Villas, appartements, commerces dans 15 pays africains. Paiements sécurisés via Mobile Money."
        canonical="/marketplace"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Roofly',
          url: 'https://roofly.app',
          description: 'Plateforme de gestion immobilière n°1 en Afrique',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://roofly.app/marketplace?q={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        }}
      />

      {/* ══════════════════════════════════════════════════════════════
          HERO — Full-screen immersive
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative h-screen min-h-[600px] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600&auto=format&fit=crop&q=85"
            alt="Villa de prestige en Afrique"
            className="w-full h-full object-cover hero-img"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0D1B2E]/60 via-[#0D1B2E]/40 to-[#0D1B2E]/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 w-full pt-20">
          <div className="max-w-3xl">
            <p className="fade-up text-[#D4AF37] text-xs tracking-[0.35em] uppercase font-medium mb-6">
              La plateforme immobilière n°1 en Afrique
            </p>
            <h1 className="fade-up fade-up-1 font-display text-5xl md:text-7xl text-white leading-[1.05] font-light mb-6">
              Gérez votre patrimoine<br />
              <em className="font-normal not-italic text-[#D4AF37]">immobilier</em><br />
              en toute sérénité.
            </h1>
            <p className="fade-up fade-up-1 text-white/60 text-lg max-w-xl mb-8">
              Propriétaires, agences et locataires : une seule plateforme pour gérer vos biens, encaisser vos loyers et communiquer efficacement.
            </p>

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

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/40">
          <div className="w-px h-12 bg-white/20 animate-pulse" />
          <p className="text-[10px] tracking-[0.3em] uppercase">Défiler</p>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          PAYMENT PARTNERS STRIP
      ══════════════════════════════════════════════════════════════ */}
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

      {/* ══════════════════════════════════════════════════════════════
          HOW IT WORKS — 3-step process
      ══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-24">
        <div className="text-center mb-16">
          <p className="text-[#D4AF37] text-[11px] tracking-[0.3em] uppercase font-medium mb-4">
            Simple et rapide
          </p>
          <h2 className="font-display text-4xl md:text-5xl text-[#1E3A5F] font-light leading-tight">
            Commencez en 3 étapes
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {HOW_IT_WORKS.map((item, i) => {
            const Icon = item.icon
            return (
              <div key={item.step} className="group relative">
                {/* Connecteur entre les étapes */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-12 left-[calc(50%+60px)] w-[calc(100%-120px)] h-px bg-gradient-to-r from-[#D4AF37]/40 to-[#D4AF37]/10" />
                )}

                <div className="text-center">
                  {/* Numéro + Icône */}
                  <div className="relative inline-flex items-center justify-center w-24 h-24 mb-6">
                    <div className="absolute inset-0 rounded-2xl bg-[#1E3A5F]/5 rotate-6 group-hover:rotate-12 transition-transform duration-500" />
                    <div className="relative w-full h-full rounded-2xl bg-white border border-gray-100 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                      <Icon className="w-8 h-8 text-[#1E3A5F]" />
                    </div>
                    <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#D4AF37] text-white text-xs font-bold flex items-center justify-center shadow-lg">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="font-semibold text-gray-900 text-lg mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">{item.desc}</p>
                </div>
              </div>
            )
          })}
        </div>

        <div className="text-center mt-14">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-[#1E3A5F] text-white font-semibold px-8 py-4 rounded-xl hover:bg-[#162d4a] transition-all hover:shadow-xl hover:shadow-[#1E3A5F]/20 text-sm"
          >
            Créer mon compte gratuitement <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FEATURES GRID — Why Roofly
      ══════════════════════════════════════════════════════════════ */}
      <section className="bg-[#0D1B2E] py-24 px-6 relative overflow-hidden">
        {/* Texture de fond */}
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] rounded-full bg-[#D4AF37] blur-[120px]" />
          <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] rounded-full bg-blue-400 blur-[100px]" />
        </div>

        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[#D4AF37] text-[11px] tracking-[0.3em] uppercase font-medium mb-4">
              Conçu pour l'Afrique
            </p>
            <h2 className="font-display text-4xl md:text-5xl text-white font-light leading-tight mb-4">
              Pourquoi choisir Roofly ?
            </h2>
            <p className="text-white/50 text-sm max-w-lg mx-auto">
              La première plateforme de gestion immobilière pensée pour les réalités du marché africain.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className="group relative bg-white/[0.04] backdrop-blur-sm border border-white/[0.08] rounded-2xl p-7 hover:bg-white/[0.08] transition-all duration-500"
                >
                  {/* Icône */}
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center mb-5"
                    style={{ backgroundColor: `${feat.accent}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: feat.accent }} />
                  </div>

                  <h3 className="text-white font-semibold text-base mb-2">{feat.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed">{feat.desc}</p>

                  {/* Hover glow */}
                  <div
                    className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background: `radial-gradient(200px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${feat.accent}08, transparent)`,
                    }}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          PROPERTY LISTINGS
      ══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-24">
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
            <p className="text-gray-400 text-lg">Aucune propriété disponible pour le moment</p>
            <p className="text-gray-300 text-sm mt-2">De nouvelles propriétés sont ajoutées chaque jour</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════════════════════
          TESTIMONIALS — Social proof
      ══════════════════════════════════════════════════════════════ */}
      <section className="bg-[#FAFAF8] py-24 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[#D4AF37] text-[11px] tracking-[0.3em] uppercase font-medium mb-4">
              Témoignages
            </p>
            <h2 className="font-display text-4xl md:text-5xl text-[#1E3A5F] font-light leading-tight">
              Ils nous font confiance
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col"
              >
                {/* Stars */}
                <div className="flex gap-1 mb-5">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />
                  ))}
                </div>

                {/* Quote */}
                <blockquote className="text-gray-600 text-sm leading-relaxed flex-1 mb-6">
                  "{t.text}"
                </blockquote>

                {/* Author */}
                <div className="flex items-center gap-3 pt-5 border-t border-gray-50">
                  <div className="w-10 h-10 rounded-full bg-[#1E3A5F]/10 flex items-center justify-center text-lg">
                    {t.flag}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.author}</p>
                    <p className="text-gray-400 text-xs">{t.role} · {t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          AFRICAN COVERAGE — Country cards
      ══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-24">
        <div className="text-center mb-16">
          <p className="text-[#D4AF37] text-[11px] tracking-[0.3em] uppercase font-medium mb-4">
            Présence panafricaine
          </p>
          <h2 className="font-display text-4xl md:text-5xl text-[#1E3A5F] font-light leading-tight mb-4">
            Actif dans 15 pays africains
          </h2>
          <p className="text-gray-500 text-sm max-w-lg mx-auto">
            De Dakar à Lagos, de Douala à Accra. Roofly accompagne les propriétaires sur tout le continent.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {COUNTRIES.map((c) => (
            <div
              key={c.name}
              className="group relative bg-white border border-gray-100 rounded-2xl p-5 text-center hover:border-[#D4AF37]/30 hover:shadow-md transition-all duration-300 cursor-default"
            >
              <span className="text-3xl mb-3 block">{c.flag}</span>
              <p className="font-semibold text-gray-900 text-sm">{c.name}</p>
              <p className="text-[#D4AF37] text-xs font-medium mt-1">{c.properties} biens</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          DUAL CTA — Owner + Tenant
      ══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 pb-24">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Owner CTA */}
          <div className="relative h-80 rounded-3xl overflow-hidden group">
            <img
              src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&auto=format&fit=crop&q=80"
              alt="Intérieur luxueux"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B2E]/80 via-[#0D1B2E]/40 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-8">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-4 h-4 text-[#D4AF37]" />
                <p className="text-[#D4AF37] text-xs tracking-[0.3em] uppercase font-medium">Propriétaires</p>
              </div>
              <h3 className="font-display text-2xl md:text-3xl text-white font-light mb-4">
                Gérez votre patrimoine<br />avec élégance.
              </h3>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-white text-[#1E3A5F] text-sm font-semibold px-6 py-3 rounded-xl hover:bg-[#FAFAF8] transition-colors shadow-lg"
              >
                Démarrer gratuitement <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Tenant CTA */}
          <div className="relative h-80 rounded-3xl overflow-hidden group">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80"
              alt="Résidence moderne"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#F97316]/80 via-[#F97316]/30 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-8">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-white" />
                <p className="text-white/80 text-xs tracking-[0.3em] uppercase font-medium">Locataires</p>
              </div>
              <h3 className="font-display text-2xl md:text-3xl text-white font-light mb-4">
                Trouvez votre futur<br />chez-vous.
              </h3>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-white text-[#F97316] text-sm font-semibold px-6 py-3 rounded-xl hover:bg-[#FAFAF8] transition-colors shadow-lg"
              >
                Explorer les biens <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FINAL CTA — Newsletter / Trust
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative bg-[#0D1B2E] py-24 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-[#D4AF37] blur-[150px]" />
        </div>

        <div className="relative max-w-3xl mx-auto text-center">
          <p className="text-[#D4AF37] text-[11px] tracking-[0.3em] uppercase font-medium mb-6">
            Rejoignez 10 000+ utilisateurs
          </p>
          <h2 className="font-display text-4xl md:text-5xl text-white font-light leading-tight mb-6">
            Prêt à simplifier votre<br />
            <em className="italic text-[#D4AF37]">gestion immobilière</em> ?
          </h2>
          <p className="text-white/50 text-sm mb-10 max-w-md mx-auto">
            Créez votre compte en 30 secondes. Gratuit, sans engagement, sans carte bancaire.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="bg-[#D4AF37] text-white font-semibold px-8 py-4 rounded-xl hover:bg-[#C09F27] transition-all shadow-lg shadow-[#D4AF37]/20 text-sm flex items-center gap-2"
            >
              Commencer gratuitement <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/pricing"
              className="text-white/60 hover:text-white font-medium px-6 py-4 text-sm transition-colors flex items-center gap-2"
            >
              Voir les tarifs <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Trust badges */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-8 text-white/30 text-xs">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Données chiffrées SSL</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe2 className="w-4 h-4" />
              <span>15 pays couverts</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Support 24/7</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
