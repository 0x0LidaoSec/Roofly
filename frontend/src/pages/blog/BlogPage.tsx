import { Link } from 'react-router-dom'
import { Calendar, Clock, ArrowRight, ArrowUpRight } from 'lucide-react'
import { SEO } from '../../components/shared/SEO'
import { useReveal } from '../../hooks/useReveal'

interface BlogPost {
  slug: string
  title: string
  excerpt: string
  category: string
  categoryColor: string
  image: string
  date: string
  readTime: string
  author: { name: string; role: string }
}

const CATEGORIES = [
  { label: 'Tous', value: 'all' },
  { label: 'Gestion', value: 'gestion' },
  { label: 'Investissement', value: 'investissement' },
  { label: 'Juridique', value: 'juridique' },
  { label: 'Marché', value: 'marche' },
  { label: 'Produit', value: 'produit' },
]

const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'guide-investissement-immobilier-afrique-2025',
    title: "Guide complet : investir dans l'immobilier en Afrique en 2025",
    excerpt: "Découvrez les marchés les plus porteurs, les erreurs à éviter et les stratégies qui fonctionnent pour maximiser votre rendement locatif en Afrique de l'Ouest et de l'Est.",
    category: 'Investissement',
    categoryColor: '#D4AF37',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop&q=80',
    date: '28 Mars 2025',
    readTime: '12 min',
    author: { name: 'Aminata Diallo', role: 'Experte Immobilier' },
  },
  {
    slug: 'mobile-money-loyer-afrique',
    title: 'Pourquoi le Mobile Money révolutionne le paiement des loyers en Afrique',
    excerpt: "Orange Money, Wave, MTN Mobile Money : comment les solutions de paiement mobile transforment la relation propriétaire-locataire et réduisent les retards de paiement de 60%.",
    category: 'Gestion',
    categoryColor: '#F97316',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&auto=format&fit=crop&q=80',
    date: '15 Mars 2025',
    readTime: '8 min',
    author: { name: 'Kofi Mensah', role: 'Analyste Fintech' },
  },
  {
    slug: 'bail-locatif-droit-ohada',
    title: 'Bail locatif en zone OHADA : ce que tout propriétaire doit savoir',
    excerpt: "Durée minimale, révision du loyer, résiliation anticipée, dépôt de garantie : tout comprendre du cadre juridique harmonisé qui régit les baux dans 17 pays africains.",
    category: 'Juridique',
    categoryColor: '#8B5CF6',
    image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80',
    date: '2 Mars 2025',
    readTime: '10 min',
    author: { name: 'Me Fatoumata Sylla', role: 'Juriste Immobilier' },
  },
  {
    slug: 'abidjan-dakar-lagos-marche-immobilier',
    title: 'Abidjan, Dakar, Lagos : état du marché immobilier en 2025',
    excerpt: "Analyse comparée des trois métropoles les plus dynamiques d'Afrique de l'Ouest. Prix au m², rendement locatif, perspectives de croissance.",
    category: 'Marché',
    categoryColor: '#10B981',
    image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&auto=format&fit=crop&q=80',
    date: '18 Février 2025',
    readTime: '15 min',
    author: { name: 'Emmanuel Kodjo', role: 'Analyste Marchés' },
  },
  {
    slug: 'gestion-locative-automatisation-roofly',
    title: "5 tâches de gestion locative que vous pouvez automatiser aujourd'hui",
    excerpt: "Rappels de paiement, génération de quittances, suivi des charges, communication locataire : gagnez 10 heures par mois en automatisant votre gestion avec Roofly.",
    category: 'Produit',
    categoryColor: '#1E3A5F',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    date: '5 Février 2025',
    readTime: '6 min',
    author: { name: 'Équipe Roofly', role: 'Produit' },
  },
  {
    slug: 'fiscalite-revenus-locatifs-senegal-cote-ivoire',
    title: "Fiscalité des revenus locatifs : Sénégal vs Côte d'Ivoire",
    excerpt: "Taux d'imposition, abattements, déclarations obligatoires. Guide pratique pour optimiser la fiscalité de vos revenus fonciers dans les deux pays.",
    category: 'Juridique',
    categoryColor: '#8B5CF6',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=80',
    date: '22 Janvier 2025',
    readTime: '9 min',
    author: { name: 'Ousmane Ndiaye', role: 'Conseiller Fiscal' },
  },
]

