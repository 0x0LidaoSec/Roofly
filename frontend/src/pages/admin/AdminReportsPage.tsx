import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../../services/admin.service'

const STATUS_LABELS: Record<string, string> = { PENDING: 'En attente', REVIEWED: 'Examiné', RESOLVED: 'Résolu', DISMISSED: 'Rejeté' }
const STATUS_COLORS: Record<string, string> = { PENDING: 'bg-yellow-100 text-yellow-700', REVIEWED: 'bg-blue-100 text-blue-700', RESOLVED: 'bg-green-100 text-green-700', DISMISSED: 'bg-gray-100 text-gray-500' }
const TYPE_LABELS: Record<string, string> = { FRAUD: 'Arnaque', FAKE_LISTING: 'Fausse annonce', HARASSMENT: 'Harcèlement', INAPPROPRIATE_CONTENT: 'Contenu inapproprié', OTHER: 'Autre' }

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
    <div className="p-4 md:p-6 space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">Signalements</h1>

      {isLoading ? (
        <div className="space-y-2 animate-pulse">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}</div>
      ) : (
        <div className="space-y-3">
          {reports.map((r: {
            id: string; type: string; description: string; status: string; adminNote: string | null; createdAt: string;
            reporter?: { firstName: string; lastName: string }
          }) => (
            <div key={r.id} className={`bg-white rounded-xl shadow-sm p-4 border-l-4 ${r.status === 'PENDING' ? 'border-yellow-400' : 'border-gray-200'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-gray-700">{TYPE_LABELS[r.type] ?? r.type}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[r.status] ?? 'bg-gray-100'}`}>{STATUS_LABELS[r.status] ?? r.status}</span>
                  </div>
                  <p className="text-sm text-gray-600">{r.description}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Signalé par : {r.reporter ? `${r.reporter.firstName} ${r.reporter.lastName}` : '—'} · {new Date(r.createdAt).toLocaleDateString('fr-FR')}
                  </p>
                  {r.adminNote && <p className="text-xs text-blue-600 mt-1 italic">Note : {r.adminNote}</p>}
                </div>
                <button onClick={() => setSelected(selected === r.id ? null : r.id)} className="text-xs text-[#1E3A5F] hover:underline flex-shrink-0">
                  {selected === r.id ? 'Annuler' : 'Traiter'}
                </button>
              </div>

              {selected === r.id && (
                <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
                  <div className="flex gap-2">
                    <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm">
                      <option value="REVIEWED">Examiné</option>
                      <option value="RESOLVED">Résolu</option>
                      <option value="DISMISSED">Rejeté</option>
                    </select>
                  </div>
                  <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note admin (optionnel)" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" />
                  <button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending} className="px-4 py-2 bg-[#1F2937] text-white rounded-lg text-sm font-medium disabled:opacity-50">
                    {updateMutation.isPending ? 'Enregistrement...' : 'Confirmer'}
                  </button>
                </div>
              )}
            </div>
          ))}
          {reports.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl shadow-sm">
              <p className="text-3xl mb-2">✅</p>
              <p className="text-gray-400 text-sm">Aucun signalement en cours</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
