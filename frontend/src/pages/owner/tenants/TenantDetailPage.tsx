import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTenant, useDeleteTenant } from '../../../hooks/useTenants'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_LABELS: Record<string, string> = { PAID: '✅ Payé', PENDING: '⏳ En attente', LATE: '🔴 En retard', FAILED: '❌ Échoué' }

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: tenant, isLoading } = useTenant(id!)
  const deleteTenant = useDeleteTenant()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return <div className="p-6 animate-pulse"><div className="h-8 bg-gray-100 rounded w-48 mb-4" /><div className="h-48 bg-gray-100 rounded-xl" /></div>
  if (!tenant) return <div className="p-6 text-gray-500">Locataire introuvable</div>

  const activeLease = tenant.leases?.find((l) => l.status === 'ACTIVE')

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">←</button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{tenant.firstName} {tenant.lastName}</h1>
            <p className="text-sm text-gray-400">{tenant.phone}{tenant.email ? ` · ${tenant.email}` : ''}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/tenants/${tenant.id}/edit`} className="px-3 py-1.5 bg-[#1E3A5F] text-white text-sm rounded-lg hover:bg-[#162d4a] transition-colors">Modifier</Link>
          <button
            onClick={() => { if (confirm('Supprimer ce locataire ?')) deleteTenant.mutate(tenant.id, { onSuccess: () => navigate('/tenants') }) }}
            className="px-3 py-1.5 border border-red-100 text-red-500 text-sm rounded-lg hover:bg-red-50 transition-colors"
          >Supprimer</button>
        </div>
      </div>

      {/* Informations */}
      <div className="bg-white rounded-xl shadow-sm p-5 grid grid-cols-2 gap-4 text-sm">
        {tenant.idType && <div><p className="text-xs text-gray-400">Pièce d'identité</p><p className="font-medium">{tenant.idType} — {tenant.idNumber}</p></div>}
        <div><p className="text-xs text-gray-400">Note de comportement</p><p className="font-medium">{tenant.rating === 'UNRATED' ? 'Non évalué' : tenant.rating}</p></div>
        {tenant.notes && <div className="col-span-2"><p className="text-xs text-gray-400">Notes</p><p className="text-gray-600">{tenant.notes}</p></div>}
      </div>

      {/* Bail actif */}
      {activeLease && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Bail actif</h2>
            <Link to={`/leases/${activeLease.id}`} className="text-xs text-blue-600 hover:underline">Voir le contrat →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-xs text-gray-400">Bien</p><p className="font-medium">{activeLease.property?.name}</p></div>
            <div><p className="text-xs text-gray-400">Loyer</p><p className="font-medium">{fmt(activeLease.rentAmount)}/mois</p></div>
            <div><p className="text-xs text-gray-400">Début</p><p>{new Date(activeLease.startDate).toLocaleDateString('fr-FR')}</p></div>
            <div><p className="text-xs text-gray-400">Caution</p><p>{fmt(activeLease.deposit)}</p></div>
          </div>

          {/* Paiements récents */}
          {activeLease.payments && activeLease.payments.length > 0 && (
            <div className="mt-4 border-t border-gray-50 pt-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Historique paiements</p>
              <div className="space-y-2">
                {activeLease.payments.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{p.month}</span>
                    <span className="font-medium">{fmt(p.amount)}</span>
                    <span>{STATUS_LABELS[p.status] ?? p.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!activeLease && (
        <div className="bg-gray-50 rounded-xl p-5 text-center">
          <p className="text-gray-500 text-sm mb-3">Aucun bail actif</p>
          <Link to={`/leases/new?tenantId=${tenant.id}`} className="px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg inline-block hover:bg-[#162d4a] transition-colors">
            📄 Créer un bail
          </Link>
        </div>
      )}
    </div>
  )
}