export default function BlogPage() {
  const revealRef = useReveal()
  const featured = BLOG_POSTS[0]
  const rest = BLOG_POSTS.slice(1)

  return (
    <div ref={revealRef} className="min-h-screen bg-white">
      <SEO
        title="Blog — Immobilier en Afrique"
        description="Conseils, analyses et guides pour réussir dans l'immobilier en Afrique. Gestion locative, investissement, droit OHADA."
        canonical="/blog"
      />

      {/* ── HERO ── */}
      <section className="bg-[#0D1B2E] pt-32 pb-20 px-6 relative overflow-hidden grain-overlay" aria-labelledby="blog-title">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 right-1/4 w-[600px] h-[600px] rounded-full bg-[#D4AF37] blur-[200px] opacity-[0.04]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="fade-up flex items-center gap-3 mb-6">
            <div className="h-px w-8 bg-[#D4AF37]/60" />
            <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
              Le journal Roofly
            </p>
          </div>
          <h1 id="blog-title" className="fade-up fade-up-1 font-display text-5xl md:text-7xl text-white font-light leading-[1.05] mb-6">
            Insights &<br />
            <em className="italic badge-gold">expertise.</em>
          </h1>
          <p className="fade-up fade-up-2 text-white/45 text-lg max-w-xl leading-relaxed">
            Conseils, analyses et guides pour réussir dans l'immobilier en Afrique.
          </p>

          {/* Category pills */}
          <div className="fade-up fade-up-3 flex flex-wrap gap-2 mt-10" role="list" aria-label="Catégories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all border ${
                  cat.value === 'all'
                    ? 'bg-white text-[#1E3A5F] border-white'
                    : 'text-white/60 border-white/10 hover:border-white/30 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED POST ── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 -mt-8" aria-label="Article mis en avant">
        <Link
          to={`/blog/${featured.slug}`}
          className="reveal group block bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500"
        >
          <div className="grid md:grid-cols-2">
            <div className="h-64 md:h-auto overflow-hidden">
              <img
                src={featured.image}
                alt={featured.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
            </div>
            <div className="p-8 md:p-10 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.15em] px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${featured.categoryColor}12`, color: featured.categoryColor }}
                >
                  {featured.category}
                </span>
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {featured.readTime}
                </span>
              </div>

              <h2 className="font-display text-2xl md:text-3xl text-gray-900 font-light leading-tight mb-4 group-hover:text-[#1E3A5F] transition-colors">
                {featured.title}
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                {featured.excerpt}
              </p>

              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1E3A5F]/10 to-[#D4AF37]/10 flex items-center justify-center text-xs font-bold text-[#1E3A5F]">
                    {featured.author.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{featured.author.name}</p>
                    <p className="text-xs text-gray-400">{featured.date}</p>
                  </div>
                </div>

                <div className="w-10 h-10 rounded-full bg-[#1E3A5F]/5 flex items-center justify-center group-hover:bg-[#1E3A5F] transition-colors">
                  <ArrowUpRight className="w-4 h-4 text-[#1E3A5F] group-hover:text-white transition-colors" />
                </div>
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* ── POST GRID ── */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20" aria-label="Articles">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 reveal-stagger">
          {rest.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="reveal group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
                <span
                  className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full glass"
                  style={{ color: post.categoryColor }}
                >
                  {post.category}
                </span>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {post.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {post.readTime}
                  </span>
                </div>

                <h3 className="font-semibold text-gray-900 text-base leading-snug mb-3 group-hover:text-[#1E3A5F] transition-colors line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">
                  {post.excerpt}
                </p>

                <div className="flex items-center gap-2 mt-5 pt-4 border-t border-gray-50">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#1E3A5F]/10 to-[#D4AF37]/10 flex items-center justify-center text-[10px] font-bold text-[#1E3A5F]">
                    {post.author.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <span className="text-xs text-gray-500">{post.author.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#D4AF37] transition-colors ml-auto group-hover:translate-x-1 transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Newsletter CTA ── */}
      <section className="bg-[#0D1B2E] py-24 px-6 relative overflow-hidden grain-overlay" aria-label="Newsletter">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] rounded-full bg-[#D4AF37] blur-[180px] opacity-[0.04]" />
        </div>

        <div className="relative z-10 max-w-2xl mx-auto text-center reveal">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-8 bg-[#D4AF37]/60" />
            <p className="text-[#D4AF37] text-[11px] tracking-[0.35em] uppercase font-medium">
              Restez informé
            </p>
            <div className="h-px w-8 bg-[#D4AF37]/60" />
          </div>
          <h2 className="font-display text-3xl md:text-5xl text-white font-light mb-5">
            Recevez nos meilleurs<br />
            <em className="italic text-[#D4AF37]">articles</em>
          </h2>
          <p className="text-white/40 text-sm mb-10 max-w-md mx-auto">
            Un email par semaine. Pas de spam. Uniquement les insights qui comptent pour votre patrimoine.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="votre@email.com"
              className="flex-1 glass-dark rounded-xl px-5 py-3.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30"
              aria-label="Adresse email pour la newsletter"
            />
            <button className="btn-magnetic bg-[#D4AF37] text-white font-semibold px-6 py-3.5 rounded-xl hover:bg-[#C09F27] shadow-lg shadow-[#D4AF37]/20 text-sm whitespace-nowrap">
              S'abonner
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
