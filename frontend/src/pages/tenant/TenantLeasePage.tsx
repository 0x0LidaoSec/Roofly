import { useQuery } from '@tanstack/react-query'
import api from '../../services/api'
import { useCurrencyStore } from '../../store/currencyStore'
import { currencyService } from '../../services/currency.service'

export default function TenantLeasePage() {
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const { data, isLoading } = useQuery({
    queryKey: ['tenant-lease'],
    queryFn: () => api.get('/tenant/lease').then((r) => r.data),
  })

  if (isLoading) return <div className="p-6 animate-pulse"><div className="h-8 bg-gray-100 rounded w-48 mb-4" /><div className="h-48 bg-gray-100 rounded-xl" /></div>

  const { lease } = data ?? {}

  if (!lease) return (
    <div className="p-6 text-center">
      <p className="text-3xl mb-3">📄</p>
      <p className="text-gray-500">Aucun bail actif</p>
    </div>
  )

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mon contrat de bail</h1>
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
        <div className="flex justify-between"><span className="text-gray-500">Bien</span><span className="font-medium">{lease.property?.name}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Adresse</span><span className="text-right max-w-[60%]">{lease.property?.address}, {lease.property?.city}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Loyer</span><span className="font-bold text-[#F97316]">{fmt(lease.rentAmount)}/mois</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Caution</span><span>{fmt(lease.deposit)}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Début</span><span>{new Date(lease.startDate).toLocaleDateString('fr-FR')}</span></div>
        {lease.endDate && <div className="flex justify-between"><span className="text-gray-500">Fin prévue</span><span>{new Date(lease.endDate).toLocaleDateString('fr-FR')}</span></div>}
        <div className="flex justify-between"><span className="text-gray-500">Paiement</span><span>Le {lease.paymentDay} du mois</span></div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Statut</span>
          <span className="text-xs px-3 py-1 rounded-full bg-green-100 text-green-700 font-medium">Actif</span>
        </div>
      </div>

      {lease.portalToken && (
        <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
          <p className="text-sm font-medium text-gray-700 mb-1">🔗 Lien de suivi public</p>
          <p className="text-xs text-gray-500 mb-2">Partagez ce lien avec votre propriétaire ou pour consulter votre contrat sans connexion.</p>
          <a href={`/portal/${lease.portalToken}`} target="_blank" rel="noreferrer" className="text-xs text-[#F97316] hover:underline break-all">
            {window.location.origin}/portal/{lease.portalToken}
          </a>
        </div>
      )}
    </div>
  )
}
