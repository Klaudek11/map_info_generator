import { defineHex, pointToCube, round, Orientation, type Hex } from 'honeycomb-grid'

export interface AxialCoord {
  q: number
  r: number
}

export interface PixelPoint {
  x: number
  y: number
}

export type HexClass = ReturnType<typeof defineHex>

export function makeHexClass(hexSize: number): HexClass {
  return defineHex({ dimensions: hexSize, orientation: Orientation.POINTY })
}

/** Pixel center of a hex at the given axial coordinate. */
export function hexCenter(HexClass: HexClass, coord: AxialCoord): PixelPoint {
  const hex = new HexClass(coord) as Hex
  return { x: hex.x, y: hex.y }
}

/** Nearest axial coordinate for a pixel point (hit-testing on click). */
export function pointToHexCoord(HexClass: HexClass, point: PixelPoint): AxialCoord {
  const cube = round(pointToCube(HexClass.settings, point))
  return { q: cube.q, r: cube.r }
}

/** The six corner points (absolute pixel space) of a hex, for drawing. */
export function hexCorners(HexClass: HexClass, coord: AxialCoord): PixelPoint[] {
  const hex = new HexClass(coord) as Hex
  return hex.corners
}

/** Offset column/row of a hex at the given axial coordinate (inverse of the col/row -> axial conversion). */
export function hexColRow(HexClass: HexClass, coord: AxialCoord): { col: number; row: number } {
  const hex = new HexClass(coord) as Hex
  return { col: hex.col, row: hex.row }
}

/** Pixel distance between adjacent hex columns/rows, for tiling a full-size grid and for viewport culling. */
export function hexSpacing(HexClass: HexClass): { colSpacing: number; rowSpacing: number } {
  const hex = new HexClass({ q: 0, r: 0 }) as Hex
  return { colSpacing: hex.width, rowSpacing: hex.height * 0.75 }
}

/** Filters axial-coordinate items to those whose pixel center falls inside a world-pixel rectangle. */
export function hexesInPixelRect<T extends AxialCoord>(
  HexClass: HexClass,
  items: T[],
  rect: { left: number; top: number; right: number; bottom: number }
): T[] {
  return items.filter((item) => {
    const c = hexCenter(HexClass, item)
    return c.x >= rect.left && c.x < rect.right && c.y >= rect.top && c.y < rect.bottom
  })
}
