import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Zap, ArrowRight, Shield, Globe2, Users } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { SEO } from '../../components/shared/SEO'
import { useReveal } from '../../hooks/useReveal'

const PLANS = [
  {
    name: 'Free',
    key: 'FREE',
    monthlyPrice: 0,
    yearlyPrice: 0,
    tagline: 'Pour démarrer',
    features: ['2 biens max', 'Gestion locataires de base', 'Suivi des paiements', 'Portail locataire public'],
    cta: 'Commencer gratuitement',
    ctaLink: '/register',
    accent: '#6B7280',
  },
  {
    name: 'Starter',
    key: 'STARTER',
    monthlyPrice: 9900,
    yearlyPrice: 99000,
    tagline: 'Pour les propriétaires actifs',
    features: ['10 biens max', 'Rappels de paiement automatiques', 'Export PDF des reçus', 'Support email prioritaire', 'Statistiques de base'],
    cta: 'Choisir Starter',
    ctaLink: '/register',
    accent: '#1E3A5F',
  },
  {
    name: 'Pro',
    key: 'PRO',
    monthlyPrice: 24900,
    yearlyPrice: 249000,
    tagline: 'Pour les propriétaires exigeants',
    badge: 'Le plus populaire',
    features: ['30 biens max', 'Marketplace inclus', 'Messagerie intégrée', 'Rapports avancés & exports', 'Support prioritaire 24h', 'API basique'],
    cta: 'Choisir Pro',
    ctaLink: '/register',
    accent: '#D4AF37',
    featured: true,
  },
  {
    name: 'Business',
    key: 'BUSINESS',
    monthlyPrice: 59900,
    yearlyPrice: 599000,
    tagline: 'Pour les agences immobilières',
    badge: 'Agences',
    features: ['Biens illimités', 'Multi-agences & équipes', 'Accès API complet', 'Onboarding personnalisé', 'SLA garanti 99.9%', 'Manager dédié'],
    cta: 'Contacter nos experts',
    ctaLink: '/register',
    accent: '#F97316',
  },
]

function formatPrice(xof: number, yearly: boolean) {
  if (xof === 0) return { main: 'Gratuit', sub: '' }
  const amount = yearly ? Math.round(xof / 12) : xof
  const euros = Math.round(amount / 100)
  return {
    main: `${new Intl.NumberFormat('fr-FR').format(euros)} €`,
    sub: yearly ? '/ mois, facturé annuellement' : '/ mois',
  }
}

