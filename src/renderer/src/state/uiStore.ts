import { create } from 'zustand'

interface UiState {
  selectedHex: { q: number; r: number } | null
  activeTab: 'map' | 'dataTables' | 'chunks'
  camera: { x: number; y: number; zoom: number }

  selectHex: (hex: { q: number; r: number } | null) => void
  setActiveTab: (tab: UiState['activeTab']) => void
  setCamera: (patch: Partial<UiState['camera']>) => void
}

export const useUiStore = create<UiState>((set) => ({
  selectedHex: null,
  activeTab: 'map',
  camera: { x: 0, y: 0, zoom: 1 },

  selectHex: (hex) => set({ selectedHex: hex }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setCamera: (patch) => set((s) => ({ camera: { ...s.camera, ...patch } }))
}))
