import { useState } from 'react'
import { useDefinitionsStore } from '../state/definitionsStore'
import type { CellValue, ColumnType } from '../../../shared/types'

const COLUMN_TYPES: ColumnType[] = ['string', 'number', 'boolean', 'float', 'date', 'enum']

function CellEditor({
  type,
  value,
  enumOptions,
  onChange
}: {
  type: ColumnType
  value: CellValue
  enumOptions?: string[]
  onChange: (value: CellValue) => void
}): JSX.Element {
  if (type === 'boolean') {
    return <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
  }
  if (type === 'number' || type === 'float') {
    return (
      <input
        type="number"
        step={type === 'float' ? 'any' : 1}
        value={value === null || value === undefined ? '' : Number(value)}
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      />
    )
  }
  if (type === 'date') {
    return (
      <input
        type="date"
        value={typeof value === 'string' ? value : ''}
        onChange={(e) => onChange(e.target.value || null)}
      />
    )
  }
  if (type === 'enum') {
    return (
      <select value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">—</option>
        {(enumOptions ?? []).map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    )
  }
  return (
    <input
      type="text"
      value={typeof value === 'string' ? value : ''}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export default function DataTables(): JSX.Element {
  const tables = useDefinitionsStore((s) => s.tables)
  const addTable = useDefinitionsStore((s) => s.addTable)
  const renameTable = useDefinitionsStore((s) => s.renameTable)
  const deleteTable = useDefinitionsStore((s) => s.deleteTable)
  const addColumn = useDefinitionsStore((s) => s.addColumn)
  const updateColumn = useDefinitionsStore((s) => s.updateColumn)
  const deleteColumn = useDefinitionsStore((s) => s.deleteColumn)
  const addRecord = useDefinitionsStore((s) => s.addRecord)
  const updateRecord = useDefinitionsStore((s) => s.updateRecord)
  const deleteRecord = useDefinitionsStore((s) => s.deleteRecord)

  const [activeTableId, setActiveTableId] = useState<string | null>(null)
  const [newColumnName, setNewColumnName] = useState('')
  const [newColumnType, setNewColumnType] = useState<ColumnType>('string')

  const activeTable = tables.find((t) => t.id === activeTableId) ?? null

  return (
    <div className="data-tables">
      <aside className="data-tables__sidebar">
        <button
          onClick={() => {
            const id = addTable('New Table')
            setActiveTableId(id)
          }}
        >
          + New table
        </button>
        <ul>
          {tables.map((table) => (
            <li key={table.id}>
              <button
                className={table.id === activeTableId ? 'active' : ''}
                onClick={() => setActiveTableId(table.id)}
              >
                {table.name} <span className="muted">({table.records.length})</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="data-tables__detail">
        {!activeTable && <p className="muted">Select or create a table.</p>}

        {activeTable && (
          <>
            <div className="data-tables__header">
              <input
                value={activeTable.name}
                onChange={(e) => renameTable(activeTable.id, e.target.value)}
              />
              <button
                onClick={() => {
                  deleteTable(activeTable.id)
                  setActiveTableId(null)
                }}
              >
                Delete table
              </button>
            </div>

            <div className="data-tables__columns-editor">
              <input
                placeholder="Column name"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
              />
              <select value={newColumnType} onChange={(e) => setNewColumnType(e.target.value as ColumnType)}>
                {COLUMN_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button
                onClick={() => {
                  if (!newColumnName.trim()) return
                  addColumn(activeTable.id, newColumnName.trim(), newColumnType)
                  setNewColumnName('')
                }}
              >
                + Add column
              </button>
            </div>

            <div className="data-tables__grid-wrap">
              <table className="data-tables__grid">
                <thead>
                  <tr>
                    {activeTable.columns.map((col) => (
                      <th key={col.id}>
                        <div className="data-tables__col-head">
                          <input
                            value={col.name}
                            onChange={(e) => updateColumn(activeTable.id, col.id, { name: e.target.value })}
                          />
                          <span className="muted">{col.type}</span>
                          {col.type === 'enum' && (
                            <input
                              placeholder="opt1,opt2,opt3"
                              defaultValue={(col.enumOptions ?? []).join(',')}
                              onBlur={(e) =>
                                updateColumn(activeTable.id, col.id, {
                                  enumOptions: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean)
                                })
                              }
                            />
                          )}
                          <button onClick={() => deleteColumn(activeTable.id, col.id)}>×</button>
                        </div>
                      </th>
                    ))}
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {activeTable.records.map((record) => (
                    <tr key={record.id}>
                      {activeTable.columns.map((col) => (
                        <td key={col.id}>
                          <CellEditor
                            type={col.type}
                            value={record.values[col.id] ?? null}
                            enumOptions={col.enumOptions}
                            onChange={(v) => updateRecord(activeTable.id, record.id, col.id, v)}
                          />
                        </td>
                      ))}
                      <td>
                        <button onClick={() => deleteRecord(activeTable.id, record.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button onClick={() => addRecord(activeTable.id)}>+ Add record</button>
          </>
        )}
      </section>
    </div>
  )
}
