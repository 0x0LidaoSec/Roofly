import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, Trash2, Banknote, Calendar, CreditCard, User } from 'lucide-react'
import { usePayment, useUpdatePaymentStatus, useDeletePayment } from '../../../hooks/usePayments'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Paye', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700 border-red-100' },
  FAILED: { label: 'Echoue', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}

export default function PaymentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: payment, isLoading } = usePayment(id!)
  const updateStatus = useUpdatePaymentStatus()
  const deletePayment = useDeletePayment()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return (
    <div className="p-6 lg:p-8 animate-pulse max-w-xl mx-auto space-y-4">
      <div className="h-6 bg-gray-100 rounded-lg w-48" />
      <div className="h-48 bg-gray-100 rounded-2xl" />
    </div>
  )
  if (!payment) return <div className="p-6 text-center py-20"><p className="text-gray-400 text-lg">Paiement introuvable</p></div>

  const cfg = STATUS_CFG[payment.status]

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(-1)} className="mt-1 p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Paiement — {payment.month}</h1>
            <p className="text-sm text-gray-400 mt-0.5">{payment.tenant?.firstName} {payment.tenant?.lastName}</p>
          </div>
        </div>
        <span className={`text-[10px] px-3 py-1.5 rounded-full font-semibold border ${cfg?.cls}`}>{cfg?.label}</span>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6">
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><User className="w-4 h-4" /> Locataire</span>
            <span className="font-medium text-gray-900">{payment.tenant?.firstName} {payment.tenant?.lastName}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Banknote className="w-4 h-4" /> Bien</span>
            <span className="font-medium text-gray-700">{payment.lease?.property?.name}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><CreditCard className="w-4 h-4" /> Montant</span>
            <span className="text-xl font-bold text-gray-900">{fmt(payment.amount)}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> Mois</span>
            <span className="font-medium text-gray-700">{payment.month}</span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> Echeance</span>
            <span className="text-gray-700">{new Date(payment.dueDate).toLocaleDateString('fr-FR')}</span>
          </div>
          {payment.paidAt && (
            <div className="flex items-center justify-between py-2.5 border-b border-gray-50">
              <span className="flex items-center gap-2 text-gray-400"><Check className="w-4 h-4" /> Paye le</span>
              <span className="text-emerald-600 font-medium">{new Date(payment.paidAt).toLocaleDateString('fr-FR')}</span>
            </div>
          )}
          {payment.method && (
            <div className="flex items-center justify-between py-2.5">
              <span className="text-gray-400">Mode</span>
              <span className="text-gray-700">{payment.method.replace(/_/g, ' ')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {payment.status !== 'PAID' && (
          <button onClick={() => updateStatus.mutate({ id: payment.id, data: { status: 'PAID' } })} className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm">
            <Check className="w-4 h-4" /> Marquer comme paye
          </button>
        )}
        <button onClick={() => { if (confirm('Supprimer ce paiement ?')) deletePayment.mutate(payment.id, { onSuccess: () => navigate('/payments') }) }} className="flex items-center justify-center gap-2 w-full px-4 py-3 border border-red-100 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors">
          <Trash2 className="w-4 h-4" /> Supprimer
        </button>
      </div>
    </div>
  )
}
