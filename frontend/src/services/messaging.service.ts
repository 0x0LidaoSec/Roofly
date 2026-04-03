import api from './api'
import type { Conversation, Message } from '../types'

export const messagingService = {
  getConversations: () => api.get<Conversation[]>('/messages/conversations').then((r) => r.data),
  getMessages: (conversationId: string) =>
    api.get<Message[]>(`/messages/conversations/${conversationId}`).then((r) => r.data),
  createConversation: (data: { receiverId: string; initialMessage: string; propertyId?: string }) =>
    api.post<{ conversationId: string }>('/messages/conversations', data).then((r) => r.data),
  sendMessage: (conversationId: string, content: string) =>
    api.post<Message>(`/messages/conversations/${conversationId}/messages`, { content }).then((r) => r.data),
  getOrCreateConversation: async (receiverId: string, initialMessage?: string) => {
    const conversations = await api.get<Conversation[]>('/messages/conversations').then((r) => r.data)
    const existing = conversations.find((c) => c.participants?.some((p: { id: string }) => p.id === receiverId))
    if (existing) return existing
    const { conversationId } = await api
      .post<{ conversationId: string }>('/messages/conversations', {
        receiverId,
        initialMessage: initialMessage ?? 'Bonjour, je suis intéressé(e) par votre bien.',
      })
      .then((r) => r.data)
    return { id: conversationId } as Conversation
  },
}
