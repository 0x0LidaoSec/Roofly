import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { adminService } from '../../services/admin.service'

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'En attente', cls: 'bg-amber-50 text-amber-700 border-amber-100' },
  REVIEWED: { label: 'Examine', cls: 'bg-blue-50 text-blue-700 border-blue-100' },
  RESOLVED: { label: 'Resolu', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  DISMISSED: { label: 'Rejete', cls: 'bg-gray-100 text-gray-600 border-gray-200' },
}
const TYPE_LABELS: Record<string, string> = { FRAUD: 'Arnaque', FAKE_LISTING: 'Fausse annonce', HARASSMENT: 'Harcelement', INAPPROPRIATE_CONTENT: 'Contenu inapproprie', OTHER: 'Autre' }

const inputClass = 'w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F2937]/15 focus:border-[#1F2937] transition-all'

export default function AdminReportsPage() {
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState<string | null>(null)
  const [newStatus, setNewStatus] = useState('REVIEWED')
  const [note, setNote] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: adminService.getAllReports,
  })

  const updateMutation = useMutation({
    mutationFn: () => adminService.updateReport(selected!, { status: newStatus, adminNote: note || undefined }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-reports'] }); setSelected(null); setNote('') },
  })

  const reports = data?.reports ?? data ?? []

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Signalements</h1>
        <p className="text-sm text-gray-500 mt-0.5">{reports.length} signalement{reports.length > 1 ? 's' : ''}</p>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-100 rounded-2xl" />)}</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <p className="text-gray-500 text-lg font-medium">Aucun signalement en cours</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r: {
            id: string; type: string; description: string; status: string; adminNote: string | null; createdAt: string;
            reporter?: { firstName: string; lastName: string }
          }) => {
            const cfg = STATUS_CFG[r.status]
            const isPending = r.status === 'PENDING'
            return (
              <div key={r.id} className={`bg-white rounded-2xl shadow-sm border ${isPending ? 'border-amber-100' : 'border-gray-100'} p-5`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {isPending && <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />}
                      <span className="text-xs font-semibold text-gray-700">{TYPE_LABELS[r.type] ?? r.type}</span>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${cfg?.cls}`}>{cfg?.label ?? r.status}</span>
                    </div>
                    <p className="text-sm text-gray-600">{r.description}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      Signale par : {r.reporter ? `${r.reporter.firstName} ${r.reporter.lastName}` : '—'} · {new Date(r.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                    {r.adminNote && <p className="text-xs text-blue-600 mt-1.5 italic">Note : {r.adminNote}</p>}
                  </div>
                  <button onClick={() => setSelected(selected === r.id ? null : r.id)} className="text-xs px-3 py-1.5 rounded-lg font-medium transition-colors border border-gray-200 text-gray-500 hover:bg-gray-50 flex-shrink-0">
                    {selected === r.id ? 'Annuler' : 'Traiter'}
                  </button>
                </div>

                {selected === r.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                    <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className={inputClass}>
                      <option value="REVIEWED">Examine</option>
                      <option value="RESOLVED">Resolu</option>
                      <option value="DISMISSED">Rejete</option>
                    </select>
                    <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note admin (optionnel)" className={inputClass} />
                    <button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending} className="px-5 py-2.5 bg-[#1F2937] text-white rounded-xl text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors">
                      {updateMutation.isPending ? 'Enregistrement...' : 'Confirmer'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
