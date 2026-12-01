import { create } from 'zustand'

export interface Toast {
  id: number
  tone: 'success' | 'error' | 'info'
  message: string
}

interface ToastState {
  toasts: Toast[]
  push(tone: Toast['tone'], message: string): void
  dismiss(id: number): void
}

let seq = 0

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  push(tone, message) {
    const id = ++seq
    // Keep at most 3 on screen so they never bury the page.
    set({ toasts: [...get().toasts, { id, tone, message }].slice(-3) })
    setTimeout(() => get().dismiss(id), 3500)
  },
  dismiss(id) {
    set({ toasts: get().toasts.filter((t) => t.id !== id) })
  },
}))

export const toast = {
  success: (m: string) => useToastStore.getState().push('success', m),
  error: (m: string) => useToastStore.getState().push('error', m),
  info: (m: string) => useToastStore.getState().push('info', m),
}
