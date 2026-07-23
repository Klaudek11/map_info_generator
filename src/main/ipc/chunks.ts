import { ipcMain, dialog, BrowserWindow, nativeImage } from 'electron'
import { join } from 'path'
import { promises as fs } from 'fs'
import { ensureDir, projectPaths } from '../fsUtils'

const MAX_CHUNK_PX = 1024

export function registerChunksIpc(): void {
  ipcMain.handle(
    'chunks:import',
    async (event, projectDir: string, cx: number, cy: number) => {
      const win = BrowserWindow.fromWebContents(event.sender)
      const result = await dialog.showOpenDialog(win!, {
        title: 'Import chunk image (max 1024x1024px per chunk — larger images are split automatically)',
        properties: ['openFile'],
        filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }]
      })
      if (result.canceled || result.filePaths.length === 0) return null

      const paths = projectPaths(projectDir)
      await ensureDir(paths.chunksDir)

      const image = nativeImage.createFromPath(result.filePaths[0])
      const { width, height } = image.getSize()

      if (width <= MAX_CHUNK_PX && height <= MAX_CHUNK_PX) {
        const fileName = `${cx}_${cy}.png`
        await fs.writeFile(join(paths.chunksDir, fileName), image.toPNG())
        return { files: [{ cx, cy, file: `chunks/${fileName}` }] }
      }

      // Larger-than-one-chunk image: split into up-to-1024px tiles and lay
      // them out starting at the clicked slot, filling right then down.
      const tileCols = Math.ceil(width / MAX_CHUNK_PX)
      const tileRows = Math.ceil(height / MAX_CHUNK_PX)
      const files: Array<{ cx: number; cy: number; file: string }> = []

      for (let row = 0; row < tileRows; row++) {
        for (let col = 0; col < tileCols; col++) {
          const tile = image.crop({
            x: col * MAX_CHUNK_PX,
            y: row * MAX_CHUNK_PX,
            width: Math.min(MAX_CHUNK_PX, width - col * MAX_CHUNK_PX),
            height: Math.min(MAX_CHUNK_PX, height - row * MAX_CHUNK_PX)
          })
          const tcx = cx + col
          const tcy = cy + row
          const fileName = `${tcx}_${tcy}.png`
          await fs.writeFile(join(paths.chunksDir, fileName), tile.toPNG())
          files.push({ cx: tcx, cy: tcy, file: `chunks/${fileName}` })
        }
      }
      return { files }
    }
  )

  ipcMain.handle('chunks:remove', async (_event, projectDir: string, relFile: string) => {
    try {
      await fs.unlink(join(projectDir, relFile))
    } catch {
      // file already missing on disk — nothing to do
    }
    return { ok: true as const }
  })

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
