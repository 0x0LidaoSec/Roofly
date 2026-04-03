import { Server } from 'socket.io'

// Émet un nouveau message à tous les participants d'une conversation
export function emitNewMessage(
  io: Server,
  conversationId: string,
  message: {
    id: string
    content: string
    senderId: string
    receiverId: string
    conversationId: string
    createdAt: Date
    attachmentUrl: string | null
  },
): void {
  io.to(`conversation:${conversationId}`).emit('message:new', message)
  // Notifier aussi la room privée du destinataire (badge non lus)
  io.to(`user:${message.receiverId}`).emit('message:new', message)
}

// Émet la confirmation de lecture
export function emitMessageRead(
  io: Server,
  conversationId: string,
  messageId: string,
  userId: string,
): void {
  io.to(`conversation:${conversationId}`).emit('message:read', { messageId, userId })
}
