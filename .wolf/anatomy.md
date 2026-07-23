# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-07-23T15:59:16.976Z
> Files: 35 tracked | Anatomy hits: 0 | Misses: 0

## ./

- `.gitignore` — Git ignore rules (~12 tok)
- `CLAUDE.md` — OpenWolf (~57 tok)
- `electron.vite.config.ts` (~120 tok)
- `package.json` — Node.js package manifest (~236 tok)
- `tsconfig.json` — TypeScript configuration (~31 tok)
- `tsconfig.node.json` — /*", "src/preload/**/*", "src/shared/**/*"] (~87 tok)
- `tsconfig.web.json` — /*", "src/preload/*.d.ts", "src/shared/**/*"] (~148 tok)

## .claude/

- `settings.json` (~441 tok)

## .claude/rules/

- `openwolf.md` (~313 tok)

## src/main/

- `fsUtils.ts` — Writes JSON atomically: write to a temp file, back up the previous version, then rename into place. (~317 tok)
- `index.ts` — isDev: createWindow (~336 tok)
- `recentProjects.ts` — Exports getRecentProjects, addRecentProject (~266 tok)

## src/main/ipc/

- `chunks.ts` — Exports registerChunksIpc (~370 tok)
- `project.ts` — Exports registerProjectIpc (~1254 tok)

## src/preload/

- `index.d.ts` — Declares Window (~27 tok)
- `index.ts` — Exports Api (~450 tok)

## src/renderer/

- `index.html` — Map Info Generator (~97 tok)

## src/renderer/src/

- `App.tsx` — App (~86 tok)
- `env.d.ts` — / <reference types="vite/client" /> (~11 tok)
- `main.tsx` (~67 tok)
- `styles.css` — Styles: 37 rules (~1054 tok)

## src/renderer/src/components/

- `ChunkGrid.tsx` — ChunkGrid (~633 tok)
- `DataTables.tsx` — COLUMN_TYPES — renders table (~2096 tok)
- `EditorShell.tsx` — AUTOSAVE_INTERVAL_MS — renders table (~541 tok)
- `HexPropertiesPanel.tsx` — recordLabel (~506 tok)
- `MapCanvas.tsx` — MapCanvas (~1778 tok)
- `StartScreen.tsx` — StartScreen (~787 tok)
- `Toolbar.tsx` — Toolbar (~595 tok)

## src/renderer/src/lib/

- `hexMath.ts` — Pixel center of a hex at the given axial coordinate. (~310 tok)

## src/renderer/src/state/

- `definitionsStore.ts` — Exports useDefinitionsStore (~1014 tok)
- `projectStore.ts` — Exports useProjectStore (~265 tok)
- `uiStore.ts` — Exports useUiStore (~194 tok)
- `worldStore.ts` — Exports useWorldStore (~469 tok)

## src/shared/

- `schema.ts` — Zod schemas: columnTypeSchema, columnDefSchema, cellValueSchema, recordRowSchema + 8 more (~502 tok)
- `types.ts` — Shared between main, preload and renderer processes. (~487 tok)
