import { useEffect } from 'react'
import Toolbar from './Toolbar'
import MapCanvas from './MapCanvas'
import HexPropertiesPanel from './HexPropertiesPanel'
import DataTables from './DataTables'
import ChunkGrid from './ChunkGrid'
import { useUiStore } from '../state/uiStore'
import { useProjectStore } from '../state/projectStore'
import { useDefinitionsStore } from '../state/definitionsStore'
import { useWorldStore } from '../state/worldStore'

const AUTOSAVE_INTERVAL_MS = 60_000

export default function EditorShell(): JSX.Element {
  const activeTab = useUiStore((s) => s.activeTab)

  useEffect(() => {
    const interval = setInterval(async () => {
      const { path, meta, dirty, markSaved } = useProjectStore.getState()
      if (!path || !meta || !dirty) return
      const { tables } = useDefinitionsStore.getState()
      const { chunks, hexes, locations, paths } = useWorldStore.getState()
      const result = await window.api.project.save(path, meta, { tables }, { chunks, hexes, locations, paths })
      markSaved(result.updatedAt)
    }, AUTOSAVE_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent): void {
      if (useProjectStore.getState().dirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [])

  return (
    <div className="editor-shell">
      <Toolbar />
      <div className="editor-shell__body">
        {activeTab === 'map' && (
          <div className="editor-shell__map">
            <MapCanvas />
            <HexPropertiesPanel />
          </div>
        )}
        {activeTab === 'dataTables' && <DataTables />}
        {activeTab === 'chunks' && <ChunkGrid />}
      </div>
    </div>
  )
}
