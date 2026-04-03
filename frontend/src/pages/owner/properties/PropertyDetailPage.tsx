import { useParams, Link, useNavigate } from 'react-router-dom'
import { useProperty, useDeleteProperty, useTogglePublish } from '../../../hooks/useProperties'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_LABELS: Record<string, string> = { AVAILABLE: 'Disponible', RENTED: 'Loué', MAINTENANCE: 'Maintenance' }
const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: 'bg-green-100 text-green-700',
  RENTED: 'bg-blue-100 text-blue-700',
  MAINTENANCE: 'bg-yellow-100 text-yellow-700',
}
const PAYMENT_STATUS: Record<string, string> = { PAID: '✅ Payé', PENDING: '⏳ En attente', LATE: '🔴 En retard', FAILED: '❌ Échoué' }

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: property, isLoading } = useProperty(id!)
  const deleteProperty = useDeleteProperty()
  const togglePublish = useTogglePublish()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return <div className="p-6 animate-pulse"><div className="h-8 bg-gray-100 rounded w-48 mb-4" /><div className="h-48 bg-gray-100 rounded-xl" /></div>
  if (!property) return <div className="p-6 text-gray-500">Bien introuvable</div>

  const activeLease = property.leases?.find((l) => l.status === 'ACTIVE')

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto">
      {/* En-tête */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">←</button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{property.name}</h1>
            <p className="text-sm text-gray-400">{property.address}, {property.city}, {property.country}</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[property.status]}`}>
            {STATUS_LABELS[property.status]}
          </span>
          {property.isPublished && <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-700">Publié</span>}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Infos principale */}
        <div className="md:col-span-2 space-y-4">
          {/* Photo */}
          <div className="h-52 bg-gray-100 rounded-xl overflow-hidden">
            {property.photos[0] ? (
              <img src={property.photos[0]} alt={property.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl text-gray-300">🏠</div>
            )}
          </div>

          {/* Détails */}
          <div className="bg-white rounded-xl shadow-sm p-5 grid grid-cols-2 gap-4">
            <div><p className="text-xs text-gray-400">Loyer</p><p className="font-bold text-lg">{fmt(property.rentAmount)}</p></div>
            <div><p className="text-xs text-gray-400">Devise</p><p className="font-medium">{property.currency}</p></div>
            {property.surface && <div><p className="text-xs text-gray-400">Surface</p><p className="font-medium">{property.surface} m²</p></div>}
            {property.rooms && <div><p className="text-xs text-gray-400">Pièces</p><p className="font-medium">{property.rooms}</p></div>}
            {property.bathrooms && <div><p className="text-xs text-gray-400">SDB</p><p className="font-medium">{property.bathrooms}</p></div>}
            {activeLease && (
              <div className="col-span-2">
                <p className="text-xs text-gray-400">Locataire actuel</p>
                <Link to={`/tenants/${activeLease.tenantId}`} className="text-sm font-medium text-blue-600 hover:underline">
                  {activeLease.tenant?.firstName} {activeLease.tenant?.lastName}
                </Link>
              </div>
            )}
          </div>

          {/* Description */}
          {property.description && (
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-sm text-gray-600">{property.description}</p>
            </div>
          )}

          {/* Derniers paiements */}
          {activeLease && (activeLease.payments?.length ?? 0) > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="font-semibold text-gray-900 mb-3">Derniers paiements</h3>
              <div className="space-y-2">
                {activeLease.payments?.slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{p.month}</span>
                    <span>{fmt(p.amount)}</span>
                    <span>{PAYMENT_STATUS[p.status] ?? p.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Link
            to={`/properties/${property.id}/edit`}
            className="block w-full text-center px-4 py-2.5 bg-[#1E3A5F] text-white rounded-lg text-sm font-medium hover:bg-[#162d4a] transition-colors"
          >
            ✏️ Modifier
          </Link>
          <button
            onClick={() => togglePublish.mutate(property.id)}
            className="block w-full text-center px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {property.isPublished ? '🔒 Dépublier' : '📢 Publier sur la marketplace'}
          </button>
          {!activeLease && (
            <Link
              to={`/leases/new?propertyId=${property.id}`}
              className="block w-full text-center px-4 py-2.5 border border-green-200 text-green-700 rounded-lg text-sm hover:bg-green-50 transition-colors"
            >
              📄 Créer un bail
            </Link>
          )}
          <button
            onClick={() => {
              if (confirm(`Supprimer "${property.name}" ?`)) {
                deleteProperty.mutate(property.id, { onSuccess: () => navigate('/properties') })
              }
            }}
            className="block w-full text-center px-4 py-2.5 border border-red-100 text-red-500 rounded-lg text-sm hover:bg-red-50 transition-colors"
          >
            🗑️ Supprimer
          </button>
        </div>
      </div>
    </div>
  )
}
