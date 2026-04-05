import api from './api'

export interface Notification {
  id: string
  type: string
  channel: string
  userId: string
  isRead: boolean
  payload: Record<string, unknown> | null
  sentAt: string | null
  createdAt: string
}

export interface NotificationListResponse {
  notifications: Notification[]
  hasMore: boolean
  nextCursor: string | null
}

export const notificationService = {
  /**
   * Récupérer les notifications de l'utilisateur
   */
  getAll: (limit = 20, cursor?: string) =>
    api.get<NotificationListResponse>('/api/notifications', {
      params: { limit, ...(cursor ? { cursor } : {}) },
    }).then((r) => r.data),

  /**
   * Compter les notifications non lues
   */
  getUnreadCount: () =>
    api.get<{ count: number }>('/api/notifications/unread-count').then((r) => r.data),

  /**
   * Marquer une notification comme lue
   */
  markAsRead: (id: string) =>
    api.patch(`/api/notifications/${id}/read`).then((r) => r.data),

  /**
   * Marquer toutes les notifications comme lues
   */
  markAllAsRead: () =>
    api.post('/api/notifications/read-all').then((r) => r.data),
}
