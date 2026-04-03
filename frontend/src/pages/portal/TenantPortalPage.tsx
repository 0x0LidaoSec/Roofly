import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Home, Lock, Loader2, MapPin, Banknote, Shield, Calendar, CreditCard } from 'lucide-react'
import api from '../../services/api'
import { currencyService } from '../../services/currency.service'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Paye', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700 border-red-100' },
  FAILED: { label: 'Echoue', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export default function TenantPortalPage() {
  const { token } = useParams<{ token: string }>()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['portal', token],
    queryFn: () => api.get(`/tenant/portal/${token}`).then((r) => r.data),
    enabled: !!token,
  })

  if (isLoading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="w-16 h-16 rounded-2xl bg-[#1E3A5F]/8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#1E3A5F] animate-spin" />
      </div>
    </div>
  )

  if (isError || !data?.lease) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-5">
          <Lock className="w-8 h-8 text-red-500" />
        </div>
        <p className="text-gray-500 font-medium">Lien invalide ou expire</p>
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
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Home className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">Portail locataire Roofly</h1>
          </div>
          <p className="text-blue-200 text-sm ml-[52px]">Acces public en lecture seule</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-5">
        {/* Locataire */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Locataire</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1">Nom</p>
              <p className="font-medium text-gray-900">{tenant?.firstName} {tenant?.lastName}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-1">Email</p>
              <p className="font-medium text-gray-700">{tenant?.email}</p>
            </div>
          </div>
        </div>

        {/* Bail */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Contrat de bail</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="flex items-center gap-2 text-gray-400"><Home className="w-4 h-4" /> Bien</span>
              <span className="font-medium text-gray-900">{lease.property?.name}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="flex items-center gap-2 text-gray-400"><MapPin className="w-4 h-4" /> Adresse</span>
              <span className="text-right max-w-[60%] text-gray-700">{lease.property?.address}, {lease.property?.city}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="flex items-center gap-2 text-gray-400"><Banknote className="w-4 h-4" /> Loyer mensuel</span>
              <span className="font-bold text-[#F97316]">{fmt(lease.rentAmount)}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="flex items-center gap-2 text-gray-400"><Shield className="w-4 h-4" /> Caution</span>
              <span className="font-semibold text-gray-900">{fmt(lease.deposit)}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> Debut du bail</span>
              <span className="text-gray-700">{new Date(lease.startDate).toLocaleDateString('fr-FR')}</span>
            </div>
            {lease.endDate && (
              <div className="flex items-center justify-between py-2 border-b border-gray-50">
                <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> Fin du bail</span>
                <span className="text-gray-700">{new Date(lease.endDate).toLocaleDateString('fr-FR')}</span>
              </div>
            )}
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="flex items-center gap-2 text-gray-400"><CreditCard className="w-4 h-4" /> Echeance</span>
              <span className="text-gray-700">Le {lease.paymentDay} du mois</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-400">Statut</span>
              <span className="text-[10px] px-2.5 py-1 rounded-full font-semibold border bg-emerald-50 text-emerald-700 border-emerald-100">Actif</span>
            </div>
          </div>
        </div>

        {/* Historique paiements */}
        {lease.payments?.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Historique des paiements</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Mois</th>
                  <th className="px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Montant</th>
                  <th className="px-5 py-3 text-left text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {lease.payments.map((p: { id: string; month: string; amount: number; status: string }) => {
                  const cfg = STATUS_CFG[p.status]
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3 font-medium text-gray-900">{p.month}</td>
                      <td className="px-5 py-3 font-semibold">{fmt(p.amount)}</td>
                      <td className="px-5 py-3">
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${cfg?.cls ?? 'bg-gray-100 text-gray-500 border-gray-200'}`}>{cfg?.label ?? p.status}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-center text-xs text-gray-300 pt-4">Propulse par Roofly · Gestion immobiliere pan-africaine</p>
      </div>
    </div>
  )
}
