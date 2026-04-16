import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Plus, MapPin, Bed, Maximize2, Eye, Pencil, Globe, GlobeLock, Trash2, Search, Building2 } from 'lucide-react'
import { useProperties, useDeleteProperty, useTogglePublish } from '../../../hooks/useProperties'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'
import type { Property } from '../../../types'

const STATUS_I18N: Record<string, { key: string; cls: string }> = {
  AVAILABLE: { key: 'property.statuses.AVAILABLE', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-100' },
  RENTED: { key: 'property.statuses.RENTED', cls: 'bg-blue-50 text-blue-700 border border-blue-100' },
  MAINTENANCE: { key: 'property.statuses.MAINTENANCE', cls: 'bg-amber-50 text-amber-700 border border-amber-100' },
}

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&auto=format&fit=crop&q=75'

function PropertyCard({ property, onDelete, onTogglePublish }: {
  property: Property; onDelete: (id: string) => void; onTogglePublish: (id: string) => void
}) {
  const { t } = useTranslation()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)
  const cfg = STATUS_I18N[property.status]

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="card-img-wrap relative h-44 bg-gray-100">
        <img
          src={property.photos[0] || FALLBACK_IMG}
          alt={property.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <span className={`absolute top-3 right-3 text-[10px] px-2.5 py-1 rounded-full font-semibold ${cfg.cls}`}>
          {t(cfg.key)}
        </span>
        {property.isPublished && (
          <span className="absolute top-3 left-3 text-[10px] px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100 font-semibold flex items-center gap-1">
            <Globe className="w-3 h-3" /> {t('ownerPages.published')}
          </span>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 truncate group-hover:text-[#1E3A5F] transition-colors">{property.name}</h3>
            <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{property.city}, {property.country}</span>
            </div>
          </div>
          <p className="text-sm font-bold text-[#1E3A5F] whitespace-nowrap">{fmt(property.rentAmount)}<span className="font-normal text-gray-400 text-xs">{t('ownerPages.perMonth')}</span></p>
        </div>

        <div className="flex items-center gap-1 text-xs text-gray-400 mb-1">
          <span className="px-2 py-0.5 bg-gray-50 rounded-md">{t(`property.types.${property.type}`)}</span>
          {property.rooms && <span className="flex items-center gap-1 px-2 py-0.5 bg-gray-50 rounded-md"><Bed className="w-3 h-3" />{property.rooms}p</span>}
          {property.surface && <span className="flex items-center gap-1 px-2 py-0.5 bg-gray-50 rounded-md"><Maximize2 className="w-3 h-3" />{property.surface}m²</span>}
        </div>

        <div className="h-px bg-gray-100 my-3" />

        <div className="flex items-center gap-1.5">
          <Link to={`/properties/${property.id}`} className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-xl bg-[#1E3A5F] text-white hover:bg-[#162d4a] transition-colors font-medium">
            <Eye className="w-3.5 h-3.5" /> {t('ownerPages.view')}
          </Link>
          <Link to={`/properties/${property.id}/edit`} className="flex-1 flex items-center justify-center gap-1.5 text-xs py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors font-medium">
            <Pencil className="w-3.5 h-3.5" /> {t('ownerPages.edit')}
          </Link>
          <button onClick={() => onTogglePublish(property.id)} className="p-2 rounded-xl border border-gray-200 text-gray-400 hover:bg-gray-50 hover:text-[#1E3A5F] transition-colors" title={property.isPublished ? t('ownerPages.unpublish') : t('ownerPages.publish')}>
            {property.isPublished ? <GlobeLock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
          </button>
          <button onClick={() => { if (confirm(t('ownerPages.confirmDeleteProperty', { name: property.name }))) onDelete(property.id) }} className="p-2 rounded-xl border border-red-100 text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function PropertiesPage() {
  const { t } = useTranslation()
  const { data: properties = [], isLoading } = useProperties()
  const deleteProperty = useDeleteProperty()
  const togglePublish = useTogglePublish()
  const [filter, setFilter] = useState<'ALL' | 'AVAILABLE' | 'RENTED' | 'MAINTENANCE'>('ALL')
  const [search, setSearch] = useState('')

  const filtered = properties
    .filter((p) => filter === 'ALL' || p.status === filter)
    .filter((p) => !search || `${p.name} ${p.city} ${p.country}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="dash-header flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('property.title')}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t('ownerPages.propertiesCount', { count: properties.length })}</p>
        </div>
        <Link to="/properties/new" className="flex items-center gap-2 bg-[#1E3A5F] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[#162d4a] transition-all shadow-sm hover:shadow-md">
          <Plus className="w-4 h-4" /> {t('ownerPages.addProperty')}
        </Link>
      </div>

      <div className="dash-actions flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('ownerPages.searchProperty')}
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['ALL', 'AVAILABLE', 'RENTED', 'MAINTENANCE'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2.5 text-xs rounded-xl font-medium transition-all ${
                filter === s ? 'bg-[#1E3A5F] text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {s === 'ALL' ? t('ownerPages.allFilter') : t(STATUS_I18N[s].key)}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden">
              <div className="h-44 bg-gray-100" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-gray-100 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-5">
            <Building2 className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-500 text-lg font-medium">{search || filter !== 'ALL' ? t('ownerPages.noResults') : t('ownerPages.noProperties')}</p>
          <p className="text-gray-400 text-sm mt-1 mb-6">
            {search || filter !== 'ALL' ? t('ownerPages.tryOtherCriteria') : t('ownerPages.addFirstProperty')}
          </p>
          {!search && filter === 'ALL' && (
            <Link to="/properties/new" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-semibold rounded-xl hover:bg-[#162d4a] transition-colors">
              <Plus className="w-4 h-4" /> {t('ownerPages.addYourFirst')}
            </Link>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p, i) => (
            <div key={p.id} className="dash-kpi" style={{ animationDelay: `${0.05 + i * 0.06}s` }}>
            <PropertyCard
              property={p}
              onDelete={(id) => deleteProperty.mutate(id)}
              onTogglePublish={(id) => togglePublish.mutate(id)}
            />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
