import { useEffect, useMemo, useRef } from 'react'
import { useProjectStore } from '../state/projectStore'
import { useWorldStore } from '../state/worldStore'
import { useUiStore } from '../state/uiStore'
import { hexCenter, hexCorners, makeHexClass, pointToHexCoord } from '../lib/hexMath'
import { offsetToCube } from 'honeycomb-grid'

export default function MapCanvas(): JSX.Element {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageCache = useRef<Map<string, HTMLImageElement>>(new Map())

  const path = useProjectStore((s) => s.path)
  const meta = useProjectStore((s) => s.meta)
  const chunks = useWorldStore((s) => s.chunks)
  const hexes = useWorldStore((s) => s.hexes)
  const selectedHex = useUiStore((s) => s.selectedHex)
  const selectHex = useUiStore((s) => s.selectHex)
  const camera = useUiStore((s) => s.camera)
  const setCamera = useUiStore((s) => s.setCamera)

  const HexClass = useMemo(() => makeHexClass(meta?.hexSize ?? 32), [meta?.hexSize])

  const axialCoords = useMemo(() => {
    if (!meta) return []
    const coords: { q: number; r: number }[] = []
    for (let row = 0; row < meta.gridHeight; row++) {
      for (let col = 0; col < meta.gridWidth; col++) {
        const cube = offsetToCube(HexClass.settings, { col, row })
        coords.push({ q: cube.q, r: cube.r })
      }
    }
    return coords
  }, [meta, HexClass])

  // Load chunk images into the cache whenever the chunk list changes.
  useEffect(() => {
    if (!path) return
    chunks.forEach((chunk) => {
      const key = `${chunk.cx}_${chunk.cy}`
      if (imageCache.current.has(key)) return
      window.api.chunks.readAsDataUrl(path, chunk.file).then((dataUrl) => {
        if (!dataUrl) return
        const img = new Image()
        img.src = dataUrl
        img.onload = () => draw()
        imageCache.current.set(key, img)
      })
    })
  }, [chunks, path])

  function draw(): void {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap || !meta) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    // Read the size from the wrapper (CSS-driven), never from the canvas
    // itself: the canvas's own width/height attributes are its bitmap
    // resolution, and letting those feed back into a size read from the
    // canvas would inflate its flex layout box on every draw.
    const width = wrap.clientWidth
    const height = wrap.clientHeight
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr
      canvas.height = height * dpr
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(0, 0, width, height)

    ctx.save()
    ctx.translate(camera.x, camera.y)
    ctx.scale(camera.zoom, camera.zoom)

    // background chunk tiles
    for (const chunk of chunks) {
      const img = imageCache.current.get(`${chunk.cx}_${chunk.cy}`)
      if (!img || !img.complete) continue
      ctx.drawImage(img, chunk.cx * meta.chunkSizePx, chunk.cy * meta.chunkSizePx, meta.chunkSizePx, meta.chunkSizePx)
    }

    // hex overlay
    for (const coord of axialCoords) {
      const corners = hexCorners(HexClass, coord)
      const hexData = hexes.find((h) => h.q === coord.q && h.r === coord.r)
      const isSelected = selectedHex && selectedHex.q === coord.q && selectedHex.r === coord.r

      ctx.beginPath()
      corners.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)))
      ctx.closePath()

      ctx.fillStyle = hexData && Object.keys(hexData.refs).length > 0 ? 'rgba(80,160,255,0.12)' : 'rgba(255,255,255,0.02)'
      ctx.fill()

      ctx.strokeStyle = isSelected ? '#ffd23f' : 'rgba(255,255,255,0.25)'
      ctx.lineWidth = isSelected ? 3 / camera.zoom : 1 / camera.zoom
      ctx.stroke()
    }

    ctx.restore()
  }

  useEffect(() => {
    draw()
  })

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const observer = new ResizeObserver(() => draw())
    observer.observe(wrap)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const dragState = useRef<{ startX: number; startY: number; camX: number; camY: number; moved: boolean } | null>(
    null
  )

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>): void {
    dragState.current = { startX: e.clientX, startY: e.clientY, camX: camera.x, camY: camera.y, moved: false }
    ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>): void {
    const drag = dragState.current
    if (!drag) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true
    if (drag.moved) {
      setCamera({ x: drag.camX + dx, y: drag.camY + dy })
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>): void {
    const drag = dragState.current
    dragState.current = null
    if (!drag || drag.moved || !meta) return

    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const worldPoint = { x: (px - camera.x) / camera.zoom, y: (py - camera.y) / camera.zoom }
    const coord = pointToHexCoord(HexClass, worldPoint)
    const onGrid = axialCoords.some((c) => c.q === coord.q && c.r === coord.r)
    if (onGrid) selectHex(coord)
    else selectHex(null)
  }

  function handleWheel(e: React.WheelEvent<HTMLCanvasElement>): void {
    e.preventDefault()
    const factor = e.deltaY > 0 ? 0.9 : 1.1
    const newZoom = Math.min(4, Math.max(0.2, camera.zoom * factor))
    setCamera({ zoom: newZoom })
  }

  return (
    <div ref={wrapRef} className="map-canvas-wrap">
      <canvas
        ref={canvasRef}
        className="map-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
      />
    </div>
  )
}
