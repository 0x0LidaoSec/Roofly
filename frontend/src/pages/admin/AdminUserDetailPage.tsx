import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Mail, Shield, MapPin, Calendar, Building2, Clock, X } from 'lucide-react'
import { adminService } from '../../services/admin.service'
import { currencyService } from '../../services/currency.service'

const PLANS = ['FREE', 'STARTER', 'PRO', 'BUSINESS']
const PLAN_CFG: Record<string, { cls: string }> = {
  FREE: { cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  STARTER: { cls: 'bg-blue-50 text-blue-700 border-blue-100' },
  PRO: { cls: 'bg-[#F97316]/10 text-[#F97316] border-[#F97316]/20' },
  BUSINESS: { cls: 'bg-[#1E3A5F] text-white border-[#1E3A5F]' },
}

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F2937]/15 focus:border-[#1F2937] transition-all'

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [showPlanModal, setShowPlanModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('')
  const [planNote, setPlanNote] = useState('')
  const [trialDays, setTrialDays] = useState('14')
  const [trialPlan, setTrialPlan] = useState('PRO')
  const [showTrialForm, setShowTrialForm] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-user', id],
    queryFn: () => adminService.getUserById(id!),
    enabled: !!id,
  })

  const planMutation = useMutation({
    mutationFn: () => adminService.updateUserPlan(id!, selectedPlan, planNote || undefined),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-user', id] }); setShowPlanModal(false) },
  })

  const trialMutation = useMutation({
    mutationFn: () => adminService.activateTrial(id!, { trialPlan, trialDays: Number(trialDays) }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-user', id] }); setShowTrialForm(false) },
  })

  const revokeTrialMutation = useMutation({
    mutationFn: () => adminService.revokeTrial(id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-user', id] }),
  })

  const toggleMutation = useMutation({
    mutationFn: () => adminService.toggleUserActive(id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-user', id] }),
  })

  if (isLoading) return (
    <div className="p-6 lg:p-8 animate-pulse max-w-2xl mx-auto space-y-4">
      <div className="h-6 bg-gray-100 rounded-lg w-32" />
      <div className="h-64 bg-gray-100 rounded-2xl" />
    </div>
  )

  const user = data?.user ?? data
  if (!user) return (
    <div className="p-6 text-center py-20">
      <p className="text-gray-400 text-lg">Utilisateur introuvable</p>
    </div>
  )

  const planCfg = PLAN_CFG[user.plan]

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button onClick={() => navigate(-1)} className="mt-1 p-2 rounded-xl border border-gray-200 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-bold text-gray-900">{user.firstName} {user.lastName}</h1>
            <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${user.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
              {user.isActive ? 'Actif' : 'Suspendu'}
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-0.5">{user.email}</p>
        </div>
      </div>

      {/* Profil */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Informations</h2>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Mail className="w-4 h-4" /> Email</span>
            <span className="font-medium text-gray-700">{user.email}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Shield className="w-4 h-4" /> Role</span>
            <span className="font-semibold text-gray-900">{user.role}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><Building2 className="w-4 h-4" /> Plan</span>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${planCfg?.cls ?? 'bg-gray-100'}`}>{user.plan}</span>
              <button onClick={() => { setSelectedPlan(user.plan); setShowPlanModal(true) }} className="text-xs text-[#F97316] hover:underline font-medium">Modifier</button>
            </div>
          </div>
          {user.trialEndsAt && (
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="flex items-center gap-2 text-gray-400"><Clock className="w-4 h-4" /> Essai jusqu'au</span>
              <span className="font-medium text-amber-600">{new Date(user.trialEndsAt).toLocaleDateString('fr-FR')}</span>
            </div>
          )}
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <span className="flex items-center gap-2 text-gray-400"><MapPin className="w-4 h-4" /> Pays</span>
            <span className="font-medium text-gray-700">{user.country ?? '—'}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-gray-400"><Calendar className="w-4 h-4" /> Inscrit le</span>
            <span className="font-medium text-gray-700">{new Date(user.createdAt).toLocaleDateString('fr-FR')}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Actions administrateur</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => toggleMutation.mutate()}
            disabled={toggleMutation.isPending}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border ${user.isActive ? 'border-red-100 text-red-600 hover:bg-red-50' : 'border-emerald-100 text-emerald-600 hover:bg-emerald-50'}`}
          >
            {user.isActive ? 'Suspendre le compte' : 'Reactiver le compte'}
          </button>
          <button onClick={() => setShowTrialForm(!showTrialForm)} className="px-4 py-2.5 border border-amber-100 text-amber-600 rounded-xl text-sm font-medium hover:bg-amber-50 transition-colors">
            Activer un essai
          </button>
          {user.trialEndsAt && (
            <button onClick={() => revokeTrialMutation.mutate()} className="px-4 py-2.5 border border-gray-200 text-gray-500 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
              Revoquer l'essai
            </button>
          )}
        </div>

        {showTrialForm && (
          <div className="border border-amber-100 bg-amber-50 rounded-2xl p-5 space-y-3">
            <p className="text-sm font-semibold text-gray-900">Activer un essai</p>
            <div className="grid grid-cols-2 gap-3">
              <select value={trialPlan} onChange={(e) => setTrialPlan(e.target.value)} className={inputClass}>
                {PLANS.filter((p) => p !== 'FREE').map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <input value={trialDays} onChange={(e) => setTrialDays(e.target.value)} type="number" placeholder="Jours" className={inputClass} />
            </div>
            <button onClick={() => trialMutation.mutate()} disabled={trialMutation.isPending} className="px-5 py-2.5 bg-[#F97316] text-white rounded-xl text-sm font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50">
              {trialMutation.isPending ? 'Activation...' : 'Activer'}
            </button>
          </div>
        )}
      </div>

      {/* Proprietes si owner */}
      {data?.properties?.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Biens ({data.properties.length})</h2>
          <div className="space-y-3 text-sm">
            {data.properties.map((p: { id: string; name: string; city: string; status: string; rentAmount: number; currency: string }) => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-gray-300" />
                  <span className="text-gray-700 font-medium">{p.name} · {p.city}</span>
                </div>
                <span className="font-semibold text-[#1E3A5F]">{currencyService.format(p.rentAmount, p.currency)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Plan modal */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Modifier le plan</h2>
              <button onClick={() => setShowPlanModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)} className={inputClass}>
              {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <input value={planNote} onChange={(e) => setPlanNote(e.target.value)} placeholder="Note (optionnel)" className={inputClass} />
            <div className="flex gap-2">
              <button onClick={() => planMutation.mutate()} disabled={planMutation.isPending} className="flex-1 py-2.5 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold disabled:opacity-50 hover:bg-[#162d4a] transition-colors">
                {planMutation.isPending ? 'Enregistrement...' : 'Confirmer'}
              </button>
              <button onClick={() => setShowPlanModal(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