export default function PricingPage() {
  const [yearly, setYearly] = useState(false)
  const user = useAuthStore((s) => s.user)
  const revealRef = useReveal()

  return (
    <div ref={revealRef} className="min-h-screen bg-white">
      <SEO
        title="Tarifs"
        description="Des formules adaptées à chaque étape de votre développement immobilier en Afrique. Gratuit, Starter, Pro et Business."
        canonical="/pricing"
      />

      {/* ── HERO ── */}
      <section className="relative bg-[#0D1B2E] overflow-hidden pt-32 pb-28 px-6 text-center grain-overlay" aria-labelledby="pricing-title">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-[#D4AF37] blur-[150px] opacity-[0.05]" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-blue-400 blur-[150px] opacity-[0.04]" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="fade-up flex items-center justify-center gap-3 mb-7">
            <div className="h-px w-8 bg-[#D4AF37]/60" />
            <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
              Tarification transparente
            </p>
            <div className="h-px w-8 bg-[#D4AF37]/60" />
          </div>
          <h1 id="pricing-title" className="fade-up fade-up-1 font-display text-5xl md:text-7xl text-white font-light leading-[1.05] mb-7">
            Investissez dans<br />
            <em className="italic badge-gold">votre croissance</em>
          </h1>
          <p className="fade-up fade-up-2 text-white/50 text-lg max-w-xl mx-auto mb-12 leading-relaxed">
            Des formules adaptées à chaque étape de votre développement immobilier en Afrique.
          </p>

          {/* Toggle */}
          <div className="fade-up fade-up-3 inline-flex items-center bg-white/10 backdrop-blur-sm rounded-2xl p-1.5 gap-1 border border-white/10">
            <button
              onClick={() => setYearly(false)}
              className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all ${!yearly ? 'bg-white text-[#1E3A5F] shadow-sm' : 'text-white/60 hover:text-white'}`}
              aria-pressed={!yearly}
            >
              Mensuel
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${yearly ? 'bg-white text-[#1E3A5F] shadow-sm' : 'text-white/60 hover:text-white'}`}
              aria-pressed={yearly}
            >
              Annuel
              <span className="bg-[#D4AF37] text-white text-[10px] px-2 py-0.5 rounded-full font-semibold">-17%</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── PLANS ── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 -mt-10 pb-28" aria-label="Plans tarifaires">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 reveal-stagger">
          {PLANS.map((plan) => {
            const price = formatPrice(yearly ? plan.yearlyPrice : plan.monthlyPrice, yearly)
            return (
              <div
                key={plan.key}
                className={`reveal relative flex flex-col bg-white rounded-2xl border transition-all duration-500 ${
                  plan.featured
                    ? 'border-[#D4AF37] shadow-2xl shadow-[#D4AF37]/10 ring-1 ring-[#D4AF37]/30 -mt-4 hover:shadow-3xl'
                    : 'border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-1'
                }`}
              >
                {plan.badge && (
                  <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-[11px] font-bold tracking-wide text-white shadow-lg ${plan.featured ? 'bg-[#D4AF37] shadow-[#D4AF37]/30' : 'bg-[#F97316] shadow-[#F97316]/30'}`}>
                    {plan.badge}
                  </div>
                )}

                <div className="p-7 flex flex-col flex-1">
                  {/* Header */}
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-2">
                      {plan.featured && <Zap className="w-4 h-4 text-[#D4AF37]" />}
                      <h3 className="font-semibold text-gray-900">{plan.name}</h3>
                    </div>
                    <p className="text-xs text-gray-400 mb-5">{plan.tagline}</p>

                    {/* Price */}
                    <div>
                      <span className="font-display text-4xl text-gray-900 font-light">{price.main}</span>
                      {price.sub && <p className="text-xs text-gray-400 mt-1">{price.sub}</p>}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="h-px bg-gray-100 mb-6" />

                  {/* Features */}
                  <ul className="space-y-3 flex-1 mb-7" role="list">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm text-gray-600">
                        <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ backgroundColor: `${plan.accent}15`, color: plan.accent }}>
                          <Check className="w-2.5 h-2.5" />
                        </div>
                        {f}
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <Link
                    to={user ? '/settings/billing' : plan.ctaLink}
                    className={`btn-magnetic block text-center py-3.5 rounded-xl font-semibold text-sm transition-all ${
                      plan.featured
                        ? 'bg-[#D4AF37] text-white hover:bg-[#C09F27] shadow-lg shadow-[#D4AF37]/20'
                        : plan.key === 'FREE'
                        ? 'border border-gray-200 text-gray-700 hover:bg-gray-50'
                        : 'bg-[#1E3A5F] text-white hover:bg-[#162d4a] shadow-lg shadow-[#1E3A5F]/10'
                    }`}
                  >
                    {user ? "Gérer l'abonnement" : plan.cta}
                  </Link>
                </div>
              </div>
            )
          })}
        </div>

        {/* Trust strip */}
        <div className="mt-20 text-center reveal">
          <p className="text-xs tracking-[0.25em] text-gray-400 uppercase mb-5">Paiements 100% sécurisés via</p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm font-medium text-gray-400">
            {['CinetPay', 'Flutterwave', 'FedaPay', 'KKiaPay', 'Hub2'].map((gw) => (
              <span key={gw} className="hover:text-[#1E3A5F] transition-colors cursor-default">{gw}</span>
            ))}
          </div>
          <div className="section-line max-w-xs mx-auto mt-8 mb-4" />
          <p className="text-gray-300 text-xs">Annulez à tout moment · Sans engagement · Sans frais cachés</p>
        </div>
      </section>

      {/* ── ENTERPRISE BAND ── */}
      <section className="relative bg-[#FAFAF8] border-t border-gray-100 py-20 px-6" aria-labelledby="enterprise-title">
        <div className="max-w-3xl mx-auto text-center reveal">
          <div className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8 bg-[#D4AF37]" />
            <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">Sur mesure</p>
            <div className="h-px w-8 bg-[#D4AF37]" />
          </div>
          <h2 id="enterprise-title" className="font-display text-3xl md:text-5xl text-[#1E3A5F] font-light mb-5">
            Un projet immobilier d'envergure ?
          </h2>
          <p className="text-gray-500 text-sm mb-10 max-w-md mx-auto leading-relaxed">
            Nos experts vous accompagnent avec une solution personnalisée, intégration API incluse.
          </p>
          <Link
            to="/register"
            className="btn-magnetic inline-flex items-center gap-2.5 bg-[#1E3A5F] text-white font-semibold px-8 py-4 rounded-xl hover:bg-[#162d4a] shadow-xl shadow-[#1E3A5F]/15 text-sm"
          >
            Parler à un expert <ArrowRight className="w-4 h-4" />
          </Link>

          {/* Trust badges */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-10 text-gray-400 text-xs">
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
