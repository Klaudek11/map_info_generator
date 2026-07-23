import { useUiStore } from '../state/uiStore'
import { useDefinitionsStore } from '../state/definitionsStore'
import { useWorldStore } from '../state/worldStore'

function recordLabel(values: Record<string, unknown>): string {
  const firstString = Object.values(values).find((v) => typeof v === 'string' && v.trim().length > 0)
  return typeof firstString === 'string' ? firstString : '(unnamed)'
}

export default function HexPropertiesPanel(): JSX.Element | null {
  const selectedHex = useUiStore((s) => s.selectedHex)
  const tables = useDefinitionsStore((s) => s.tables)
  const hexes = useWorldStore((s) => s.hexes)
  const setHexRef = useWorldStore((s) => s.setHexRef)

  if (!selectedHex) return null

  const hexData = hexes.find((h) => h.q === selectedHex.q && h.r === selectedHex.r)

  return (
    <aside className="hex-panel">
      <h3>
        Hex ({selectedHex.q}, {selectedHex.r})
      </h3>

      {tables.length === 0 && <p className="muted">No Data Tables yet. Create one in the Data Tables tab.</p>}

      {tables.map((table) => {
        const currentValue = hexData?.refs[table.id] ?? ''
        return (
          <label key={table.id} className="hex-panel__field">
            <span>{table.name}</span>
            <select
              value={currentValue ?? ''}
              onChange={(e) =>
                setHexRef(selectedHex.q, selectedHex.r, table.id, e.target.value || null)
              }
            >
              <option value="">— none —</option>
              {table.records.map((record) => (
                <option key={record.id} value={record.id}>
                  {recordLabel(record.values)}
                </option>
              ))}
            </select>
          </label>
        )
      })}
    </aside>
  )
}
