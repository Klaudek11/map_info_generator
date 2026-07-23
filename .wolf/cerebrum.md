# Cerebrum

> OpenWolf's learning memory. Updated automatically as the AI learns from interactions.
> Do not edit manually unless correcting an error.
> Last updated: 2026-07-23

## User Preferences

<!-- How the user likes things done. Code style, tools, patterns, communication. -->

## Key Learnings

- **Project:** map_info_generator — Electron + React + TS hex map editor. Core rule from the spec: hexes store only Data Table record IDs (`refs: Record<tableId, recordId>`), never text. Everything else (Terrain, Activities, Paths, Resources, etc.) lives once in user-editable Data Tables (`definitions.json`).
- Project file format is a folder: `project.json` (meta), `definitions.json` (Data Tables), `world.json` (chunks/hexes/locations/paths), `chunks/{cx}_{cy}.png` (1024x1024 background map tiles the user imports and assembles — NOT a render cache).
- `npm create @quick-start/electron@latest` is interactive-prompt-only (asks to wipe non-empty dirs, asks package name) and hangs with no stdin in this Bash tool — it cannot be scripted non-interactively here. Scaffold electron-vite projects by hand instead (package.json + electron.vite.config.ts + tsconfig.node.json/tsconfig.web.json + src/main|preload|renderer) when the target dir already has files in it (e.g. `.wolf/`, `CLAUDE.md`).
- `honeycomb-grid` v4: `defineHex({dimensions, orientation})` returns a Hex class; `new Hex({q,r}).x/.y` gives the pixel **center** directly (the `.center` getter is deprecated in favor of this). For pixel→hex hit-testing without a `Grid` instance, use the standalone `pointToCube(HexClass.settings, point)` then `round(cube)` — no need to instantiate a `Grid` just for coordinate math. `offsetToCube(HexClass.settings, {col,row})` converts a rectangular row/col layout to axial q,r for iterating a grid.
- This shell session has `ELECTRON_RUN_AS_NODE=1` set in its environment. That makes `require('electron')` return a path string instead of the Electron API object inside the app (`electron.app` is undefined → crash). Any direct Electron launch (manual smoke test, Playwright `_electron.launch`) from this Bash tool must run with `env -u ELECTRON_RUN_AS_NODE` or it fails with a confusing `Cannot read properties of undefined (reading 'isPackaged')`-style error that looks like an app bug but isn't.
- electron-vite: do **not** set `"type": "module"` in package.json unless you actually want it — it makes the preload build emit `index.mjs` while typical main-process code (`join(__dirname, '../preload/index.js')`) expects `.js`, silently breaking preload loading at runtime with no error message (the window just never gets `window.api`). Leave package.json as CommonJS (no `"type"` field) to match the official template's default `.js` outputs for main and preload.
- `<canvas>` inside a flexbox layout: never derive the bitmap resolution (`canvas.width`/`canvas.height` attributes) from `canvas.clientWidth`/`clientHeight` read off the canvas itself — the attributes act as an intrinsic-size floor for the replaced element and can feed back into the flex layout, inflating the canvas's own box and pushing sibling flex items off-screen. Wrap the canvas in a plain sized div, make the canvas `position:absolute;inset:0`, and read size from the wrapper via `ResizeObserver`. See bug-005 in buglog.json.
- To smoke-test an Electron app end-to-end without a display, `npm install --no-save playwright-core`, `npm run build` (electron-vite build), then `_electron.launch({ args: [projectDir] })`. Native `dialog.showOpenDialog`/`showSaveDialog` can be stubbed headlessly via `app.evaluate(({dialog}) => { dialog.showOpenDialog = async () => ({...}) })` — runs in the Electron main process, so it intercepts calls from the app's own IPC handlers. This is how the New Project → Data Tables → Chunk import → Hex assign → Save → Reopen golden path was verified for this app.

## Do-Not-Repeat

<!-- Mistakes made and corrected. Each entry prevents the same mistake recurring. -->
<!-- Format: [YYYY-MM-DD] Description of what went wrong and what to do instead. -->

- [2026-07-23] Don't run `npm create @quick-start/electron` (or similar interactive scaffolders) directly in the target project dir when it already has files — it prompts to wipe the directory and hangs waiting for stdin. Scaffold by hand or run the CLI in an empty scratch dir and merge files over.
- [2026-07-23] Don't set `"type": "module"` in an electron-vite app's package.json without checking the preload build output extension first — it silently breaks the `webPreferences.preload` path.

## Decision Log

<!-- Significant technical decisions with rationale. Why X was chosen over Y. -->

- [2026-07-23] Platform: Electron desktop app (user choice, confirmed over Tauri/web File System Access API) — projects are folders on disk (project.json/definitions.json/world.json/chunks/*.png), which needs full filesystem access.
- [2026-07-23] Frontend: React + TypeScript (user choice, confirmed over Vue/Svelte).
- [2026-07-23] State: Zustand (one store per domain — project/definitions/world/ui) instead of Redux, to keep boilerplate low; cross-store writes go through `useXStore.getState()` rather than prop-drilling.
- [2026-07-23] Hex math: `honeycomb-grid` npm package instead of hand-rolled axial<->pixel formulas, to avoid a common source of off-by-one/rounding bugs in hex hit-testing.
- [2026-07-23] Chunk PNGs (per user clarification): they are background map tiles (1024x1024px) the user imports and assembles into the full map background, like Tiled/Unity — not a render cache of hex data. The hex grid is a separate overlay drawn on top via canvas, independent of the chunk images.
- [2026-07-23] Persistence safety: atomic writes (`*.tmp` then rename) + a rolling `*.bak` copy before overwrite + 60s autosave-when-dirty + confirm-on-close-if-dirty, per the user's explicit "nie chcę utracić żadnych danych" (don't want to lose any data) requirement.
