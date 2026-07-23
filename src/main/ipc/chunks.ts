import { ipcMain, dialog, BrowserWindow } from 'electron'
import { join } from 'path'
import { promises as fs } from 'fs'
import { ensureDir, projectPaths } from '../fsUtils'

export function registerChunksIpc(): void {
  ipcMain.handle(
    'chunks:import',
    async (event, projectDir: string, cx: number, cy: number) => {
      const win = BrowserWindow.fromWebContents(event.sender)
      const result = await dialog.showOpenDialog(win!, {
        title: 'Import chunk image (1024x1024px)',
        properties: ['openFile'],
        filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }]
      })
      if (result.canceled || result.filePaths.length === 0) return null

      const paths = projectPaths(projectDir)
      await ensureDir(paths.chunksDir)
      const fileName = `${cx}_${cy}.png`
      const destPath = join(paths.chunksDir, fileName)
      await fs.copyFile(result.filePaths[0], destPath)
      return { file: `chunks/${fileName}` }
    }
  )

  ipcMain.handle('chunks:readAsDataUrl', async (_event, projectDir: string, relFile: string) => {
    try {
      const fullPath = join(projectDir, relFile)
      const buf = await fs.readFile(fullPath)
      return `data:image/png;base64,${buf.toString('base64')}`
    } catch {
      return null
    }
  })
}
