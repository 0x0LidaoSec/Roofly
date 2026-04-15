import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { MapPin, Bed, Bath, Maximize2, ArrowLeft, Send, ChevronLeft, ChevronRight, Share2 } from 'lucide-react'
import { marketplaceService } from '../../services/marketplace.service'
import { messagingService } from '../../services/messaging.service'
import { currencyService } from '../../services/currency.service'
import { useAuthStore } from '../../store/authStore'

const TYPE_LABELS: Record<string, string> = {
  HOUSE: 'Villa', APARTMENT: 'Appartement', COMMERCIAL: 'Commerce',
  LAND: 'Terrain', STUDIO: 'Studio', VILLA: 'Villa de Prestige',
}

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&auto=format&fit=crop&q=85',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&auto=format&fit=crop&q=85',
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&auto=format&fit=crop&q=85',
  'https://images.unsplash.com/photo-1505843513577-22bb7d21e455?w=1200&auto=format&fit=crop&q=85',
]

export default function PropertyListingPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [photoIndex, setPhotoIndex] = useState(0)
  const [message, setMessage] = useState('')
  const [showContact, setShowContact] = useState(false)
  const [contacted, setContacted] = useState(false)

  const { data: property, isLoading } = useQuery({
    queryKey: ['marketplace-listing', id],
    queryFn: () => marketplaceService.getListingById(id!),
    enabled: !!id,
  })

  const contactMutation = useMutation({
    mutationFn: async () => {
      if (!user) { navigate('/login'); return }
      const conv = await messagingService.getOrCreateConversation(property!.ownerId)
      await messagingService.sendMessage(conv.id, message || `Bonjour, je suis intéressé(e) par "${property!.name}". Pouvez-vous me contacter ?`)
      return conv
    },
    onSuccess: (conv) => {
      setContacted(true)
      if (conv?.id) setTimeout(() => navigate(`/messages?conv=${conv.id}`), 900)
    },
  })

  if (isLoading) return (
    <div className="min-h-screen bg-white animate-pulse pt-20">
      <div className="h-[60vh] bg-gray-100" />
      <div className="max-w-6xl mx-auto px-6 py-12 space-y-4">
        <div className="h-8 bg-gray-100 rounded w-2/3" />
        <div className="h-4 bg-gray-100 rounded w-1/3" />
      </div>
    </div>
  )

  if (!property) return (
    <div className="min-h-screen bg-white flex items-center justify-center pt-20">
      <div className="text-center">
        <p className="font-display text-8xl text-gray-100 mb-6">∅</p>
        <p className="text-gray-500 text-xl mb-6">Propriété introuvable</p>
        <Link to="/marketplace" className="text-[#1E3A5F] text-sm font-medium hover:underline flex items-center gap-2 justify-center">
          <ArrowLeft className="w-4 h-4" /> Retour aux propriétés
        </Link>
      </div>
    </div>
  )

  const photos = property.photos.length > 0 ? property.photos : FALLBACK_IMAGES
  const prev = () => setPhotoIndex((i) => (i - 1 + photos.length) % photos.length)
  const next = () => setPhotoIndex((i) => (i + 1) % photos.length)

  return (
    <div className="min-h-screen bg-white">
      {/* ── HERO PHOTO ── */}
      <div className="relative h-[70vh] min-h-[500px] bg-gray-900 overflow-hidden">
        <img
          src={photos[photoIndex]}
          alt={property.name}
          className="w-full h-full object-cover transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

        {/* Nav back */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-24 left-6 bg-white/90 backdrop-blur-sm text-[#1E3A5F] p-2.5 rounded-xl hover:bg-white transition-colors shadow-sm flex items-center gap-2 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Retour
        </button>

        {/* Share */}
        <button className="absolute top-24 right-6 bg-white/90 backdrop-blur-sm text-[#1E3A5F] p-2.5 rounded-xl hover:bg-white transition-colors shadow-sm">
          <Share2 className="w-4 h-4" />
        </button>

        {/* Photo nav */}
        {photos.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/40 transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/40 transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5">
              {photos.map((_, i) => (
                <button key={i} onClick={() => setPhotoIndex(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${i === photoIndex ? 'bg-white w-4' : 'bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}

        {/* Price overlay */}
        <div className="absolute bottom-8 left-8">
          <span className="bg-white/10 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full font-medium border border-white/20 mb-3 inline-block">
            {TYPE_LABELS[property.type] ?? property.type}
          </span>
          <p className="font-display text-4xl md:text-5xl text-white font-light">
            {currencyService.format(property.rentAmount, property.currency)}
            <span className="text-white/60 text-xl font-sans">/mois</span>
          </p>
        </div>
      </div>

      {/* ── Thumbnails ── */}
      {photos.length > 1 && (
        <div className="flex gap-2 px-6 md:px-10 py-3 overflow-x-auto bg-[#FAFAF8] border-b border-gray-100">
          {photos.map((p, i) => (
            <button key={i} onClick={() => setPhotoIndex(i)}
              className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${i === photoIndex ? 'border-[#1E3A5F]' : 'border-transparent opacity-60 hover:opacity-100'}`}>
              <img src={p} alt="" className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {/* ── CONTENT ── */}
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left */}
          <div className="lg:col-span-2 space-y-10">
            {/* Title */}
            <div>
              <h1 className="font-display text-4xl md:text-5xl text-[#1E3A5F] font-light leading-tight mb-3">
                {property.name}
              </h1>
              <div className="flex items-center gap-2 text-gray-500">
                <MapPin className="w-4 h-4 text-[#D4AF37]" />
                <span className="text-sm">{property.address ? `${property.address}, ` : ''}{property.city}, {property.country}</span>
              </div>
            </div>

            {/* Separator */}
            <div className="h-px bg-gradient-to-r from-[#D4AF37]/40 via-gray-200 to-transparent" />

            {/* Key features */}
            <div className="grid grid-cols-3 gap-6">
              {property.rooms && (
                <div className="text-center p-5 bg-[#FAFAF8] rounded-2xl border border-gray-100">
                  <Bed className="w-6 h-6 text-[#1E3A5F] mx-auto mb-2" />
                  <p className="font-display text-3xl text-[#1E3A5F] font-light">{property.rooms}</p>
                  <p className="text-xs text-gray-400 tracking-wide uppercase mt-1">Pièces</p>
                </div>
              )}
              {property.bathrooms && (
                <div className="text-center p-5 bg-[#FAFAF8] rounded-2xl border border-gray-100">
                  <Bath className="w-6 h-6 text-[#1E3A5F] mx-auto mb-2" />
                  <p className="font-display text-3xl text-[#1E3A5F] font-light">{property.bathrooms}</p>
                  <p className="text-xs text-gray-400 tracking-wide uppercase mt-1">Salles de bain</p>
                </div>
              )}
              {property.surface && (
                <div className="text-center p-5 bg-[#FAFAF8] rounded-2xl border border-gray-100">
                  <Maximize2 className="w-6 h-6 text-[#1E3A5F] mx-auto mb-2" />
                  <p className="font-display text-3xl text-[#1E3A5F] font-light">{property.surface}</p>
                  <p className="text-xs text-gray-400 tracking-wide uppercase mt-1">m²</p>
                </div>
              )}
            </div>

            {/* Description */}
            {property.description && (
              <div>
                <h2 className="font-display text-2xl text-gray-900 font-light mb-4">Description</h2>
                <p className="text-gray-600 leading-relaxed text-[15px] whitespace-pre-line">{property.description}</p>
              </div>
            )}

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div>
                <h2 className="font-display text-2xl text-gray-900 font-light mb-4">Équipements</h2>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <span key={a} className="text-xs text-[#1E3A5F] bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full font-medium">{a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right — Contact card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5">
              {/* Price */}
              <div className="text-center pb-5 border-b border-gray-100">
                <p className="font-display text-4xl text-[#1E3A5F] font-light">
                  {currencyService.format(property.rentAmount, property.currency)}
                </p>
                <p className="text-gray-400 text-sm mt-1">par mois</p>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Disponibilité</span>
                <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  Disponible
                </span>
              </div>

              {contacted ? (
                <div className="text-center py-4">
                  <p className="text-2xl mb-2">✓</p>
                  <p className="text-emerald-600 font-medium text-sm">Message envoyé !</p>
                  <Link to="/messages" className="text-[#1E3A5F] text-xs mt-2 inline-block hover:underline">
                    Voir mes messages →
                  </Link>
                </div>
              ) : !showContact ? (
                <button
                  onClick={() => user ? setShowContact(true) : navigate('/login')}
                  className="w-full bg-[#1E3A5F] text-white py-3.5 rounded-xl font-semibold hover:bg-[#162d4a] transition-all hover:shadow-lg hover:shadow-[#1E3A5F]/20"
                >
                  Contacter le propriétaire
                </button>
              ) : (
                <div className="space-y-3">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    placeholder="Bonjour, je suis intéressé(e) par..."
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/20 focus:border-[#1E3A5F] resize-none bg-gray-50"
                  />
                  <button
                    onClick={() => contactMutation.mutate()}
                    disabled={contactMutation.isPending}
                    className="w-full flex items-center justify-center gap-2 bg-[#1E3A5F] text-white py-3 rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-colors disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {contactMutation.isPending ? 'Envoi...' : 'Envoyer'}
                  </button>
                  <button onClick={() => setShowContact(false)} className="w-full text-xs text-gray-400 hover:text-gray-600 transition-colors">
                    Annuler
                  </button>
                </div>
              )}

              <p className="text-[11px] text-gray-400 text-center leading-relaxed">
                Votre message sera transmis directement au propriétaire via Roofly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
