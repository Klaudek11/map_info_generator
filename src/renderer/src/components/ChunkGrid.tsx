import { useEffect, useState } from 'react'
import { useProjectStore } from '../state/projectStore'
import { useWorldStore } from '../state/worldStore'
import { makeHexClass, hexesInPixelRect } from '../lib/hexMath'
import { computeGridDims } from '../lib/gridDims'
import { CHUNK_PALETTE } from '../lib/palette'

export default function ChunkGrid(): JSX.Element {
  const path = useProjectStore((s) => s.path)
  const meta = useProjectStore((s) => s.meta)
  const updateMeta = useProjectStore((s) => s.updateMeta)
  const chunks = useWorldStore((s) => s.chunks)
  const hexes = useWorldStore((s) => s.hexes)
  const setChunks = useWorldStore((s) => s.setChunks)
  const removeChunk = useWorldStore((s) => s.removeChunk)
  const setChunkColor = useWorldStore((s) => s.setChunkColor)
  const removeHex = useWorldStore((s) => s.removeHex)

  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  const [paletteOpenFor, setPaletteOpenFor] = useState<string | null>(null)

  useEffect(() => {
    if (!path) return
    chunks.forEach((chunk) => {
      const key = `${chunk.cx}_${chunk.cy}`
      if (thumbs[key]) return
      window.api.chunks.readAsDataUrl(path, chunk.file).then((dataUrl) => {
        if (dataUrl) setThumbs((prev) => ({ ...prev, [key]: dataUrl }))
      })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chunks, path])

  // Drop cached thumbnails for chunks that were deleted or overwritten.
  useEffect(() => {
    const validKeys = new Set(chunks.map((c) => `${c.cx}_${c.cy}`))
    setThumbs((prev) => {
      const next: Record<string, string> = {}
      let changed = false
      for (const [key, url] of Object.entries(prev)) {
        if (validKeys.has(key)) next[key] = url
        else changed = true
      }
      return changed ? next : prev
    })
  }, [chunks])

  if (!meta) return <></>

  const HexClass = makeHexClass(meta.hexSize)
  const { cols, rows } = computeGridDims(meta, chunks)

  async function handleImport(cx: number, cy: number): Promise<void> {
    if (!path) return
    const result = await window.api.chunks.import(path, cx, cy)
    if (result) setChunks(result.files)
  }

  async function handleDelete(cx: number, cy: number, file: string): Promise<void> {
    if (!path || !meta) return
    if (!window.confirm(`Usunąć obraz chunka (${cx}, ${cy})?`)) return

    await window.api.chunks.remove(path, file)
    removeChunk(cx, cy)

    // Hexes tile the whole map independently of chunk boundaries, so a chunk
    // can overlap many hexes — find all of them (by pixel bounds) that carry
    // actual data before asking to clear it.
    const rect = {
      left: cx * meta.chunkSizePx,
      top: cy * meta.chunkSizePx,
      right: (cx + 1) * meta.chunkSizePx,
      bottom: (cy + 1) * meta.chunkSizePx
    }
    const affected = hexesInPixelRect(HexClass, hexes, rect).filter((h) =>
      Object.values(h.refs).some((v) => v != null)
    )
    if (
      affected.length > 0 &&
      window.confirm(
        `Ten chunk ma przypisane dane dla ${affected.length} heks(ów). Czy chcesz również usunąć te dane?`
      )
    ) {
      affected.forEach((h) => removeHex(h.q, h.r))
    }
  }

  return (
    <div className="chunk-grid">
      <p className="muted">
        Each slot is a {meta.chunkSizePx}×{meta.chunkSizePx}px map tile. Click a slot to import or
        replace its image — larger images are split automatically across neighboring slots.
      </p>

      <div className="chunk-grid__settings">
        <label>
          Grid width (chunks)
          <input
            type="number"
            min={1}
            value={meta.gridWidth}
            onChange={(e) => updateMeta({ gridWidth: Math.max(1, Math.round(Number(e.target.value)) || 1) })}
          />
        </label>
        <label>
          Grid height (chunks)
          <input
            type="number"
            min={1}
            value={meta.gridHeight}
            onChange={(e) => updateMeta({ gridHeight: Math.max(1, Math.round(Number(e.target.value)) || 1) })}
          />
        </label>
        <label>
          Hex size (px)
          <input
            type="number"
            min={8}
            max={256}
            value={meta.hexSize}
            onChange={(e) =>
              updateMeta({ hexSize: Math.min(256, Math.max(8, Math.round(Number(e.target.value)) || 8)) })
            }
          />
        </label>
      </div>

      <div className="chunk-grid__grid" style={{ gridTemplateColumns: `repeat(${cols}, 96px)` }}>
        {Array.from({ length: rows }).map((_, cy) =>
          Array.from({ length: cols }).map((_, cx) => {
            const chunk = chunks.find((c) => c.cx === cx && c.cy === cy)
            const key = `${cx}_${cy}`
            const isPaletteOpen = paletteOpenFor === key
            return (
              <div
                key={key}
                className="chunk-grid__cell"
                style={chunk?.color ? { borderColor: chunk.color } : undefined}
              >
                <button
                  className="chunk-grid__slot"
                  onClick={() => handleImport(cx, cy)}
                  title={`Chunk ${cx},${cy}`}
                >
                  {chunk && thumbs[key] ? (
                    <img src={thumbs[key]} alt={key} />
                  ) : (
                    <span className="muted">
                      {cx},{cy}
                    </span>
                  )}
                </button>

                {chunk && (
                  <>
                    <button
                      className="chunk-grid__delete"
                      title="Usuń chunk"
                      onClick={() => handleDelete(cx, cy, chunk.file)}
                    >
                      ×
                    </button>
                    <button
                      className="chunk-grid__color-toggle"
                      style={{ background: chunk.color ?? 'transparent' }}
                      title="Oznacz kolorem"
                      onClick={() => setPaletteOpenFor(isPaletteOpen ? null : key)}
                    />
                    {isPaletteOpen && (
                      <div className="chunk-grid__palette">
                        <button
                          className="chunk-grid__palette-swatch chunk-grid__palette-swatch--none"
                          title="Brak koloru"
                          onClick={() => {
                            setChunkColor(cx, cy, null)
                            setPaletteOpenFor(null)
                          }}
                        />
                        {CHUNK_PALETTE.map((color) => (
                          <button
                            key={color}
                            className="chunk-grid__palette-swatch"
                            style={{ background: color }}
                            title={color}
                            onClick={() => {
                              setChunkColor(cx, cy, color)
                              setPaletteOpenFor(null)
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
