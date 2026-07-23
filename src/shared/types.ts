// Shared between main, preload and renderer processes.

export type ColumnType = 'string' | 'number' | 'boolean' | 'float' | 'date' | 'enum'

export interface ColumnDef {
  id: string
  name: string
  type: ColumnType
  enumOptions?: string[]
}

export type CellValue = string | number | boolean | null

export interface RecordRow {
  id: string
  values: Record<string, CellValue>
}

export interface TableDef {
  id: string
  name: string
  columns: ColumnDef[]
  records: RecordRow[]
}

export interface Definitions {
  tables: TableDef[]
}

export interface ChunkPlacement {
  cx: number
  cy: number
  file: string // relative path within project, e.g. "chunks/0_0.png"
  color?: string | null // palette tag color, e.g. "#e05252"
}

export interface HexData {
  q: number
  r: number
  refs: Record<string, string | null> // tableId -> recordId
}

export interface LocationData {
  id: string
  name: string
  q: number
  r: number
  refs: Record<string, string | null>
}

export interface PathSegmentData {
  id: string
  pathId: string // Paths table record id (definition of path type)
  hexes: Array<{ q: number; r: number }>
}

export interface World {
  chunks: ChunkPlacement[]
  hexes: HexData[]
  locations: LocationData[]
  paths: PathSegmentData[]
}

export interface ProjectMeta {
  version: 1
  name: string
  createdAt: string
  updatedAt: string
  chunkSizePx: number
  hexSize: number
  gridWidth: number
  gridHeight: number
}

export interface ProjectBundle {
  project: ProjectMeta
  definitions: Definitions
  world: World
}

export interface RecentProjectEntry {
  path: string
  name: string
  lastOpened: string
}

export interface OpenProjectResult {
  path: string
  project: ProjectMeta
  definitions: Definitions
  world: World
}
