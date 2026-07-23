import { contextBridge, ipcRenderer } from 'electron'
import type {
  Definitions,
  OpenProjectResult,
  ProjectMeta,
  RecentProjectEntry,
  World
} from '../shared/types'

const api = {
  project: {
    new: (name: string): Promise<OpenProjectResult | null> =>
      ipcRenderer.invoke('project:new', name),
    open: (): Promise<OpenProjectResult | null> => ipcRenderer.invoke('project:open'),
    openPath: (projectDir: string): Promise<OpenProjectResult | null> =>
      ipcRenderer.invoke('project:openPath', projectDir),
    save: (
      projectDir: string,
      project: ProjectMeta,
      definitions: Definitions,
      world: World
    ): Promise<{ ok: true; updatedAt: string }> =>
      ipcRenderer.invoke('project:save', projectDir, project, definitions, world),
    export: (
      projectDir: string,
      project: ProjectMeta,
      definitions: Definitions,
      world: World
    ): Promise<{ ok: true; filePath: string } | { ok: false }> =>
      ipcRenderer.invoke('project:export', projectDir, project, definitions, world),
    getRecent: (): Promise<RecentProjectEntry[]> => ipcRenderer.invoke('project:getRecent')
  },
  chunks: {
    import: (
      projectDir: string,
      cx: number,
      cy: number
    ): Promise<{ files: Array<{ cx: number; cy: number; file: string }> } | null> =>
      ipcRenderer.invoke('chunks:import', projectDir, cx, cy),
    remove: (projectDir: string, relFile: string): Promise<{ ok: true }> =>
      ipcRenderer.invoke('chunks:remove', projectDir, relFile),
    readAsDataUrl: (projectDir: string, relFile: string): Promise<string | null> =>
      ipcRenderer.invoke('chunks:readAsDataUrl', projectDir, relFile)
  }
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
