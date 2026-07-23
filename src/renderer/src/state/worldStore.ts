import { create } from 'zustand'
import type { ChunkPlacement, HexData, LocationData, PathSegmentData, World } from '../../../shared/types'
import { useProjectStore } from './projectStore'

interface WorldState {
  chunks: ChunkPlacement[]
  hexes: HexData[]
  locations: LocationData[]
  paths: PathSegmentData[]

  load: (world: World) => void
  reset: () => void

  setChunk: (cx: number, cy: number, file: string) => void
  setChunks: (placements: ChunkPlacement[]) => void
  removeChunk: (cx: number, cy: number) => void
  setChunkColor: (cx: number, cy: number, color: string | null) => void

  setHexRef: (q: number, r: number, tableId: string, recordId: string | null) => void
  getHex: (q: number, r: number) => HexData | undefined
  removeHex: (q: number, r: number) => void
}

function touch(): void {
  useProjectStore.getState().markDirty()
}

export const useWorldStore = create<WorldState>((set, get) => ({
  chunks: [],
  hexes: [],
  locations: [],
  paths: [],

  load: (world) =>
    set({ chunks: world.chunks, hexes: world.hexes, locations: world.locations, paths: world.paths }),
  reset: () => set({ chunks: [], hexes: [], locations: [], paths: [] }),

  setChunk: (cx, cy, file) => {
    set((s) => {
      const existing = s.chunks.find((c) => c.cx === cx && c.cy === cy)
      return {
        chunks: [
          ...s.chunks.filter((c) => !(c.cx === cx && c.cy === cy)),
          { cx, cy, file, color: existing?.color ?? null }
        ]
      }
    })
    touch()
  },

  setChunks: (placements) => {
    set((s) => {
      const merged = placements.map((p) => {
        const existing = s.chunks.find((c) => c.cx === p.cx && c.cy === p.cy)
        return { ...p, color: p.color ?? existing?.color ?? null }
      })
      return {
        chunks: [
          ...s.chunks.filter((c) => !merged.some((p) => p.cx === c.cx && p.cy === c.cy)),
          ...merged
        ]
      }
    })
    touch()
  },

  removeChunk: (cx, cy) => {
    set((s) => ({ chunks: s.chunks.filter((c) => !(c.cx === cx && c.cy === cy)) }))
    touch()
  },

  setChunkColor: (cx, cy, color) => {
    set((s) => ({
      chunks: s.chunks.map((c) => (c.cx === cx && c.cy === cy ? { ...c, color } : c))
    }))
    touch()
  },

  setHexRef: (q, r, tableId, recordId) => {
    set((s) => {
      const existing = s.hexes.find((h) => h.q === q && h.r === r)
      if (existing) {
        return {
          hexes: s.hexes.map((h) =>
            h.q === q && h.r === r ? { ...h, refs: { ...h.refs, [tableId]: recordId } } : h
          )
        }
      }
      return {
        hexes: [...s.hexes, { q, r, refs: { [tableId]: recordId } }]
      }
    })
    touch()
  },

  getHex: (q, r) => get().hexes.find((h) => h.q === q && h.r === r),

  removeHex: (q, r) => {
    set((s) => ({ hexes: s.hexes.filter((h) => !(h.q === q && h.r === r)) }))
    touch()
  }
}))
