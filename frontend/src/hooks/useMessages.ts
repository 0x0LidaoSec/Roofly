import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { messagingService } from '../services/messaging.service'

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: messagingService.getConversations,
    refetchInterval: 10000, // rafraîchissement toutes les 10s
  })
}

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => messagingService.getMessages(conversationId),
    enabled: !!conversationId,
    refetchInterval: 5000,
  })
}

export function useCreateConversation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { receiverId: string; initialMessage: string; propertyId?: string }) =>
      messagingService.createConversation(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['conversations'] }),
  })
}

export function useSendMessage() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ conversationId, content }: { conversationId: string; content: string; attachmentUrl?: string }) =>
      messagingService.sendMessage(conversationId, content),
    onSuccess: (_data, { conversationId }) => {
      qc.invalidateQueries({ queryKey: ['messages', conversationId] })
      qc.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}
