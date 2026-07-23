import { useEffect, useState } from 'react'
import type { RecentProjectEntry } from '../../../shared/types'
import { useProjectStore } from '../state/projectStore'
import { useDefinitionsStore } from '../state/definitionsStore'
import { useWorldStore } from '../state/worldStore'

export default function StartScreen(): JSX.Element {
  const [recent, setRecent] = useState<RecentProjectEntry[]>([])
  const [newName, setNewName] = useState('New World')
  const [error, setError] = useState<string | null>(null)

  const load = useProjectStore((s) => s.load)
  const loadDefinitions = useDefinitionsStore((s) => s.load)
  const loadWorld = useWorldStore((s) => s.load)

  useEffect(() => {
    window.api.project.getRecent().then(setRecent)
  }, [])

  function applyResult(result: {
    path: string
    project: import('../../../shared/types').ProjectMeta
    definitions: import('../../../shared/types').Definitions
    world: import('../../../shared/types').World
  }): void {
    load(result.path, result.project)
    loadDefinitions(result.definitions)
    loadWorld(result.world)
  }

  async function handleNew(): Promise<void> {
    setError(null)
    const result = await window.api.project.new(newName.trim() || 'New World')
    if (result) applyResult(result)
  }

  async function handleOpen(): Promise<void> {
    setError(null)
    const result = await window.api.project.open()
    if (result) applyResult(result)
  }

  async function handleOpenRecent(path: string): Promise<void> {
    setError(null)
    const result = await window.api.project.openPath(path)
    if (result) applyResult(result)
    else setError(`Could not open project at ${path}`)
  }

  return (
    <div className="start-screen">
      <h1>Map Info Generator</h1>

      <section className="start-screen__section">
        <h2>New project</h2>
        <div className="start-screen__row">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} />
          <button onClick={handleNew}>Create…</button>
        </div>
      </section>

      <section className="start-screen__section">
        <h2>Open project</h2>
        <button onClick={handleOpen}>Choose folder…</button>
      </section>

      <section className="start-screen__section">
        <h2>Recent</h2>
        {recent.length === 0 && <p className="muted">No recent projects yet.</p>}
        <ul className="start-screen__recent">
          {recent.map((r) => (
            <li key={r.path}>
              <button onClick={() => handleOpenRecent(r.path)}>
                {r.name} <span className="muted">{r.path}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {error && <p className="error">{error}</p>}
    </div>
  )
}
