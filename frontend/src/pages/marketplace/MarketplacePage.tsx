import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  Search, MapPin, SlidersHorizontal, ArrowRight, Bed, Maximize2,
  Shield, Bell, BarChart3, Globe2, MessageSquare, CreditCard,
  Building2, Users, TrendingUp, Star, ChevronRight, Sparkles,
  ArrowUpRight, CheckCircle2,
} from 'lucide-react'
import { marketplaceService, type ListingFilters } from '../../services/marketplace.service'
import { currencyService } from '../../services/currency.service'
import { SEO } from '../../components/shared/SEO'
import { useReveal } from '../../hooks/useReveal'
import { useAuthStore } from '../../store/authStore'
import type { Property } from '../../types'

const TYPE_LABELS: Record<string, string> = {
  HOUSE: 'Villa', APARTMENT: 'Appartement', COMMERCIAL: 'Commerce',
  LAND: 'Terrain', STUDIO: 'Studio', VILLA: 'Villa de Prestige',
}

const HERO_STATS_KEYS = [
  { value: '2 400+', key: 'landing.statProperties' },
  { value: '15', key: 'landing.statCountries' },
  { value: '98%', key: 'landing.statSatisfaction' },
  { value: '10K+', key: 'landing.statClients' },
]

const FEATURED_IMAGES = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1505843513577-22bb7d21e455?w=800&auto=format&fit=crop&q=80',
]

const HOW_IT_WORKS_KEYS = [
  { step: '01', titleKey: 'landing.step1Title', descKey: 'landing.step1Desc', icon: Building2 },
  { step: '02', titleKey: 'landing.step2Title', descKey: 'landing.step2Desc', icon: Sparkles },
  { step: '03', titleKey: 'landing.step3Title', descKey: 'landing.step3Desc', icon: TrendingUp },
]

