import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Crown, Clock, Check, AlertCircle, Sparkles } from 'lucide-react'
import { adminService } from '../../services/admin.service'

interface Props {
  user: { id: string; firstName?: string; lastName?: string; email: string; plan: string }
  onClose: () => void
}

type Mode = 'permanent' | 'trial'

const PLANS = [
  { code: 'FREE', label: 'Free', desc: 'Gratuit, limité', color: 'from-gray-400 to-gray-500' },
  { code: 'STARTER', label: 'Starter', desc: '5 biens', color: 'from-blue-500 to-blue-600' },
  { code: 'PRO', label: 'Pro', desc: '25 biens + analytics', color: 'from-[#F97316] to-[#FB923C]' },
  { code: 'BUSINESS', label: 'Business', desc: 'Illimité + multi-agence', color: 'from-[#1E3A5F] to-[#D4AF37]' },
] as const

const PRESETS = [7, 14, 30, 90] as const

export function ManagePlanModal({ user, onClose }: Props) {
  const queryClient = useQueryClient()
  const [mode, setMode] = useState<Mode>('permanent')
  const [selectedPlan, setSelectedPlan] = useState(user.plan === 'FREE' ? 'PRO' : user.plan)
  const [days, setDays] = useState(14)
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const refetchAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-users'] })
    queryClient.invalidateQueries({ queryKey: ['admin-user', user.id] })
    queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
  }

  const permanentMutation = useMutation({
    mutationFn: () => adminService.updateUserPlan(user.id, selectedPlan, note || undefined),
    onSuccess: () => { refetchAll(); onClose() },
    onError: (e: Error) => setError(e.message || 'Erreur lors du changement de plan'),
  })

  const trialMutation = useMutation({
    mutationFn: () => adminService.activateTrial(user.id, {
      trialPlan: selectedPlan,
      trialDays: days,
      note: note || undefined,
      forceOverride: true,
    }),
    onSuccess: () => { refetchAll(); onClose() },
    onError: (e: Error) => setError(e.message || "Erreur lors de l'activation de l'essai"),
  })

  const isPending = permanentMutation.isPending || trialMutation.isPending

  const submit = () => {
    setError(null)
    if (mode === 'permanent') permanentMutation.mutate()
    else trialMutation.mutate()
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0D1B2E]/70 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/40">
        {/* Gradient header */}
        <div className="relative bg-gradient-to-br from-[#1E3A5F] via-[#2a5080] to-[#1E3A5F] p-6 text-white overflow-hidden">
          <div className="absolute -top-24 -right-24 w-56 h-56 rounded-full bg-[#D4AF37]/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full bg-[#F97316]/15 blur-3xl" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-all hover:rotate-90 duration-300"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D4AF37] to-[#F97316] flex items-center justify-center shadow-lg shadow-[#D4AF37]/30">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-semibold text-[#D4AF37] tracking-[0.2em] uppercase">Gestion du plan</span>
              </div>
              <h2 className="font-display text-2xl font-light truncate">{fullName}</h2>
              <p className="text-xs text-white/60 mt-0.5 truncate">{user.email}</p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-semibold tracking-wider uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Plan actuel : {user.plan}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5 max-h-[calc(100vh-220px)] overflow-y-auto">
          {/* Mode tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-2xl">
            <button
              onClick={() => setMode('permanent')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                mode === 'permanent'
                  ? 'bg-white text-[#1E3A5F] shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              Changement permanent
            </button>
            <button
              onClick={() => setMode('trial')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                mode === 'trial'
                  ? 'bg-white text-[#F97316] shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Plan temporaire
            </button>
          </div>

          {/* Plan selection */}
          <div>
            <label className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-3 block">
              Plan à attribuer
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {PLANS.map((p) => {
                const active = selectedPlan === p.code
                return (
                  <button
                    key={p.code}
                    onClick={() => setSelectedPlan(p.code)}
                    className={`group relative p-3.5 rounded-2xl border-2 transition-all text-left overflow-hidden ${
                      active
                        ? 'border-[#1E3A5F] shadow-md shadow-[#1E3A5F]/10'
                        : 'border-gray-100 hover:border-gray-300'
                    }`}
                  >
                    {active && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#1E3A5F] flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${p.color} mb-2 flex items-center justify-center shadow-sm`}>
                      <Sparkles className="w-3.5 h-3.5 text-white" />
                    </div>
                    <p className="font-semibold text-sm text-gray-900">{p.label}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{p.desc}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Duration — only in trial mode */}
          {mode === 'trial' && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-3 block">
                Durée de l'accès
              </label>
              <div className="flex gap-2 mb-3">
                {PRESETS.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDays(d)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      days === d
                        ? 'bg-[#F97316] text-white shadow-md shadow-[#F97316]/25'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {d}j
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 p-3.5 bg-[#F97316]/5 border border-[#F97316]/15 rounded-xl">
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Math.min(365, Number(e.target.value) || 1)))}
                  className="w-20 bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-semibold text-center focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 focus:border-[#F97316]"
                />
                <span className="text-xs text-gray-600">
                  jours d'accès <span className="font-semibold text-[#F97316]">{selectedPlan}</span> — expire le{' '}
                  <span className="font-semibold">
                    {new Date(Date.now() + days * 86400000).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </span>
              </div>
            </div>
          )}

          {/* Note */}
          <div>
            <label className="text-[10px] font-semibold text-gray-400 tracking-[0.15em] uppercase mb-2 block">
              Note administrative (optionnelle)
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Raison de ce changement…"
              rows={2}
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F] transition-all placeholder-gray-300 resize-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 border-t border-gray-100 bg-gray-50/50">
          <button
            onClick={onClose}
            disabled={isPending}
            className="flex-1 px-4 py-3 rounded-xl text-sm font-semibold text-gray-600 hover:bg-white border border-gray-200 transition-colors disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            onClick={submit}
            disabled={isPending || !selectedPlan}
            className={`flex-[2] flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${
              mode === 'permanent'
                ? 'bg-[#1E3A5F] hover:bg-[#162d4a] shadow-[#1E3A5F]/25'
                : 'bg-gradient-to-r from-[#F97316] to-[#FB923C] hover:shadow-[#F97316]/30 shadow-[#F97316]/20'
            }`}
          >
            {isPending ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : mode === 'permanent' ? (
              <>
                <Crown className="w-4 h-4" />
                Appliquer le plan {selectedPlan}
              </>
            ) : (
              <>
                <Clock className="w-4 h-4" />
                Accorder {days} jours de {selectedPlan}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
