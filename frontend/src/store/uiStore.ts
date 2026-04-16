import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
}

// Sidebar fermé par défaut en mobile (<md) pour éviter de cacher le contenu
const initialSidebarOpen = typeof window === 'undefined' ? true : window.innerWidth >= 768

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: initialSidebarOpen,

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}))
