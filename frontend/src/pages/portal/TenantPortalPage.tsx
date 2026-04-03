import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'
import { currencyService } from '../../services/currency.service'

const STATUS_LABELS: Record<string, string> = { PAID: 'Payé', PENDING: 'En attente', LATE: 'En retard', FAILED: 'Échoué' }
const STATUS_COLORS: Record<string, string> = { PAID: 'bg-green-100 text-green-700', PENDING: 'bg-yellow-100 text-yellow-700', LATE: 'bg-red-100 text-red-700', FAILED: 'bg-gray-100 text-gray-500' }

export default function TenantPortalPage() {
  const { token } = useParams<{ token: string }>()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['portal', token],
    queryFn: () => api.get(`/tenant/portal/${token}`).then((r) => r.data),
    enabled: !!token,
  })

  if (isLoading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-[#F97316] border-t-transparent rounded-full" />
    </div>
  )

  if (isError || !data?.lease) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-5xl mb-4">🔒</p>
        <p className="text-gray-500 font-medium">Lien invalide ou expiré</p>
      </div>
    </div>
  )

  const { lease, tenant } = data
  const fmt = (n: number) => currencyService.format(n, lease.currency ?? 'EUR')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1E3A5F] py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-2xl">🏠</span>
            <h1 className="text-xl font-bold text-white">Portail locataire Roofly</h1>
          </div>
          <p className="text-blue-200 text-sm">Accès public en lecture seule</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-5">
        {/* Locataire */}
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Locataire</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-gray-500 text-xs">Nom</p><p className="font-medium">{tenant?.firstName} {tenant?.lastName}</p></div>
            <div><p className="text-gray-500 text-xs">Email</p><p className="font-medium">{tenant?.email}</p></div>
          </div>
        </div>

        {/* Bail */}
        <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
          <h2 className="font-semibold text-gray-900">Contrat de bail</h2>
          <div className="flex justify-between"><span className="text-gray-500">Bien</span><span className="font-medium">{lease.property?.name}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Adresse</span><span className="text-right max-w-[60%]">{lease.property?.address}, {lease.property?.city}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Loyer mensuel</span><span className="font-bold text-[#F97316]">{fmt(lease.rentAmount)}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Caution</span><span>{fmt(lease.deposit)}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Début du bail</span><span>{new Date(lease.startDate).toLocaleDateString('fr-FR')}</span></div>
          {lease.endDate && <div className="flex justify-between"><span className="text-gray-500">Fin du bail</span><span>{new Date(lease.endDate).toLocaleDateString('fr-FR')}</span></div>}
          <div className="flex justify-between"><span className="text-gray-500">Échéance</span><span>Le {lease.paymentDay} du mois</span></div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Statut</span>
            <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">Actif</span>
          </div>
        </div>

        {/* Historique paiements */}
        {lease.payments?.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Historique des paiements</h2>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Mois</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Montant</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lease.payments.map((p: { id: string; month: string; amount: number; status: string }) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{p.month}</td>
                    <td className="px-4 py-3">{fmt(p.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[p.status] ?? 'bg-gray-100 text-gray-500'}`}>{STATUS_LABELS[p.status] ?? p.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-center text-xs text-gray-300 pt-4">Propulsé par Roofly · Gestion immobilière pan-africaine</p>
      </div>
    </div>
  )
}
