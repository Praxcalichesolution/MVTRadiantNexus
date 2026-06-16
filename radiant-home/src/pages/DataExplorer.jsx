import { useState } from 'react'
import { ArrowRightLeft, Database, Search, TableProperties } from 'lucide-react'
import { EXPLORER_DOMAINS, RIGHT_ANGLE_TABLES } from '../data/nexusBlueprint'
import './DataExplorer.css'

export default function DataExplorer() {
  const [selectedTable, setSelectedTable] = useState(RIGHT_ANGLE_TABLES[0])
  const [search, setSearch] = useState('')

  const filteredTables = RIGHT_ANGLE_TABLES.filter((table) =>
    table.name.toLowerCase().includes(search.toLowerCase()) ||
    table.keys.some((field) => field.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="explorer-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Explorer</h1>
          <p className="page-sub">
            Explore the RightAngle raw tables that currently act as the entry point into the warehouse.
          </p>
        </div>
      </div>

      <section className="explorer-hero">
        <div>
          <span className="panel-kicker">Lineage-first exploration</span>
          <h2>Start with a raw table, then trace how it should become a normalized product entity.</h2>
        </div>
        <div className="search-box">
          <Search size={14} className="search-icon" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="search-input"
            placeholder="Search raw tables or fields"
          />
        </div>
      </section>

      <div className="content-grid">
        <section className="panel panel--sidebar">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Raw sources</span>
              <h2 className="panel-title">RightAngle tables</h2>
            </div>
          </div>
          <div className="table-nav">
            {filteredTables.map((table) => (
              <button
                key={table.name}
                className={`table-nav-item ${selectedTable.name === table.name ? 'table-nav-item--active' : ''}`}
                onClick={() => setSelectedTable(table)}
              >
                <TableProperties size={14} />
                <div>
                  <strong>{table.name}</strong>
                  <span>{table.grain}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="panel panel--main">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Selected raw table</span>
              <h2 className="panel-title">{selectedTable.name}</h2>
            </div>
            <span className="raw-row-count">{selectedTable.rows} rows</span>
          </div>

          <div className="detail-grid">
            <article className="detail-card">
              <div className="detail-card-title">
                <Database size={14} />
                Business grain
              </div>
              <p>{selectedTable.grain}</p>
            </article>
            <article className="detail-card">
              <div className="detail-card-title">
                <ArrowRightLeft size={14} />
                Silver destination
              </div>
              <p>
                {selectedTable.name === 'dbo.RA_Trades' && 'silver.trade'}
                {selectedTable.name === 'dbo.RA_Schedules' && 'silver.schedule'}
                {selectedTable.name === 'dbo.RA_Invoices' && 'silver.invoice'}
                {selectedTable.name === 'dbo.RA_Positions' && 'silver.position_snapshot'}
                {selectedTable.name === 'dbo.RA_RiskMetrics' && 'silver.risk_snapshot'}
              </p>
            </article>
          </div>

          <div className="entity-group">
            {selectedTable.keys.map((field) => (
              <span key={field} className="entity-pill">{field}</span>
            ))}
          </div>

          <div className="sample-wrap">
            <table className="sample-table">
              <thead>
                <tr>
                  {Object.keys(selectedTable.sample[0]).map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selectedTable.sample.map((row, index) => (
                  <tr key={`${selectedTable.name}-${index}`}>
                    {Object.entries(row).map(([column, value]) => (
                      <td key={column}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <span className="panel-kicker">Exploration domains</span>
            <h2 className="panel-title">How analysts should traverse the warehouse</h2>
          </div>
        </div>
        <div className="domain-grid">
          {EXPLORER_DOMAINS.map((domain) => (
            <article key={domain.domain} className="domain-card">
              <h3>{domain.domain}</h3>
              <p>{domain.narrative}</p>
              <div className="entity-group">
                <span className="entity-pill entity-pill--accent">Anchor: {domain.anchor}</span>
                {domain.entities.map((entity) => (
                  <span key={entity} className="entity-pill entity-pill--muted">{entity}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
