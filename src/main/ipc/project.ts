import { ipcMain, dialog, BrowserWindow } from 'electron'
import { join, basename } from 'path'
import { promises as fs } from 'fs'
import { atomicWriteJSON, readJSON, ensureDir, projectPaths } from '../fsUtils'
import { projectMetaSchema, definitionsSchema, worldSchema } from '../../shared/schema'
import { getRecentProjects, addRecentProject } from '../recentProjects'
import type { Definitions, ProjectMeta, World, OpenProjectResult } from '../../shared/types'

const DEFAULT_DEFINITIONS: Definitions = { tables: [] }
const DEFAULT_WORLD: World = { chunks: [], hexes: [], locations: [], paths: [] }

async function loadProject(projectDir: string): Promise<OpenProjectResult> {
  const paths = projectPaths(projectDir)
  const project = projectMetaSchema.parse(await readJSON<ProjectMeta>(paths.projectJson))
  const definitions = definitionsSchema.parse(await readJSON<Definitions>(paths.definitionsJson))
  const world = worldSchema.parse(await readJSON<World>(paths.worldJson))
  return { path: projectDir, project, definitions, world }
}

export function registerProjectIpc(): void {
  ipcMain.handle('project:new', async (event, name: string) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win!, {
      title: 'Choose a location for the new project',
      properties: ['openDirectory', 'createDirectory']
    })
    if (result.canceled || result.filePaths.length === 0) return null

    const parentDir = result.filePaths[0]
    const projectDir = join(parentDir, name)
    const paths = projectPaths(projectDir)
    await ensureDir(projectDir)
    await ensureDir(paths.chunksDir)

    const now = new Date().toISOString()
    const project: ProjectMeta = {
      version: 1,
      name,
      createdAt: now,
      updatedAt: now,
      chunkSizePx: 1024,
      hexSize: 32,
      gridWidth: 10,
      gridHeight: 10
    }
    await atomicWriteJSON(paths.projectJson, project)
    await atomicWriteJSON(paths.definitionsJson, DEFAULT_DEFINITIONS)
    await atomicWriteJSON(paths.worldJson, DEFAULT_WORLD)

    await addRecentProject(projectDir, name)
    return { path: projectDir, project, definitions: DEFAULT_DEFINITIONS, world: DEFAULT_WORLD }
  })

  ipcMain.handle('project:open', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    const result = await dialog.showOpenDialog(win!, {
      title: 'Open project folder',
      properties: ['openDirectory']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    const projectDir = result.filePaths[0]
    const loaded = await loadProject(projectDir)
    await addRecentProject(projectDir, loaded.project.name)
    return loaded
  })

  ipcMain.handle('project:openPath', async (_event, projectDir: string) => {
    try {
      const loaded = await loadProject(projectDir)
      await addRecentProject(projectDir, loaded.project.name)
      return loaded
    } catch {
      return null
    }
  })

  ipcMain.handle(
    'project:save',
    async (
      _event,
      projectDir: string,
      project: ProjectMeta,
      definitions: Definitions,
      world: World
    ) => {
      const paths = projectPaths(projectDir)
      const updated: ProjectMeta = { ...project, updatedAt: new Date().toISOString() }
      await atomicWriteJSON(paths.projectJson, updated)
      await atomicWriteJSON(paths.definitionsJson, definitions)
      await atomicWriteJSON(paths.worldJson, world)
      return { ok: true as const, updatedAt: updated.updatedAt }
    }
  )

  ipcMain.handle(
    'project:export',
    async (
      event,
      projectDir: string,
      project: ProjectMeta,
      definitions: Definitions,
      world: World
    ) => {
      const win = BrowserWindow.fromWebContents(event.sender)
      const result = await dialog.showSaveDialog(win!, {
        title: 'Export world JSON',
        defaultPath: join(projectDir, `${basename(projectDir)}.export.json`),
        filters: [{ name: 'JSON', extensions: ['json'] }]
      })
      if (result.canceled || !result.filePath) return { ok: false as const }
      const bundle = { project, definitions, world }
      await fs.writeFile(result.filePath, JSON.stringify(bundle, null, 2), 'utf-8')
      return { ok: true as const, filePath: result.filePath }
    }
  )

  ipcMain.handle('project:getRecent', async () => getRecentProjects())
}
