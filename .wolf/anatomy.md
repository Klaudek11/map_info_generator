# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-07-23T17:45:07.720Z
> Files: 12 tracked | Anatomy hits: 0 | Misses: 0

## ./

## .claude/


## .claude/rules/


## src/main/


## src/main/ipc/

- `chunks.ts` — Exports registerChunksIpc (~828 tok)

## src/preload/

- `index.ts` — Exports Api (~516 tok)

## src/renderer/


## src/renderer/src/

- `styles.css` — Styles: 47 rules (~1549 tok)

## src/renderer/src/components/

- `ChunkGrid.tsx` — ChunkGrid (~2090 tok)
- `MapCanvas.tsx` — MapCanvas (~2346 tok)

## src/renderer/src/lib/

- `gridDims.ts` — The chunk grid grows to fit however many chunks have been placed (plus (~436 tok)
- `hexMath.ts` — Pixel center of a hex at the given axial coordinate. (~629 tok)
- `palette.ts` — Fixed set of distinguishable tag colors offered when marking a chunk. (~64 tok)

## src/renderer/src/state/

- `worldStore.ts` — Exports useWorldStore (~849 tok)

## src/shared/

- `schema.ts` — Zod schemas: columnTypeSchema, columnDefSchema, cellValueSchema, recordRowSchema + 8 more (~535 tok)
- `types.ts` — Shared between main, preload and renderer processes. (~531 tok)
