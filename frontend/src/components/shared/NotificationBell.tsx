import { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell, Check, CreditCard, MessageSquare, AlertTriangle, Clock, X } from 'lucide-react'
import { notificationService, type Notification } from '../../services/notification.service'
import { cn } from '../../lib/utils'

const ICON_MAP: Record<string, React.ElementType> = {
  PAYMENT_RECEIVED: CreditCard,
  NEW_MESSAGE: MessageSquare,
  REPORT_SUBMITTED: AlertTriangle,
  REMINDER_3: Clock,
  OVERDUE_1: AlertTriangle,
  OVERDUE_7: AlertTriangle,
  TRIAL_STARTED: Clock,
  TRIAL_ENDING: Clock,
}

const LABEL_MAP: Record<string, string> = {
  PAYMENT_RECEIVED: 'Paiement reçu',
  NEW_MESSAGE: 'Nouveau message',
  REPORT_SUBMITTED: 'Signalement',
  REMINDER_3: 'Rappel de paiement',
  OVERDUE_1: 'Paiement en retard',
  OVERDUE_7: 'Paiement en retard',
  TRIAL_STARTED: 'Essai démarré',
  TRIAL_ENDING: 'Essai bientôt terminé',
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return "à l'instant"
  if (mins < 60) return `il y a ${mins}min`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `il y a ${hours}h`
  const days = Math.floor(hours / 24)
  return `il y a ${days}j`
}

function NotificationItem({ notification, onRead }: { notification: Notification; onRead: () => void }) {
  const Icon = ICON_MAP[notification.type] ?? Bell
  const label = LABEL_MAP[notification.type] ?? notification.type
  const payload = notification.payload as Record<string, string> | null

  return (
    <div
      className={cn(
        'flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-50 last:border-0',
        !notification.isRead && 'bg-blue-50/30',
      )}
      onClick={onRead}
    >
      <div className={cn(
        'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
        notification.type === 'PAYMENT_RECEIVED' ? 'bg-emerald-50 text-emerald-600' :
        notification.type.includes('OVERDUE') ? 'bg-red-50 text-red-500' :
        'bg-blue-50 text-blue-600',
      )}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn('text-sm', notification.isRead ? 'text-gray-600' : 'text-gray-900 font-medium')}>
          {label}
        </p>
        {payload?.tenantName && (
          <p className="text-xs text-gray-400 mt-0.5 truncate">
            {payload.tenantName} — {payload.propertyName}
          </p>
        )}
        {payload?.amount && (
          <p className="text-xs text-gray-500 mt-0.5 font-medium">
            {Number(payload.amount).toLocaleString('fr-FR')} {payload.currency}
          </p>
        )}
        <p className="text-[10px] text-gray-300 mt-1">{timeAgo(notification.createdAt)}</p>
      </div>
      {!notification.isRead && (
        <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-2" />
      )}
    </div>
  )
}

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()

  const { data: countData } = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: notificationService.getUnreadCount,
    refetchInterval: 30_000,
  })

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationService.getAll(15),
    enabled: open,
  })

  const markRead = useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] })
    },
  })

  const markAllRead = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] })
    },
  })

  // Fermer le dropdown au clic extérieur
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    if (open) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  const unreadCount = countData?.count ?? 0
  const notifications = notifData?.notifications ?? []

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 text-gray-500" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Notifications</h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={() => markAllRead.mutate()}
                  className="text-[10px] font-medium text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1"
                >
                  <Check className="w-3 h-3" /> Tout lire
                </button>
              )}
              <button onClick={() => setOpen(false)} className="text-gray-300 hover:text-gray-500 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-12 text-center">
                <Bell className="w-8 h-8 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Aucune notification</p>
              </div>
            ) : (
              notifications.map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  onRead={() => { if (!n.isRead) markRead.mutate(n.id) }}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