const FEATURES_KEYS = [
  { icon: CreditCard, titleKey: 'landing.featurePayments', descKey: 'landing.featurePaymentsDesc', accent: '#D4AF37' },
  { icon: Bell, titleKey: 'landing.featureReminders', descKey: 'landing.featureRemindersDesc', accent: '#F97316' },
  { icon: BarChart3, titleKey: 'landing.featureDashboards', descKey: 'landing.featureDashboardsDesc', accent: '#1E3A5F' },
  { icon: MessageSquare, titleKey: 'landing.featureMessaging', descKey: 'landing.featureMessagingDesc', accent: '#10B981' },
  { icon: Shield, titleKey: 'landing.featurePortal', descKey: 'landing.featurePortalDesc', accent: '#8B5CF6' },
  { icon: Globe2, titleKey: 'landing.featureCurrencies', descKey: 'landing.featureCurrenciesDesc', accent: '#EC4899' },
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

const PAYMENT_GATEWAYS = ['CinetPay', 'Flutterwave', 'FedaPay', 'KKiaPay', 'Hub2', 'Mobile Money', 'Orange Money', 'Wave']

// ────────────────────────── PropertyCard ──────────────────────────

function PropertyCard({ property, index }: { property: Property; index: number }) {
  const { t } = useTranslation()
  const img = property.photos[0] ?? FEATURED_IMAGES[index % FEATURED_IMAGES.length]
  return (
    <Link
      to={`/marketplace/${property.id}`}
      className="reveal group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100"
    >
      <div className="card-img-wrap relative h-56 bg-gray-100">
        <img src={img} alt={property.name} className="w-full h-full object-cover" loading="lazy" />
        <span className="absolute top-3 left-3 glass text-[#1E3A5F] text-[11px] font-semibold px-2.5 py-1 rounded-full tracking-wide">
          {t(`property.types.${property.type}`, TYPE_LABELS[property.type] ?? property.type)}
        </span>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
          <div className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center">
            <ArrowUpRight className="w-4 h-4 text-[#1E3A5F]" />
          </div>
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
                <span>{t('marketplace.rooms', { count: property.rooms })}</span>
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
            <span className="text-sm font-sans font-normal text-gray-400 ml-1">{t('marketplace.perMonth')}</span>
          </p>
        </div>
      </div>
    </Link>
  )
}

// ────────────────────────── Page ──────────────────────────

export default function MarketplacePage() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<ListingFilters>({})
  const [search, setSearch] = useState({ city: '', type: '', minPrice: '', maxPrice: '' })
  const [showFilters, setShowFilters] = useState(false)
  const revealRef = useReveal()
  const { user, isAuthenticated } = useAuthStore()
  const dashboardHref =
    user?.role === 'ADMIN' ? '/admin' : user?.role === 'OWNER' ? '/dashboard' : '/tenant/dashboard'
  const primaryCtaHref = isAuthenticated ? dashboardHref : '/register'
  const primaryCtaLabel = isAuthenticated ? t('common.myDashboard') : t('landing.createFreeAccount')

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
    <div ref={revealRef} className="min-h-screen bg-white">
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

      {/* Skip to content — a11y */}
      <a href="#listings" className="skip-link">Aller au contenu</a>

      {/* ══════════════════════════════════════════════════════════════
          HERO — Cinematic full-screen immersive
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[680px] md:min-h-[700px] md:h-screen flex items-center overflow-hidden grain-overlay pt-32 md:pt-0 pb-16 md:pb-0" aria-label="Hero">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600&auto=format&fit=crop&q=85"
            alt="Villa de prestige en Afrique"
            className="w-full h-full object-cover hero-img"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0D1B2E]/70 via-[#0D1B2E]/40 to-[#0D1B2E]/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-10 w-full pt-4 md:pt-20">
          <div className="max-w-3xl">
            <div className="fade-up flex items-center gap-2 md:gap-3 mb-5 md:mb-8">
              <div className="h-px w-6 md:w-10 bg-[#D4AF37] flex-shrink-0" />
              <p className="text-[#D4AF37] text-[9px] md:text-[11px] tracking-[0.18em] md:tracking-[0.4em] uppercase font-medium leading-tight">
                {t('landing.kicker')}
              </p>
            </div>

            <h1 className="fade-up fade-up-1 font-display text-[2.4rem] sm:text-[3.2rem] md:text-[5.5rem] text-white leading-[1] md:leading-[0.95] font-light mb-6 md:mb-8">
              {t('landing.heroTitle1')}<br />
              {t('landing.heroTitle2')}<br />
              <em className="font-normal not-italic badge-gold">{t('landing.heroTitle3')}</em>
            </h1>

            <p className="fade-up fade-up-2 text-white/55 text-base md:text-lg max-w-xl mb-8 md:mb-10 leading-relaxed">
              {t('landing.heroSubtitle')}
            </p>

            {/* ── Search bar ── */}
            <div className="fade-up fade-up-2 glass rounded-2xl p-2 flex flex-col md:flex-row gap-2 shadow-2xl max-w-2xl">
              <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-white/60 rounded-xl">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <input
                  value={search.city}
                  onChange={(e) => setSearch((s) => ({ ...s, city: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={t('marketplace.searchPlaceholder')}
                  className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  aria-label="Rechercher une ville ou un pays"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 px-4 py-3 border border-gray-200/60 rounded-xl text-sm text-gray-600 hover:bg-white/80 transition-colors"
                  aria-expanded={showFilters}
                  aria-label="Afficher les filtres"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span className="hidden md:inline">{t('marketplace.filters')}</span>
                </button>
                <button
                  onClick={handleSearch}
                  className="btn-magnetic flex items-center gap-2 bg-[#1E3A5F] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#162d4a] shadow-lg shadow-[#1E3A5F]/30"
                >
                  <Search className="w-4 h-4" />
                  {t('common.search')}
                </button>
              </div>
            </div>

            {showFilters && (
              <div className="fade-up mt-3 glass rounded-2xl p-4 flex flex-wrap gap-3 shadow-xl max-w-2xl" role="region" aria-label="Filtres de recherche">
                <select
                  value={search.type}
                  onChange={(e) => setSearch((s) => ({ ...s, type: e.target.value }))}
                  className="border border-gray-200/60 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 bg-white/70"
                  aria-label={t('marketplace.allTypes')}
                >
                  <option value="">{t('marketplace.allTypes')}</option>
                  {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <input
                  value={search.minPrice}
                  onChange={(e) => setSearch((s) => ({ ...s, minPrice: e.target.value }))}
                  type="number"
                  placeholder={t('marketplace.minPrice')}
                  className="border border-gray-200/60 rounded-xl px-3 py-2.5 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 bg-white/70"
                  aria-label="Prix minimum"
                />
                <input
                  value={search.maxPrice}
                  onChange={(e) => setSearch((s) => ({ ...s, maxPrice: e.target.value }))}
                  type="number"
                  placeholder={t('marketplace.maxPrice')}
                  className="border border-gray-200/60 rounded-xl px-3 py-2.5 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30 bg-white/70"
                  aria-label="Prix maximum"
                />
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="fade-up fade-up-3 mt-10 md:mt-20 grid grid-cols-2 md:flex md:flex-wrap gap-6 md:gap-12">
            {HERO_STATS_KEYS.map((stat) => (
              <div key={stat.key} className="group">
                <p className="font-display text-2xl md:text-5xl text-white font-light group-hover:text-[#D4AF37] transition-colors duration-500">
                  {stat.value}
                </p>
                <p className="text-white/40 text-[9px] md:text-[10px] tracking-[0.2em] uppercase mt-1 md:mt-2">{t(stat.key)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-white/30">
          <div className="w-px h-14 bg-gradient-to-b from-transparent via-white/20 to-white/40 animate-pulse" />
          <p className="text-[9px] tracking-[0.35em] uppercase font-medium">{t('landing.scroll')}</p>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          PAYMENT PARTNERS — Infinite marquee
      ══════════════════════════════════════════════════════════════ */}
      <section className="bg-[#FAFAF8] py-5 border-y border-gray-100/80 overflow-hidden" aria-label="Partenaires de paiement">
        <div className="flex items-center">
          <div className="marquee-track flex items-center gap-10 px-5">
            {[...PAYMENT_GATEWAYS, ...PAYMENT_GATEWAYS].map((gw, i) => (
              <span key={`${gw}-${i}`} className="text-sm font-medium text-gray-400 whitespace-nowrap hover:text-[#1E3A5F] transition-colors cursor-default">
                {gw}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          HOW IT WORKS — Editorial 3-step
      ══════════════════════════════════════════════════════════════ */}
      <section className="cv-auto max-w-7xl mx-auto px-6 md:px-10 py-28" aria-labelledby="how-title">
        <div className="text-center mb-20 reveal">
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8 bg-[#D4AF37]" />
            <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
              {t('landing.howItWorks')}
            </p>
            <div className="h-px w-8 bg-[#D4AF37]" />
          </div>
          <h2 id="how-title" className="font-display text-4xl md:text-6xl text-[#1E3A5F] font-light leading-tight">
            {t('landing.howTitle')}
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-10 reveal-stagger">
          {HOW_IT_WORKS_KEYS.map((item, i) => {
            const Icon = item.icon
            return (
              <div key={item.step} className="reveal group relative text-center">
                {i < 2 && (
                  <div className="hidden md:block absolute top-14 left-[calc(50%+70px)] w-[calc(100%-140px)] h-px bg-gradient-to-r from-[#D4AF37]/40 to-[#D4AF37]/10" />
                )}
                <div className="relative inline-flex items-center justify-center w-28 h-28 mb-8">
                  <div className="absolute inset-0 rounded-3xl bg-[#1E3A5F]/[0.04] rotate-6 group-hover:rotate-12 transition-transform duration-700" />
                  <div className="absolute inset-0 rounded-3xl bg-[#D4AF37]/[0.03] -rotate-3 group-hover:-rotate-6 transition-transform duration-700" />
                  <div className="relative w-full h-full rounded-3xl bg-white border border-gray-100 flex items-center justify-center shadow-sm group-hover:shadow-lg transition-all duration-500">
                    <Icon className="w-9 h-9 text-[#1E3A5F] group-hover:text-[#D4AF37] transition-colors duration-500" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#D4AF37] text-white text-xs font-bold flex items-center justify-center shadow-lg shadow-[#D4AF37]/30">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 text-lg mb-3">{t(item.titleKey)}</h3>
                <p className="text-gray-500 text-sm leading-relaxed max-w-[280px] mx-auto">{t(item.descKey)}</p>
              </div>
            )
          })}
        </div>

        <div className="text-center mt-16 reveal">
          <Link
            to={primaryCtaHref}
            className="btn-magnetic inline-flex items-center gap-2.5 bg-[#1E3A5F] text-white font-semibold px-8 py-4 rounded-xl hover:bg-[#162d4a] shadow-xl shadow-[#1E3A5F]/15 text-sm"
          >
            {primaryCtaLabel} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── Section divider ── */}
      <div className="section-line max-w-3xl mx-auto" />

      {/* ══════════════════════════════════════════════════════════════
          FEATURES GRID — Dark cinematic panel
      ══════════════════════════════════════════════════════════════ */}
      <section className="cv-auto bg-[#0D1B2E] py-28 px-6 relative overflow-hidden grain-overlay" aria-labelledby="features-title">
        {/* Ambient orbs */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-20 left-1/4 w-[600px] h-[600px] rounded-full bg-[#D4AF37] blur-[180px] opacity-[0.04]" />
          <div className="absolute bottom-20 right-1/5 w-[500px] h-[500px] rounded-full bg-blue-400 blur-[150px] opacity-[0.03]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="text-center mb-20 reveal">
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="h-px w-8 bg-[#D4AF37]/60" />
              <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
                {t('landing.designedForAfrica')}
              </p>
              <div className="h-px w-8 bg-[#D4AF37]/60" />
            </div>
            <h2 id="features-title" className="font-display text-4xl md:text-6xl text-white font-light leading-tight mb-5">
              {t('landing.whyRoofly')}
            </h2>
            <p className="text-white/40 text-sm max-w-lg mx-auto leading-relaxed">
              {t('landing.whyRooflyDesc')}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 reveal-stagger">
            {FEATURES_KEYS.map((feat) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.titleKey}
                  className="reveal group relative glass-dark rounded-2xl p-8 hover:bg-white/[0.08] transition-all duration-500"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110"
                    style={{ backgroundColor: `${feat.accent}15` }}
                  >
                    <Icon className="w-5.5 h-5.5" style={{ color: feat.accent }} />
                  </div>
                  <h3 className="text-white font-semibold text-base mb-3">{t(feat.titleKey)}</h3>
                  <p className="text-white/45 text-sm leading-relaxed">{t(feat.descKey)}</p>
                  <div
                    className="absolute bottom-0 left-8 right-8 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: `linear-gradient(90deg, transparent, ${feat.accent}40, transparent)` }}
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
      <section id="listings" className="max-w-7xl mx-auto px-6 md:px-10 py-28" aria-labelledby="listings-title">
        <div className="flex items-end justify-between mb-14 reveal">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-[#D4AF37]" />
              <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
                {t('marketplace.exclusive')}
              </p>
            </div>
            <h2 id="listings-title" className="font-display text-4xl md:text-6xl text-[#1E3A5F] font-light leading-tight">
              {Object.keys(filters).some(k => filters[k as keyof ListingFilters] !== undefined)
                ? t('marketplace.results', { count: listings.length })
                : t('marketplace.ourProperties')}
            </h2>
          </div>
          {Object.keys(filters).some(k => filters[k as keyof ListingFilters] !== undefined) && (
            <button
              onClick={() => { setFilters({}); setSearch({ city: '', type: '', minPrice: '', maxPrice: '' }) }}
              className="text-sm text-gray-400 hover:text-gray-700 transition-colors border border-gray-200 px-4 py-2.5 rounded-xl"
            >
              {t('marketplace.reset')}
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
          <div className="text-center py-32 reveal">
            <p className="font-display text-7xl text-gray-100 mb-5">∅</p>
            <p className="text-gray-400 text-lg">{t('marketplace.noProperties')}</p>
            <p className="text-gray-300 text-sm mt-2">{t('marketplace.newDaily')}</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 reveal-stagger">
            {listings.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════════════════════
          TESTIMONIALS — Editorial cards
      ══════════════════════════════════════════════════════════════ */}
      <section className="cv-auto bg-[#FAFAF8] py-28 px-6 border-t border-gray-100" aria-labelledby="testimonials-title">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 reveal">
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="h-px w-8 bg-[#D4AF37]" />
              <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
                {t('landing.testimonials')}
              </p>
              <div className="h-px w-8 bg-[#D4AF37]" />
            </div>
            <h2 id="testimonials-title" className="font-display text-4xl md:text-6xl text-[#1E3A5F] font-light leading-tight">
              {t('landing.testimonialTitle')}
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 reveal-stagger">
            {TESTIMONIALS.map((t) => (
              <article
                key={t.author}
                className="reveal bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-500 flex flex-col group"
              >
                {/* Stars */}
                <div className="flex gap-1 mb-6">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />
                  ))}
                </div>

                {/* Quote */}
                <blockquote className="text-gray-600 text-sm leading-relaxed flex-1 mb-8 relative">
                  <span className="absolute -top-3 -left-1 font-display text-5xl text-[#D4AF37]/15">"</span>
                  <p className="relative z-10">{t.text}</p>
                </blockquote>

                {/* Author */}
                <div className="flex items-center gap-3 pt-6 border-t border-gray-50">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#1E3A5F]/10 to-[#D4AF37]/10 flex items-center justify-center text-lg group-hover:scale-110 transition-transform duration-500">
                    {t.flag}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.author}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{t.role} · {t.location}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          AFRICAN COVERAGE — Country cards with hover
      ══════════════════════════════════════════════════════════════ */}
      <section className="cv-auto max-w-7xl mx-auto px-6 md:px-10 py-28" aria-labelledby="coverage-title">
        <div className="text-center mb-20 reveal">
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8 bg-[#D4AF37]" />
            <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
              {t('landing.panAfrican')}
            </p>
            <div className="h-px w-8 bg-[#D4AF37]" />
          </div>
          <h2 id="coverage-title" className="font-display text-4xl md:text-6xl text-[#1E3A5F] font-light leading-tight mb-5">
            {t('landing.coverageTitle')}
          </h2>
          <p className="text-gray-500 text-sm max-w-lg mx-auto leading-relaxed">
            {t('landing.coverageDesc')}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 reveal-stagger">
          {COUNTRIES.map((c) => (
            <div
              key={c.name}
              className="reveal group relative bg-white border border-gray-100 rounded-2xl p-6 text-center hover:border-[#D4AF37]/40 hover:shadow-lg transition-all duration-500 cursor-default overflow-hidden"
            >
              {/* Hover glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <span className="relative text-3xl mb-3 block group-hover:scale-125 transition-transform duration-500">{c.flag}</span>
              <p className="relative font-semibold text-gray-900 text-sm">{c.name}</p>
              <p className="relative text-[#D4AF37] text-xs font-medium mt-1">{c.properties} {t('landing.properties')}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Section divider ── */}
      <div className="section-line max-w-3xl mx-auto" />

      {/* ══════════════════════════════════════════════════════════════
          DUAL CTA — Owner + Tenant
      ══════════════════════════════════════════════════════════════ */}
      <section className="cv-auto max-w-7xl mx-auto px-6 md:px-10 py-28" aria-label="Appels à l'action">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Owner CTA */}
          <div className="reveal relative h-[22rem] rounded-3xl overflow-hidden group">
            <img
              src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&auto=format&fit=crop&q=80"
              alt="Intérieur luxueux"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1B2E]/85 via-[#0D1B2E]/40 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-9">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="w-4 h-4 text-[#D4AF37]" />
                <p className="text-[#D4AF37] text-[10px] tracking-[0.35em] uppercase font-medium">{t('landing.ownersCta')}</p>
              </div>
              <h3 className="font-display text-3xl md:text-4xl text-white font-light mb-5 leading-tight">
                {t('landing.ownersTitle').split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}
              </h3>
              <div className="flex items-center gap-4">
                <Link
                  to={isAuthenticated ? dashboardHref : '/register'}
                  className="btn-magnetic inline-flex items-center gap-2 bg-white text-[#1E3A5F] text-sm font-semibold px-6 py-3.5 rounded-xl shadow-lg"
                >
                  {isAuthenticated ? t('common.myDashboard') : t('landing.startFree')} <ChevronRight className="w-4 h-4" />
                </Link>
                {!isAuthenticated && (
                  <div className="hidden sm:flex items-center gap-2 text-white/50 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t('landing.noCommitment')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tenant CTA */}
          <div className="reveal relative h-[22rem] rounded-3xl overflow-hidden group">
            <img
              src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80"
              alt="Résidence moderne"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#F97316]/80 via-[#F97316]/30 to-transparent" />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-9">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-4 h-4 text-white" />
                <p className="text-white/80 text-[10px] tracking-[0.35em] uppercase font-medium">{t('landing.tenantsCta')}</p>
              </div>
              <h3 className="font-display text-3xl md:text-4xl text-white font-light mb-5 leading-tight">
                {t('landing.tenantsTitle').split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}
              </h3>
              <Link
                to={isAuthenticated ? '/marketplace#listings' : '/register'}
                className="btn-magnetic inline-flex items-center gap-2 bg-white text-[#F97316] text-sm font-semibold px-6 py-3.5 rounded-xl shadow-lg"
              >
                {t('landing.exploreProperties')} <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FINAL CTA — Dark cinematic with grain (hidden when connected)
      ══════════════════════════════════════════════════════════════ */}
      {!isAuthenticated && (
      <section className="cv-auto relative bg-[#0D1B2E] py-32 px-6 overflow-hidden grain-overlay" aria-label="Inscription">
        {/* Ambient orbs */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 right-0 w-[700px] h-[700px] rounded-full bg-[#D4AF37] blur-[200px] opacity-[0.05]" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-blue-500 blur-[150px] opacity-[0.03]" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center reveal">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="h-px w-10 bg-[#D4AF37]/60" />
            <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
              {t('landing.joinUsers')}
            </p>
            <div className="h-px w-10 bg-[#D4AF37]/60" />
          </div>

          <h2 className="font-display text-4xl md:text-6xl text-white font-light leading-tight mb-7">
            {t('landing.readyToSimplify')}<br />
            <em className="italic text-[#D4AF37]">{t('landing.realEstateManagement')}</em> ?
          </h2>
          <p className="text-white/40 text-sm mb-12 max-w-md mx-auto leading-relaxed">
            {t('landing.finalCtaDesc')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="btn-magnetic bg-[#D4AF37] text-white font-semibold px-9 py-4.5 rounded-xl hover:bg-[#C09F27] shadow-xl shadow-[#D4AF37]/20 text-sm flex items-center gap-2.5"
            >
              {t('landing.startFreeNow')} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/pricing"
              className="text-white/50 hover:text-white font-medium px-6 py-4 text-sm transition-colors flex items-center gap-2"
            >
              {t('landing.viewPricing')} <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Trust badges */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-10 text-white/25 text-xs">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>{t('landing.sslEncrypted')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe2 className="w-4 h-4" />
              <span>{t('landing.countriesCovered')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{t('landing.support247')}</span>
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  )
}
