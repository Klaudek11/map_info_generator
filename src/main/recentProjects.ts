import { app } from 'electron'
import { join } from 'path'
import { promises as fs } from 'fs'
import type { RecentProjectEntry } from '../shared/types'

function recentFilePath(): string {
  return join(app.getPath('userData'), 'recent-projects.json')
}

export async function getRecentProjects(): Promise<RecentProjectEntry[]> {
  try {
    const raw = await fs.readFile(recentFilePath(), 'utf-8')
    return JSON.parse(raw) as RecentProjectEntry[]
  } catch {
    return []
  }
}

export async function addRecentProject(path: string, name: string): Promise<void> {
  const entries = await getRecentProjects()
  const filtered = entries.filter((e) => e.path !== path)
  filtered.unshift({ path, name, lastOpened: new Date().toISOString() })
  const trimmed = filtered.slice(0, 10)
  await fs.mkdir(app.getPath('userData'), { recursive: true })
  await fs.writeFile(recentFilePath(), JSON.stringify(trimmed, null, 2), 'utf-8')
}
