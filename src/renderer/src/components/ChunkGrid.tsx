import { useEffect, useState } from 'react'
import { useProjectStore } from '../state/projectStore'
import { useWorldStore } from '../state/worldStore'

export default function ChunkGrid(): JSX.Element {
  const path = useProjectStore((s) => s.path)
  const meta = useProjectStore((s) => s.meta)
  const chunks = useWorldStore((s) => s.chunks)
  const setChunk = useWorldStore((s) => s.setChunk)

  const [thumbs, setThumbs] = useState<Record<string, string>>({})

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

  if (!meta) return <></>

  async function handleImport(cx: number, cy: number): Promise<void> {
    if (!path) return
    const result = await window.api.chunks.import(path, cx, cy)
    if (result) setChunk(cx, cy, result.file)
  }

  const cols = meta.gridWidth
  const rows = meta.gridHeight

  return (
    <div className="chunk-grid">
      <p className="muted">
        Each slot is a {meta.chunkSizePx}×{meta.chunkSizePx}px map tile. Click a slot to import or replace its image.
      </p>
      <div
        className="chunk-grid__grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 96px)` }}
      >
        {Array.from({ length: rows }).map((_, cy) =>
          Array.from({ length: cols }).map((_, cx) => {
            const chunk = chunks.find((c) => c.cx === cx && c.cy === cy)
            const key = `${cx}_${cy}`
            return (
              <button
                key={key}
                className="chunk-grid__slot"
                onClick={() => handleImport(cx, cy)}
                title={`Chunk ${cx},${cy}`}
              >
                {chunk && thumbs[key] ? (
                  <img src={thumbs[key]} alt={key} />
                ) : (
                  <span className="muted">{cx},{cy}</span>
                )}
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
