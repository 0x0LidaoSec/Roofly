import { useParams, useNavigate } from 'react-router-dom'
import { usePayment, useUpdatePaymentStatus, useDeletePayment } from '../../../hooks/usePayments'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_LABELS: Record<string, string> = { PAID: 'Payé', PENDING: 'En attente', LATE: 'En retard', FAILED: 'Échoué' }
const STATUS_COLORS: Record<string, string> = { PAID: 'bg-green-100 text-green-700', PENDING: 'bg-yellow-100 text-yellow-700', LATE: 'bg-red-100 text-red-700', FAILED: 'bg-gray-100 text-gray-600' }

export default function PaymentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: payment, isLoading } = usePayment(id!)
  const updateStatus = useUpdatePaymentStatus()
  const deletePayment = useDeletePayment()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return <div className="p-6 animate-pulse"><div className="h-8 bg-gray-100 rounded w-48 mb-4" /><div className="h-40 bg-gray-100 rounded-xl" /></div>
  if (!payment) return <div className="p-6 text-gray-500">Paiement introuvable</div>

  return (
    <div className="p-4 md:p-6 max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-600">←</button>
        <h1 className="text-xl font-bold text-gray-900">Paiement — {payment.month}</h1>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
        <div className="flex justify-between"><span className="text-gray-500">Locataire</span><span className="font-medium">{payment.tenant?.firstName} {payment.tenant?.lastName}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Bien</span><span className="font-medium">{payment.lease?.property?.name}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Montant</span><span className="text-xl font-bold">{fmt(payment.amount)}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Mois</span><span>{payment.month}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Échéance</span><span>{new Date(payment.dueDate).toLocaleDateString('fr-FR')}</span></div>
        {payment.paidAt && <div className="flex justify-between"><span className="text-gray-500">Payé le</span><span>{new Date(payment.paidAt).toLocaleDateString('fr-FR')}</span></div>}
        {payment.method && <div className="flex justify-between"><span className="text-gray-500">Mode</span><span>{payment.method.replace(/_/g, ' ')}</span></div>}
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Statut</span>
          <span className={`text-xs px-3 py-1 rounded-full font-medium ${STATUS_COLORS[payment.status]}`}>{STATUS_LABELS[payment.status]}</span>
        </div>
      </div>
      <div className="flex gap-3">
        {payment.status !== 'PAID' && (
          <button onClick={() => updateStatus.mutate({ id: payment.id, data: { status: 'PAID' } })} className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">✓ Marquer comme payé</button>
        )}
        <button onClick={() => { if (confirm('Supprimer ce paiement ?')) deletePayment.mutate(payment.id, { onSuccess: () => navigate('/payments') }) }} className="flex-1 py-2 border border-red-100 text-red-500 rounded-lg text-sm hover:bg-red-50 transition-colors">Supprimer</button>
      </div>
    </div>
  )
}
