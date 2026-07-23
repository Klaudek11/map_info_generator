import { z } from 'zod'

export const columnTypeSchema = z.enum(['string', 'number', 'boolean', 'float', 'date', 'enum'])

export const columnDefSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: columnTypeSchema,
  enumOptions: z.array(z.string()).optional()
})

export const cellValueSchema = z.union([z.string(), z.number(), z.boolean(), z.null()])

export const recordRowSchema = z.object({
  id: z.string(),
  values: z.record(cellValueSchema)
})

export const tableDefSchema = z.object({
  id: z.string(),
  name: z.string(),
  columns: z.array(columnDefSchema),
  records: z.array(recordRowSchema)
})

export const definitionsSchema = z.object({
  tables: z.array(tableDefSchema)
})

export const chunkPlacementSchema = z.object({
  cx: z.number().int(),
  cy: z.number().int(),
  file: z.string(),
  color: z.string().nullable().optional()
})

export const hexDataSchema = z.object({
  q: z.number().int(),
  r: z.number().int(),
  refs: z.record(z.string().nullable())
})

export const locationDataSchema = z.object({
  id: z.string(),
  name: z.string(),
  q: z.number().int(),
  r: z.number().int(),
  refs: z.record(z.string().nullable())
})

export const pathSegmentDataSchema = z.object({
  id: z.string(),
  pathId: z.string(),
  hexes: z.array(z.object({ q: z.number().int(), r: z.number().int() }))
})

export const worldSchema = z.object({
  chunks: z.array(chunkPlacementSchema),
  hexes: z.array(hexDataSchema),
  locations: z.array(locationDataSchema),
  paths: z.array(pathSegmentDataSchema)
})

export const projectMetaSchema = z.object({
  version: z.literal(1),
  name: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  chunkSizePx: z.number().int(),
  hexSize: z.number().int(),
  gridWidth: z.number().int(),
  gridHeight: z.number().int()
})
