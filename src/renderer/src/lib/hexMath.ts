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
