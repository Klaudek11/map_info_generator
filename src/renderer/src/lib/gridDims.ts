import type { ChunkPlacement, ProjectMeta } from '../../../shared/types'
import { hexSpacing, type HexClass } from './hexMath'

/**
 * The chunk grid grows to fit however many chunks have been placed (plus
 * one empty row/col to expand into), never shrinking below the project's
 * baseline size (`meta.gridWidth`/`gridHeight`, user-editable) — so existing
 * hex data outside the chunk bounds is never hidden.
 */
export function computeGridDims(
  meta: ProjectMeta,
  chunks: ChunkPlacement[]
): { cols: number; rows: number } {
  const maxCx = chunks.reduce((m, c) => Math.max(m, c.cx), -1)
  const maxCy = chunks.reduce((m, c) => Math.max(m, c.cy), -1)
  return {
    cols: Math.max(meta.gridWidth, maxCx + 2),
    rows: Math.max(meta.gridHeight, maxCy + 2)
  }
}

/**
 * How many hex columns/rows are needed to tile the entire chunk grid's
 * pixel area (`chunkGridDims.cols/rows * chunkSizePx`), so hexes cover
 * every possible chunk rather than just one hex per chunk-index cell.
 */
export function computeHexGridDims(
  meta: ProjectMeta,
  chunkGridDims: { cols: number; rows: number },
  HexClass: HexClass
): { cols: number; rows: number; colSpacing: number; rowSpacing: number } {
  const { colSpacing, rowSpacing } = hexSpacing(HexClass)
  const mapWidthPx = chunkGridDims.cols * meta.chunkSizePx
  const mapHeightPx = chunkGridDims.rows * meta.chunkSizePx
  return {
    cols: Math.ceil(mapWidthPx / colSpacing) + 1,
    rows: Math.ceil(mapHeightPx / rowSpacing) + 1,
    colSpacing,
    rowSpacing
  }
}
