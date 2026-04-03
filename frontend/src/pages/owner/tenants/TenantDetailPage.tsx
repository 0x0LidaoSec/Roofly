import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, FileText, Phone, Mail, CreditCard, Star } from 'lucide-react'
import { useTenant, useDeleteTenant } from '../../../hooks/useTenants'
import { useCurrencyStore } from '../../../store/currencyStore'
import { currencyService } from '../../../services/currency.service'

const PAY_CFG: Record<string, { label: string; cls: string }> = {
  PAID: { label: 'Paye', cls: 'bg-emerald-50 text-emerald-700' },
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700' },
  LATE: { label: 'En retard', cls: 'bg-red-50 text-red-700' },
  FAILED: { label: 'Echoue', cls: 'bg-gray-100 text-gray-600' },
}
const RATING_LABELS: Record<string, string> = { UNRATED: 'Non evalue', GOOD: 'Bon', AVERAGE: 'Moyen', BAD: 'Mauvais' }

export default function TenantDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: tenant, isLoading } = useTenant(id!)
  const deleteTenant = useDeleteTenant()
  const currency = useCurrencyStore((s) => s.currency)
  const fmt = (n: number) => currencyService.format(n, currency)

  if (isLoading) return (
    <div className="p-6 lg:p-8 animate-pulse max-w-4xl mx-auto">
      <div className="h-6 bg-gray-100 rounded-lg w-48 mb-6" />
      <div className="h-48 bg-gray-100 rounded-2xl" />
    </div>
  )
  if (!tenant) return <div className="p-6 text-center py-20"><p className="text-gray-400 text-lg">Locataire introuvable</p></div>

  const activeLease = tenant.leases?.find((l) => l.status === 'ACTIVE')

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(-1)} className="mt-1 p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#1E3A5F]/8 text-[#1E3A5F] flex items-center justify-center text-lg font-bold">
                {tenant.firstName[0]}{tenant.lastName[0]}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{tenant.firstName} {tenant.lastName}</h1>
                <div className="flex items-center gap-3 text-sm text-gray-400 mt-0.5">
                  <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{tenant.phone}</span>
                  {tenant.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{tenant.email}</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/tenants/${tenant.id}/edit`} className="flex items-center gap-2 px-4 py-2.5 bg-[#1E3A5F] text-white text-sm font-semibold rounded-xl hover:bg-[#162d4a] transition-all shadow-sm">
            <Pencil className="w-4 h-4" /> Modifier
          </Link>
          <button
            onClick={() => { if (confirm('Supprimer ce locataire ?')) deleteTenant.mutate(tenant.id, { onSuccess: () => navigate('/tenants') }) }}
            className="flex items-center gap-2 px-4 py-2.5 border border-red-100 text-red-500 text-sm font-medium rounded-xl hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tenant.idType && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-4 h-4 text-gray-400" />
              <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Piece d'identite</p>
            </div>
            <p className="font-medium text-gray-900 text-sm">{tenant.idType} — {tenant.idNumber}</p>
          </div>
        )}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-gray-400" />
            <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase">Evaluation</p>
          </div>
          <p className="font-medium text-gray-900 text-sm">{RATING_LABELS[tenant.rating] ?? tenant.rating}</p>
        </div>
      </div>

      {tenant.notes && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2">Notes</p>
          <p className="text-sm text-gray-600 leading-relaxed">{tenant.notes}</p>
        </div>
      )}

      {/* Active lease */}
      {activeLease ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Bail actif</h2>
            <Link to={`/leases/${activeLease.id}`} className="text-xs text-[#1E3A5F] font-medium hover:underline">Voir le contrat</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div><p className="text-[10px] text-gray-400 tracking-wider uppercase mb-1">Bien</p><p className="font-medium">{activeLease.property?.name}</p></div>
            <div><p className="text-[10px] text-gray-400 tracking-wider uppercase mb-1">Loyer</p><p className="font-medium">{fmt(activeLease.rentAmount)}/mois</p></div>
            <div><p className="text-[10px] text-gray-400 tracking-wider uppercase mb-1">Debut</p><p>{new Date(activeLease.startDate).toLocaleDateString('fr-FR')}</p></div>
            <div><p className="text-[10px] text-gray-400 tracking-wider uppercase mb-1">Caution</p><p>{fmt(activeLease.deposit)}</p></div>
          </div>

          {activeLease.payments && activeLease.payments.length > 0 && (
            <div className="mt-5 pt-5 border-t border-gray-100">
              <p className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-3">Historique paiements</p>
              <div className="space-y-2">
                {activeLease.payments.slice(0, 5).map((p) => {
                  const pc = PAY_CFG[p.status]
                  return (
                    <div key={p.id} className="flex items-center justify-between text-sm py-1.5">
                      <span className="text-gray-600">{p.month}</span>
                      <span className="font-semibold">{fmt(p.amount)}</span>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold ${pc?.cls}`}>{pc?.label ?? p.status}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-gray-50 rounded-2xl p-8 text-center">
          <FileText className="w-8 h-8 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm mb-4">Aucun bail actif</p>
          <Link to={`/leases/new?tenantId=${tenant.id}`} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A5F] text-white text-sm font-semibold rounded-xl hover:bg-[#162d4a] transition-colors">
            <FileText className="w-4 h-4" /> Creer un bail
          </Link>
        </div>
      )}
    </div>
  )
}
