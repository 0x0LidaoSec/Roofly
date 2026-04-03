import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Banknote, AlertTriangle, Trash2, ExternalLink } from 'lucide-react'
import { useLease, useUpdateLease, useDeleteLease } from '../../../hooks/useLeases'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: 'Actif', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  EXPIRED: { label: 'Expire', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  TERMINATED: { label: 'Resilie', cls: 'bg-red-50 text-red-700 border-red-100' },
}
const PAY_CFG: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Paye', cls: 'bg-emerald-50 text-emerald-700' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700' },
  FAILED: { label: 'Echoue', cls: 'bg-gray-100 text-gray-600' },
}

export default function LeaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: lease, isLoading } = useLease(id!)
  const updateLease = useUpdateLease()
  const deleteLease = useDeleteLease()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return (
    <div className="p-6 lg:p-8 animate-pulse max-w-4xl mx-auto">
      <div className="h-6 bg-gray-100 rounded-lg w-48 mb-6" />
      <div className="grid md:grid-cols-2 gap-4"><div className="h-48 bg-gray-100 rounded-2xl" /><div className="h-48 bg-gray-100 rounded-2xl" /></div>
    </div>
  )
  if (!lease) return <div className="p-6 text-center py-20"><p className="text-gray-400 text-lg">Contrat introuvable</p></div>

  const cfg = STATUS_CFG[lease.status]

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(-1)} className="mt-1 p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Contrat — {lease.property?.name}</h1>
            <p className="text-sm text-gray-400 mt-0.5">{lease.tenant?.firstName} {lease.tenant?.lastName}</p>
          </div>
        </div>
        <span className={`text-xs px-3 py-1.5 rounded-full font-semibold border ${cfg.cls}`}>{cfg.label}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {/* Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Details du bail</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-gray-400">Bien</span><Link to={`/properties/${lease.propertyId}`} className="text-[#1E3A5F] hover:underline font-medium">{lease.property?.name}</Link></div>
            <div className="flex justify-between"><span className="text-gray-400">Locataire</span><Link to={`/tenants/${lease.tenantId}`} className="text-[#1E3A5F] hover:underline font-medium">{lease.tenant?.firstName} {lease.tenant?.lastName}</Link></div>
            <div className="h-px bg-gray-50" />
            <div className="flex justify-between"><span className="text-gray-400">Loyer</span><span className="font-semibold">{fmt(lease.rentAmount)}/mois</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Caution</span><span>{fmt(lease.deposit)}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Debut</span><span>{new Date(lease.startDate).toLocaleDateString('fr-FR')}</span></div>
            {lease.endDate && <div className="flex justify-between"><span className="text-gray-400">Fin</span><span>{new Date(lease.endDate).toLocaleDateString('fr-FR')}</span></div>}
            <div className="flex justify-between"><span className="text-gray-400">Jour de paiement</span><span>Le {lease.paymentDay} du mois</span></div>
            {lease.portalToken && (
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Portail locataire</span>
                <a href={`/portal/${lease.portalToken}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-[#1E3A5F] hover:underline font-medium">
                  Ouvrir <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Link to={`/payments?leaseId=${lease.id}`} className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-all shadow-sm">
            <Banknote className="w-4 h-4" /> Voir les paiements
          </Link>
          {lease.status === 'ACTIVE' && (
            <button
              onClick={() => { if (confirm('Resilier ce contrat de bail ?')) updateLease.mutate({ id: lease.id, data: { status: 'TERMINATED' } }) }}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-red-100 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors"
            >
              <AlertTriangle className="w-4 h-4" /> Resilier le contrat
            </button>
          )}
          <button
            onClick={() => { if (confirm('Supprimer ce contrat ?')) deleteLease.mutate(lease.id, { onSuccess: () => navigate('/leases') }) }}
            className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-gray-200 text-gray-500 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Supprimer
          </button>
        </div>
      </div>

      {/* Payments table */}
      {(lease.payments?.length ?? 0) > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Historique des paiements</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Mois</th>
                <th className="px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Montant</th>
                <th className="px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase hidden sm:table-cell">Echeance</th>
                <th className="px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {lease.payments?.map((p) => {
                const pc = PAY_CFG[p.status]
                return (
                  <tr key={p.id} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3 font-medium">{p.month}</td>
                    <td className="px-5 py-3 font-semibold">{fmt(p.amount)}</td>
                    <td className="px-5 py-3 text-gray-500 hidden sm:table-cell">{new Date(p.dueDate).toLocaleDateString('fr-FR')}</td>
                    <td className="px-5 py-3"><span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${pc?.cls}`}>{pc?.label ?? p.status}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
