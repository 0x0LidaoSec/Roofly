import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { usePayments, useUpdatePaymentStatus, useCreatePayment } from '../../../hooks/usePayments'
import { useLeases } from '../../../hooks/useLeases'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const STATUS_LABELS: Record<string, string> = { PAID: 'Payé', PENDING: 'En attente', LATE: 'En retard', FAILED: 'Échoué' }
const STATUS_COLORS: Record<string, string> = {
  PAID: 'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  LATE: 'bg-red-100 text-red-700',
  FAILED: 'bg-gray-100 text-gray-600',
}

export default function PaymentsPage() {
  const [searchParams] = useSearchParams()
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') ?? '')
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState({ leaseId: '', amount: '', month: '', dueDate: '', method: 'CASH' })

  const { data: payments = [], isLoading } = usePayments(statusFilter ? { status: statusFilter } : undefined)
  const updateStatus = useUpdatePaymentStatus()
  const createPayment = useCreatePayment()
  const { data: leases = [] } = useLeases()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  const activeLeases = leases.filter((l) => l.status === 'ACTIVE')

  const handleAdd = async () => {
    const lease = leases.find((l) => l.id === form.leaseId)
    if (!lease) return
    try {
      await createPayment.mutateAsync({
        leaseId: form.leaseId,
        tenantId: lease.tenantId,
        amount: Number(form.amount),
        month: form.month,
        dueDate: new Date(form.dueDate).toISOString(),
        method: form.method as 'CASH',
      })
      setShowAddForm(false)
      setForm({ leaseId: '', amount: '', month: '', dueDate: '', method: 'CASH' })
    } catch { alert('Erreur lors de l\'enregistrement') }
  }

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paiements</h1>
          <p className="text-sm text-gray-500">{payments.length} entrée{payments.length > 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} className="px-4 py-2 bg-[#1E3A5F] text-white text-sm rounded-lg hover:bg-[#162d4a] transition-colors">
          + Enregistrer un paiement
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 border border-blue-100">
          <h3 className="font-semibold text-gray-900">Nouveau paiement</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Contrat *</label>
              <select value={form.leaseId} onChange={(e) => { const l = leases.find((x) => x.id === e.target.value); setForm((f) => ({ ...f, leaseId: e.target.value, amount: l ? String(l.rentAmount) : '' })) }} className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]">
                <option value="">Sélectionner</option>
                {activeLeases.map((l) => <option key={l.id} value={l.id}>{l.property?.name} — {l.tenant?.firstName} {l.tenant?.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Mois *</label>
              <input type="month" value={form.month} onChange={(e) => setForm((f) => ({ ...f, month: e.target.value }))} className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Montant *</label>
              <input type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Échéance *</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))} className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Mode</label>
              <select value={form.method} onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))} className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]">
                {['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER'].map((m) => <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowAddForm(false)} className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Annuler</button>
            <button onClick={handleAdd} disabled={!form.leaseId || !form.month || !form.amount || !form.dueDate || createPayment.isPending} className="px-3 py-1.5 text-sm bg-[#1E3A5F] text-white rounded-lg hover:bg-[#162d4a] disabled:opacity-60">
              {createPayment.isPending ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {([['', 'Tous'], ['PENDING', 'En attente'], ['PAID', 'Payés'], ['LATE', 'En retard']] as [string, string][]).map(([val, label]) => (
          <button key={val} onClick={() => setStatusFilter(val)} className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${statusFilter === val ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{label}</button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}</div>
      ) : payments.length === 0 ? (
        <div className="text-center py-16"><p className="text-4xl mb-3">💰</p><p className="text-gray-500">Aucun paiement</p></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Locataire</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Bien</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Mois</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Montant</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Statut</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{p.tenant?.firstName} {p.tenant?.lastName}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-xs text-gray-500">{p.lease?.property?.name}</td>
                  <td className="px-4 py-3 text-gray-600">{p.month}</td>
                  <td className="px-4 py-3 font-semibold">{fmt(p.amount)}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[p.status]}`}>{STATUS_LABELS[p.status]}</span></td>
                  <td className="px-4 py-3 text-right">
                    {p.status !== 'PAID' ? (
                      <button onClick={() => updateStatus.mutate({ id: p.id, data: { status: 'PAID' } })} className="text-xs px-2 py-1 rounded bg-green-600 text-white hover:bg-green-700">✓ Payé</button>
                    ) : (
                      <Link to={`/payments/${p.id}`} className="text-xs text-gray-400 hover:underline">Détail</Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
