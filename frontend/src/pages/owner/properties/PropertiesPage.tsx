import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useProperties, useDeleteProperty, useTogglePublish } from '../../../hooks/useProperties'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'
import type { Property } from '../../../types'

const TYPE_LABELS: Record<string, string> = {
  HOUSE: 'Maison', APARTMENT: 'Appartement', COMMERCIAL: 'Commerce',
  LAND: 'Terrain', STUDIO: 'Studio', VILLA: 'Villa',
}
const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Disponible', RENTED: 'Loué', MAINTENANCE: 'Maintenance',
}
const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: 'bg-green-100 text-green-700',
  RENTED: 'bg-blue-100 text-blue-700',
  MAINTENANCE: 'bg-yellow-100 text-yellow-700',
}

function PropertyCard({ property, onDelete, onTogglePublish }: {
  property: Property
  onDelete: (id: string) => void
  onTogglePublish: (id: string) => void
}) {
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      {/* Photo */}
      <div className="h-40 bg-gray-100 relative">
        {property.photos[0] ? (
          <img src={property.photos[0]} alt={property.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">🏠</div>
        )}
        <span className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[property.status]}`}>
          {STATUS_LABELS[property.status]}
        </span>
        {property.isPublished && (
          <span className="absolute top-2 left-2 text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 font-medium">
            Publié
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold text-gray-900 truncate">{property.name}</p>
            <p className="text-xs text-gray-400">{TYPE_LABELS[property.type]} · {property.city}, {property.country}</p>
          </div>
          <p className="text-sm font-bold text-[#1E3A5F] whitespace-nowrap">{fmt(property.rentAmount)}<span className="font-normal text-gray-400">/mois</span></p>
        </div>

        {(property.rooms ?? 0) > 0 && (
          <p className="text-xs text-gray-400 mt-1">{property.rooms} pièces{property.surface ? ` · ${property.surface} m²` : ''}</p>
        )}

        <div className="flex gap-2 mt-3">
          <Link
            to={`/properties/${property.id}`}
            className="flex-1 text-center text-xs py-1.5 rounded-lg bg-[#1E3A5F] text-white hover:bg-[#162d4a] transition-colors"
          >
            Voir
          </Link>
          <Link
            to={`/properties/${property.id}/edit`}
            className="flex-1 text-center text-xs py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Modifier
          </Link>
          <button
            onClick={() => onTogglePublish(property.id)}
            className="text-xs px-2 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
            title={property.isPublished ? 'Dépublier' : 'Publier sur la marketplace'}
          >
            {property.isPublished ? '👁' : '📢'}
          </button>
          <button
            onClick={() => {
              if (confirm(`Supprimer "${property.name}" ?`)) onDelete(property.id)
            }}
            className="text-xs px-2 py-1.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors"
          >
            🗑
          </button>
        </div>
      </div>
    </div>
  )
}

export default function PropertiesPage() {
  const { data: properties = [], isLoading } = useProperties()
  const deleteProperty = useDeleteProperty()
  const togglePublish = useTogglePublish()
  const [filter, setFilter] = useState<'ALL' | 'AVAILABLE' | 'RENTED' | 'MAINTENANCE'>('ALL')

  const filtered = filter === 'ALL' ? properties : properties.filter((p) => p.status === filter)

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mes biens</h1>
          <p className="text-sm text-gray-500">{properties.length} bien{properties.length > 1 ? 's' : ''}</p>
        </div>
        <Link
          to="/properties/new"
          className="px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg hover:bg-[#162d4a] transition-colors"
        >
          + Ajouter un bien
        </Link>
      </div>

      {/* Filtres */}
      <div className="flex gap-2 flex-wrap">
        {(['ALL', 'AVAILABLE', 'RENTED', 'MAINTENANCE'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
              filter === s ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s === 'ALL' ? 'Tous' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[...Array(3)].map((_, i) => <div key={i} className="h-64 bg-gray-100 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🏠</p>
          <p className="text-gray-500">{filter === 'ALL' ? 'Aucun bien enregistré' : 'Aucun bien avec ce statut'}</p>
          {filter === 'ALL' && (
            <Link to="/properties/new" className="mt-4 inline-block px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg">
              Ajouter votre premier bien
            </Link>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <PropertyCard
              key={p.id}
              property={p}
              onDelete={(id) => deleteProperty.mutate(id)}
              onTogglePublish={(id) => togglePublish.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
