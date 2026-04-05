import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Globe, GlobeLock, FileText, Trash2, MapPin, Bed, Bath, Maximize2, Banknote } from 'lucide-react'
import { useProperty, useDeleteProperty, useTogglePublish } from '../../../hooks/useProperties'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  AVAILABLE: { label: 'Disponible', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  RENTED: { label: 'Loue', cls: 'bg-blue-50 text-blue-700 border-blue-100' },
  MAINTENANCE: { label: 'Maintenance', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
}
const PAY_CFG: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Paye', cls: 'bg-emerald-50 text-emerald-700' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700' },
  FAILED: { label: 'Echoue', cls: 'bg-gray-100 text-gray-600' },
}

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&auto=format&fit=crop&q=85'

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: property, isLoading } = useProperty(id!)
  const deleteProperty = useDeleteProperty()
  const togglePublish = useTogglePublish()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return (
    <div className="p-6 lg:p-8 animate-pulse max-w-5xl mx-auto">
      <div className="h-6 bg-gray-100 rounded-lg w-48 mb-6" />
      <div className="h-56 bg-gray-100 rounded-2xl mb-6" />
      <div className="grid md:grid-cols-2 gap-4">
        <div className="h-40 bg-gray-100 rounded-2xl" />
        <div className="h-40 bg-gray-100 rounded-2xl" />
      </div>
    </div>
  )
  if (!property) return (
    <div className="p-6 lg:p-8 text-center py-20">
      <p className="text-gray-400 text-lg">Bien introuvable</p>
      <button onClick={() => navigate('/properties')} className="mt-4 text-sm text-[#1E3A5F] hover:underline">Retour aux biens</button>
    </div>
  )

  const activeLease = property.leases?.find((l) => l.status === 'ACTIVE')
  const cfg = STATUS_CFG[property.status]

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(-1)} className="mt-1 p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{property.name}</h1>
            <div className="flex items-center gap-1.5 text-sm text-gray-400 mt-0.5">
              <MapPin className="w-3.5 h-3.5" />
              {property.address}, {property.city}, {property.country}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-3 py-1.5 rounded-full font-semibold border ${cfg.cls}`}>{cfg.label}</span>
          {property.isPublished && (
            <span className="text-xs px-3 py-1.5 rounded-full font-semibold bg-violet-50 text-violet-700 border border-violet-100 flex items-center gap-1">
              <Globe className="w-3 h-3" /> Publie
            </span>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Photo */}
          <div className="h-64 md:h-80 bg-gray-100 rounded-2xl overflow-hidden">
            <img src={property.photos[0] || FALLBACK_IMG} alt={property.name} className="w-full h-full object-cover" loading="lazy" />
          </div>

          {/* Key metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
              <Banknote className="w-5 h-5 text-[#1E3A5F] mx-auto mb-2" />
              <p className="text-lg font-bold text-gray-900">{fmt(property.rentAmount)}</p>
              <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-0.5">Loyer/mois</p>
            </div>
            {property.rooms && (
              <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
                <Bed className="w-5 h-5 text-[#1E3A5F] mx-auto mb-2" />
                <p className="text-lg font-bold text-gray-900">{property.rooms}</p>
                <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-0.5">Pieces</p>
              </div>
            )}
            {property.bathrooms && (
              <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
                <Bath className="w-5 h-5 text-[#1E3A5F] mx-auto mb-2" />
                <p className="text-lg font-bold text-gray-900">{property.bathrooms}</p>
                <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-0.5">SDB</p>
              </div>
            )}
            {property.surface && (
              <div className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
                <Maximize2 className="w-5 h-5 text-[#1E3A5F] mx-auto mb-2" />
                <p className="text-lg font-bold text-gray-900">{property.surface}</p>
                <p className="text-[10px] text-gray-400 tracking-wider uppercase mt-0.5">m2</p>
              </div>
            )}
          </div>

          {/* Active lease */}
          {activeLease && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">Locataire actuel</h3>
                <Link to={`/leases/${activeLease.id}`} className="text-xs text-[#1E3A5F] font-medium hover:underline">Voir le bail</Link>
              </div>
              <Link to={`/tenants/${activeLease.tenantId}`} className="text-sm font-medium text-[#1E3A5F] hover:underline">
                {activeLease.tenant?.firstName} {activeLease.tenant?.lastName}
              </Link>
            </div>
          )}

          {/* Description */}
          {property.description && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Description</h3>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{property.description}</p>
            </div>
          )}

          {/* Recent payments */}
          {activeLease && (activeLease.payments?.length ?? 0) > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Derniers paiements</h3>
              <div className="space-y-2.5">
                {activeLease.payments?.slice(0, 5).map((p) => {
                  const pc = PAY_CFG[p.status]
                  return (
                    <div key={p.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0">
                      <span className="text-gray-600 font-medium">{p.month}</span>
                      <span className="font-semibold">{fmt(p.amount)}</span>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${pc?.cls}`}>{pc?.label ?? p.status}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Actions sidebar */}
        <div className="space-y-3">
          <Link to={`/properties/${property.id}/edit`} className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
            <Pencil className="w-4 h-4" /> Modifier
          </Link>
          <button onClick={() => togglePublish.mutate(property.id)} className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            {property.isPublished ? <><GlobeLock className="w-4 h-4" /> Depublier</> : <><Globe className="w-4 h-4" /> Publier sur la marketplace</>}
          </button>
          {!activeLease && (
            <Link to={`/leases/new?propertyId=${property.id}`} className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-emerald-200 text-emerald-700 rounded-xl text-sm font-medium hover:bg-emerald-50 transition-colors">
              <FileText className="w-4 h-4" /> Creer un bail
            </Link>
          )}
          <div className="h-px bg-gray-100 my-2" />
          <button
            onClick={() => { if (confirm(`Supprimer "${property.name}" ?`)) deleteProperty.mutate(property.id, { onSuccess: () => navigate('/properties') }) }}
            className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-red-100 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Supprimer
          </button>
        </div>
      </div>
    </div>
  )
}
