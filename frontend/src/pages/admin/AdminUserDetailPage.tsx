import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service'
import { currencyService } from '../../services/currency.service'

const PLANS = ['FREE', 'STARTER', 'PRO', 'BUSINESS']
const PLAN_COLORS: Record<string, string> = { FREE: 'bg-gray-100 text-gray-600', STARTER: 'bg-blue-100 text-blue-700', PRO: 'bg-orange-100 text-[#F97316]', BUSINESS: 'bg-[#1E3A5F] text-white' }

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

  if (isLoading) return <div className="p-6 animate-pulse"><div className="h-48 bg-gray-100 rounded-xl" /></div>

  const user = data?.user ?? data
  if (!user) return <div className="p-6 text-center text-gray-500">Utilisateur introuvable</div>

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-5">
      <button onClick={() => navigate(-1)} className="text-sm text-gray-400 hover:text-gray-700 flex items-center gap-1">← Retour</button>

      {/* Profil */}
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{user.firstName} {user.lastName}</h1>
          <span className={`text-xs px-2 py-1 rounded-full ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {user.isActive ? 'Actif' : 'Suspendu'}
          </span>
        </div>
        <div className="flex justify-between"><span className="text-gray-500">Email</span><span>{user.email}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Rôle</span><span>{user.role}</span></div>
        <div className="flex justify-between items-center">
          <span className="text-gray-500">Plan</span>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${PLAN_COLORS[user.plan] ?? 'bg-gray-100'}`}>{user.plan}</span>
            <button onClick={() => { setSelectedPlan(user.plan); setShowPlanModal(true) }} className="text-xs text-[#F97316] hover:underline">Modifier</button>
          </div>
        </div>
        {user.trialEndsAt && (
          <div className="flex justify-between">
            <span className="text-gray-500">Essai jusqu'au</span>
            <span className="text-yellow-600 font-medium">{new Date(user.trialEndsAt).toLocaleDateString('fr-FR')}</span>
          </div>
        )}
        <div className="flex justify-between"><span className="text-gray-500">Pays</span><span>{user.country ?? '—'}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Inscrit le</span><span>{new Date(user.createdAt).toLocaleDateString('fr-FR')}</span></div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-xl shadow-sm p-5 space-y-3">
        <h2 className="font-semibold text-gray-900">Actions administrateur</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => toggleMutation.mutate()}
            disabled={toggleMutation.isPending}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${user.isActive ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
          >
            {user.isActive ? 'Suspendre le compte' : 'Réactiver le compte'}
          </button>
          <button onClick={() => setShowTrialForm(!showTrialForm)} className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium hover:bg-yellow-200 transition-colors">
            Activer un essai
          </button>
          {user.trialEndsAt && (
            <button onClick={() => revokeTrialMutation.mutate()} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
              Révoquer l'essai
            </button>
          )}
        </div>

        {showTrialForm && (
          <div className="border border-yellow-200 bg-yellow-50 rounded-xl p-4 space-y-3">
            <p className="text-sm font-medium text-gray-700">Activer un essai</p>
            <div className="grid grid-cols-2 gap-3">
              <select value={trialPlan} onChange={(e) => setTrialPlan(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm">
                {PLANS.filter((p) => p !== 'FREE').map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <input value={trialDays} onChange={(e) => setTrialDays(e.target.value)} type="number" placeholder="Jours" className="border border-gray-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <button onClick={() => trialMutation.mutate()} disabled={trialMutation.isPending} className="px-4 py-2 bg-[#F97316] text-white rounded-lg text-sm font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50">
              {trialMutation.isPending ? 'Activation...' : 'Activer'}
            </button>
          </div>
        )}
      </div>

      {/* Propriétés si owner */}
      {data?.properties?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Biens ({data.properties.length})</h2>
          <div className="space-y-2 text-sm">
            {data.properties.map((p: { id: string; name: string; city: string; status: string; rentAmount: number; currency: string }) => (
              <div key={p.id} className="flex justify-between items-center">
                <span className="text-gray-700">{p.name} · {p.city}</span>
                <span className="font-medium text-[#1E3A5F]">{currencyService.format(p.rentAmount, p.currency)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Plan modal */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full space-y-4">
            <h2 className="text-lg font-bold text-gray-900">Modifier le plan</h2>
            <select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
              {PLANS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <input value={planNote} onChange={(e) => setPlanNote(e.target.value)} placeholder="Note (optionnel)" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <button onClick={() => planMutation.mutate()} disabled={planMutation.isPending} className="flex-1 py-2.5 bg-[#1E3A5F] text-white rounded-xl text-sm font-semibold disabled:opacity-50">
                {planMutation.isPending ? 'Enregistrement...' : 'Confirmer'}
              </button>
              <button onClick={() => setShowPlanModal(false)} className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium">Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
