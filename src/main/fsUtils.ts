import { promises as fs } from 'fs'
import { join } from 'path'

/** Writes JSON atomically: write to a temp file, back up the previous version, then rename into place. */
export async function atomicWriteJSON(filePath: string, data: unknown): Promise<void> {
  const tmpPath = `${filePath}.tmp`
  const bakPath = `${filePath}.bak`
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf-8')

  try {
    await fs.access(filePath)
    await fs.copyFile(filePath, bakPath)
  } catch {
    // no existing file to back up
  }

  await fs.rename(tmpPath, filePath)
}

export async function readJSON<T>(filePath: string): Promise<T> {
  const raw = await fs.readFile(filePath, 'utf-8')
  return JSON.parse(raw) as T
}

export async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true })
}

export function projectPaths(projectDir: string) {
  return {
    projectJson: join(projectDir, 'project.json'),
    definitionsJson: join(projectDir, 'definitions.json'),
    worldJson: join(projectDir, 'world.json'),
    chunksDir: join(projectDir, 'chunks')
  }
}
