import { useParams, Link, useNavigate } from 'react-router-dom'
import { useLease, useUpdateLease, useDeleteLease } from '../../../hooks/useLeases'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_LABELS: Record<string, string> = { ACTIVE: 'Actif', EXPIRED: 'Expiré', TERMINATED: 'Résilié' }
const PAYMENT_STATUS: Record<string, string> = { PAID: '✅ Payé', PENDING: '⏳ En attente', LATE: '🔴 En retard', FAILED: '❌ Échoué' }

export default function LeaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: lease, isLoading } = useLease(id!)
  const updateLease = useUpdateLease()
  const deleteLease = useDeleteLease()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return <div className="p-6 animate-pulse"><div className="h-8 bg-gray-100 rounded w-48 mb-4" /><div className="h-48 bg-gray-100 rounded-xl" /></div>
  if (!lease) return <div className="p-6 text-gray-500">Contrat introuvable</div>

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">←</button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Contrat — {lease.property?.name}</h1>
            <p className="text-sm text-gray-400">{lease.tenant?.firstName} {lease.tenant?.lastName}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${lease.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          {STATUS_LABELS[lease.status]}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Détails contrat */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Détails du bail</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Bien</span><Link to={`/properties/${lease.propertyId}`} className="text-blue-600 hover:underline font-medium">{lease.property?.name}</Link></div>
            <div className="flex justify-between"><span className="text-gray-500">Locataire</span><Link to={`/tenants/${lease.tenantId}`} className="text-blue-600 hover:underline font-medium">{lease.tenant?.firstName} {lease.tenant?.lastName}</Link></div>
            <div className="flex justify-between"><span className="text-gray-500">Loyer</span><span className="font-medium">{fmt(lease.rentAmount)}/mois</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Caution</span><span>{fmt(lease.deposit)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Début</span><span>{new Date(lease.startDate).toLocaleDateString('fr-FR')}</span></div>
            {lease.endDate && <div className="flex justify-between"><span className="text-gray-500">Fin</span><span>{new Date(lease.endDate).toLocaleDateString('fr-FR')}</span></div>}
            <div className="flex justify-between"><span className="text-gray-500">Jour de paiement</span><span>Le {lease.paymentDay} du mois</span></div>
            {lease.portalToken && (
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Portail locataire</span>
                <a
                  href={`/portal/${lease.portalToken}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:underline"
                >
                  Ouvrir →
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Link
            to={`/payments?leaseId=${lease.id}`}
            className="block w-full text-center px-4 py-2.5 bg-[#1E3A5F] text-white rounded-lg text-sm font-medium hover:bg-[#162d4a] transition-colors"
          >
            💰 Voir les paiements
          </Link>
          {lease.status === 'ACTIVE' && (
            <button
              onClick={() => {
                if (confirm('Résilier ce contrat de bail ?')) {
                  updateLease.mutate({ id: lease.id, data: { status: 'TERMINATED' } })
                }
              }}
              className="block w-full text-center px-4 py-2.5 border border-red-100 text-red-500 rounded-lg text-sm hover:bg-red-50 transition-colors"
            >
              ⚠️ Résilier le contrat
            </button>
          )}
          <button
            onClick={() => {
              if (confirm('Supprimer ce contrat ?')) {
                deleteLease.mutate(lease.id, { onSuccess: () => navigate('/leases') })
              }
            }}
            className="block w-full text-center px-4 py-2.5 border border-gray-200 text-gray-500 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            🗑️ Supprimer
          </button>
        </div>
      </div>

      {/* Paiements */}
      {(lease.payments?.length ?? 0) > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Historique des paiements</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="pb-2 font-medium">Mois</th>
                  <th className="pb-2 font-medium">Montant</th>
                  <th className="pb-2 font-medium">Échéance</th>
                  <th className="pb-2 font-medium">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lease.payments?.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2">{p.month}</td>
                    <td className="py-2 font-medium">{fmt(p.amount)}</td>
                    <td className="py-2 text-gray-500">{new Date(p.dueDate).toLocaleDateString('fr-FR')}</td>
                    <td className="py-2">{PAYMENT_STATUS[p.status] ?? p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
