import { useProjectStore } from '../state/projectStore'
import { useDefinitionsStore } from '../state/definitionsStore'
import { useWorldStore } from '../state/worldStore'
import { useUiStore } from '../state/uiStore'

export default function Toolbar(): JSX.Element {
  const { path, meta, dirty, markSaved, close } = useProjectStore((s) => ({
    path: s.path,
    meta: s.meta,
    dirty: s.dirty,
    markSaved: s.markSaved,
    close: s.close
  }))
  const tables = useDefinitionsStore((s) => s.tables)
  const world = useWorldStore((s) => ({
    chunks: s.chunks,
    hexes: s.hexes,
    locations: s.locations,
    paths: s.paths
  }))
  const { activeTab, setActiveTab } = useUiStore((s) => ({
    activeTab: s.activeTab,
    setActiveTab: s.setActiveTab
  }))

  async function handleSave(): Promise<void> {
    if (!path || !meta) return
    const result = await window.api.project.save(path, meta, { tables }, world)
    markSaved(result.updatedAt)
  }

  async function handleExport(): Promise<void> {
    if (!path || !meta) return
    await window.api.project.export(path, meta, { tables }, world)
  }

  return (
    <div className="toolbar">
      <strong>{meta?.name}</strong>
      <span className={dirty ? 'dirty-dot dirty-dot--dirty' : 'dirty-dot'} title={dirty ? 'Unsaved changes' : 'Saved'} />

      <nav className="toolbar__tabs">
        <button className={activeTab === 'map' ? 'active' : ''} onClick={() => setActiveTab('map')}>
          Map
        </button>
        <button
          className={activeTab === 'dataTables' ? 'active' : ''}
          onClick={() => setActiveTab('dataTables')}
        >
          Data Tables
        </button>
        <button
          className={activeTab === 'chunks' ? 'active' : ''}
          onClick={() => setActiveTab('chunks')}
        >
          Chunks
        </button>
      </nav>

      <div className="toolbar__spacer" />
      <button onClick={handleSave}>Save</button>
      <button onClick={handleExport}>Export World JSON…</button>
      <button onClick={close}>Close project</button>
    </div>
  )
}
