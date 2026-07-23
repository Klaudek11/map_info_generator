import { create } from 'zustand'
import type { ProjectMeta } from '../../../shared/types'

interface ProjectState {
  path: string | null
  meta: ProjectMeta | null
  dirty: boolean
  lastSavedAt: string | null
  load: (path: string, meta: ProjectMeta) => void
  close: () => void
  updateMeta: (patch: Partial<ProjectMeta>) => void
  markDirty: () => void
  markSaved: (updatedAt: string) => void
}

export const useProjectStore = create<ProjectState>((set) => ({
  path: null,
  meta: null,
  dirty: false,
  lastSavedAt: null,
  load: (path, meta) => set({ path, meta, dirty: false, lastSavedAt: meta.updatedAt }),
  close: () => set({ path: null, meta: null, dirty: false, lastSavedAt: null }),
  updateMeta: (patch) =>
    set((s) => ({ meta: s.meta ? { ...s.meta, ...patch } : s.meta, dirty: true })),
  markDirty: () => set({ dirty: true }),
  markSaved: (updatedAt) => set({ dirty: false, lastSavedAt: updatedAt })
}))
