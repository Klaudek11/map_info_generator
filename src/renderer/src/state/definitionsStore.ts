import { create } from 'zustand'
import type { ColumnDef, ColumnType, Definitions, RecordRow, TableDef } from '../../../shared/types'
import { useProjectStore } from './projectStore'

interface DefinitionsState {
  tables: TableDef[]
  load: (definitions: Definitions) => void
  reset: () => void

  addTable: (name: string) => string
  renameTable: (tableId: string, name: string) => void
  deleteTable: (tableId: string) => void

  addColumn: (tableId: string, name: string, type: ColumnType, enumOptions?: string[]) => void
  updateColumn: (tableId: string, columnId: string, patch: Partial<ColumnDef>) => void
  deleteColumn: (tableId: string, columnId: string) => void

  addRecord: (tableId: string) => string
  updateRecord: (tableId: string, recordId: string, columnId: string, value: RecordRow['values'][string]) => void
  deleteRecord: (tableId: string, recordId: string) => void
}

function newId(): string {
  return crypto.randomUUID()
}

function touch(): void {
  useProjectStore.getState().markDirty()
}

export const useDefinitionsStore = create<DefinitionsState>((set) => ({
  tables: [],

  load: (definitions) => set({ tables: definitions.tables }),
  reset: () => set({ tables: [] }),

  addTable: (name) => {
    const id = newId()
    set((s) => ({
      tables: [...s.tables, { id, name, columns: [], records: [] }]
    }))
    touch()
    return id
  },

  renameTable: (tableId, name) => {
    set((s) => ({
      tables: s.tables.map((t) => (t.id === tableId ? { ...t, name } : t))
    }))
    touch()
  },

  deleteTable: (tableId) => {
    set((s) => ({ tables: s.tables.filter((t) => t.id !== tableId) }))
    touch()
  },

  addColumn: (tableId, name, type, enumOptions) => {
    const column: ColumnDef = { id: newId(), name, type, enumOptions }
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId ? { ...t, columns: [...t.columns, column] } : t
      )
    }))
    touch()
  },

  updateColumn: (tableId, columnId, patch) => {
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              columns: t.columns.map((c) => (c.id === columnId ? { ...c, ...patch } : c))
            }
          : t
      )
    }))
    touch()
  },

  deleteColumn: (tableId, columnId) => {
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              columns: t.columns.filter((c) => c.id !== columnId),
              records: t.records.map((r) => {
                const { [columnId]: _removed, ...rest } = r.values
                return { ...r, values: rest }
              })
            }
          : t
      )
    }))
    touch()
  },

  addRecord: (tableId) => {
    const id = newId()
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId ? { ...t, records: [...t.records, { id, values: {} }] } : t
      )
    }))
    touch()
    return id
  },

  updateRecord: (tableId, recordId, columnId, value) => {
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              records: t.records.map((r) =>
                r.id === recordId ? { ...r, values: { ...r.values, [columnId]: value } } : r
              )
            }
          : t
      )
    }))
    touch()
  },

  deleteRecord: (tableId, recordId) => {
    set((s) => ({
      tables: s.tables.map((t) =>
        t.id === tableId ? { ...t, records: t.records.filter((r) => r.id !== recordId) } : t
      )
    }))
    touch()
  }
}))
