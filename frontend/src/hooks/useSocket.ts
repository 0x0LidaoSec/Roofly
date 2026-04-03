import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '../store/authStore'
import { useNotificationStore } from '../store/notificationStore'
import { useQueryClient } from '@tanstack/react-query'

let socketInstance: Socket | null = null

export function useSocket() {
  const user = useAuthStore((state) => state.user)
  const incrementUnread = useNotificationStore((state) => state.incrementUnreadMessages)
  const queryClient = useQueryClient()
  const initialized = useRef(false)

  useEffect(() => {
    if (!user || initialized.current) return
    initialized.current = true

    socketInstance = io(import.meta.env.VITE_API_URL as string, {
      withCredentials: true,
      auth: { userId: user.id },
    })

    // Nouveau message reçu
    socketInstance.on('message:new', (message: { conversationId: string; senderId: string }) => {
      // Invalider les queries pour forcer le rechargement
      void queryClient.invalidateQueries({ queryKey: ['conversations'] })
      void queryClient.invalidateQueries({ queryKey: ['messages', message.conversationId] })
      // Incrémenter le badge si l'expéditeur n'est pas l'utilisateur courant
      if (message.senderId !== user.id) {
        incrementUnread()
      }
    })

    return () => {
      socketInstance?.disconnect()
      socketInstance = null
      initialized.current = false
    }
  }, [user, queryClient, incrementUnread])

  return socketInstance
}

export function getSocket(): Socket | null {
  return socketInstance
}
