import { create } from 'zustand'

export type SheetId = 'mood-success' | 'journal-delete' | 'data-delete' | null

interface UiState {
  sheet: SheetId
  toast: string | null
  successMood: string | null
  openSheet: (sheet: SheetId) => void
  closeSheet: () => void
  showToast: (message: string) => void
  clearToast: () => void
  setSuccessMood: (label: string | null) => void
}

export const useUiStore = create<UiState>((set) => ({
  sheet: null,
  toast: null,
  successMood: null,
  openSheet: (sheet) => set({ sheet }),
  closeSheet: () => set({ sheet: null }),
  showToast: (message) => set({ toast: message }),
  clearToast: () => set({ toast: null }),
  setSuccessMood: (label) => set({ successMood: label }),
}))
