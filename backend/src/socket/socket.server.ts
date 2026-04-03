import { Server, Socket } from 'socket.io'

export function initSocketServer(io: Server): void {
  io.on('connection', (socket: Socket) => {
    const userId = socket.handshake.auth.userId as string | undefined

    if (userId) {
      // Chaque utilisateur rejoint sa room privée
      void socket.join(`user:${userId}`)
    }

    // Rejoindre une conversation
    socket.on('conversation:join', (conversationId: string) => {
      void socket.join(`conversation:${conversationId}`)
    })

    // Quitter une conversation
    socket.on('conversation:leave', (conversationId: string) => {
      void socket.leave(`conversation:${conversationId}`)
    })

    // Indicateur de frappe
    socket.on('user:typing', (data: { conversationId: string; isTyping: boolean }) => {
      socket.to(`conversation:${data.conversationId}`).emit('user:typing', {
        userId,
        isTyping: data.isTyping,
      })
    })

    // Statut en ligne
    if (userId) {
      io.emit('user:online', { userId })
    }

    socket.on('disconnect', () => {
      if (userId) {
        io.emit('user:offline', { userId })
      }
    })
  })
}
