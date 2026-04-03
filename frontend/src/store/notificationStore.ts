import { create } from 'zustand'

interface NotificationState {
  unreadMessages: number
  unreadNotifications: number
  setUnreadMessages: (count: number) => void
  incrementUnreadMessages: () => void
  resetUnreadMessages: () => void
  setUnreadNotifications: (count: number) => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  unreadMessages: 0,
  unreadNotifications: 0,

  setUnreadMessages: (count) => set({ unreadMessages: count }),
  incrementUnreadMessages: () =>
    set((state) => ({ unreadMessages: state.unreadMessages + 1 })),
  resetUnreadMessages: () => set({ unreadMessages: 0 }),
  setUnreadNotifications: (count) => set({ unreadNotifications: count }),
}))
