import { useState } from 'react'
import { Bot, ChevronRight, FileSpreadsheet, GitBranch, Layers3, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { BUSINESS_RULES, MEDALLION_LAYERS, PIPELINE_CATALOG } from '../data/nexusBlueprint'
import './Pipelines.css'

const FILTERS = ['all', 'bronze', 'silver', 'gold']

function laneClass(lane) {
  return lane.toLowerCase()
}

export default function Pipelines() {
  const { addChatMessage, navigate, setCopilotOpen } = useApp()
  const [filter, setFilter] = useState('all')

  const filtered = PIPELINE_CATALOG.filter((pipeline) => filter === 'all' || pipeline.lane.toLowerCase() === filter)

  return (
    <div className="pipelines-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Medallion Pipelines</h1>
          <p className="page-sub">
            Bronze receives RightAngle and manual uploads. Silver applies business logic.
            Gold activates marts for the operating modules.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn-secondary" onClick={() => navigate('nexus-intake')}>
            <FileSpreadsheet size={13} /> Intake Studio
          </button>
          <button
            className="btn-primary"
            onClick={() => {
              addChatMessage('user', 'Explain the medallion pipeline flow for RightAngle and manual uploads.')
              setCopilotOpen(true)
            }}
          >
            <Bot size={13} /> Explain Flow
          </button>
        </div>
      </div>

      <section className="pipeline-hero">
        <div className="pipeline-hero-copy">
          <span className="pipeline-kicker">Pipeline contract</span>
          <h2>Every lane must preserve lineage and prepare the next layer without leaking source complexity downstream.</h2>
          <p>
            RightAngle remains visible as the original system of record, while Excel and PDF uploads
            land in the same governed intake model and can be routed by AI into the canonical warehouse.
          </p>
        </div>
        <div className="pipeline-hero-metrics">
          {MEDALLION_LAYERS.map((layer) => (
            <div key={layer.key} className={`lane-metric lane-metric--${layer.key}`}>
              <span>{layer.title}</span>
              <strong>{layer.entities.length} entities</strong>
            </div>
          ))}
        </div>
      </section>

      <div className="filter-tabs">
        {FILTERS.map((item) => (
          <button
            key={item}
            className={`filter-tab ${filter === item ? 'filter-tab--active' : ''}`}
            onClick={() => setFilter(item)}
          >
            {item === 'all' ? 'All lanes' : `${item[0].toUpperCase()}${item.slice(1)} lane`}
          </button>
        ))}
      </div>

      <section className="pipeline-board">
        {filtered.map((pipeline) => (
          <article key={pipeline.id} className={`pipeline-card pipeline-card--${laneClass(pipeline.lane)}`}>
            <div className="pipeline-card-top">
              <div>
                <span className="pipeline-lane">{pipeline.lane}</span>
                <h3>{pipeline.name}</h3>
              </div>
              <span className={`pipeline-status pipeline-status--${pipeline.status}`}>{pipeline.status}</span>
            </div>
            <div className="pipeline-route">
              <span>{pipeline.source}</span>
              <ChevronRight size={14} />
              <strong>{pipeline.target}</strong>
            </div>
            <div className="pipeline-meta">
              <div>
                <span className="meta-label">Frequency</span>
                <strong>{pipeline.frequency}</strong>
              </div>
              <div>
                <span className="meta-label">Records</span>
                <strong>{pipeline.records}</strong>
              </div>
            </div>
            <div className="lineage-note">
              <GitBranch size={13} />
              <span>{pipeline.lineage}</span>
            </div>
          </article>
        ))}
      </section>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Transformation design</span>
              <h2 className="panel-title">Silver contracts by entity</h2>
            </div>
          </div>
          <div className="contract-stack">
            <article className="contract-card">
              <div className="contract-icon"><Layers3 size={16} /></div>
              <div>
                <h3>Trade lifecycle contract</h3>
                <p>
                  <code>DealId</code> is the common business anchor that links trades, schedules, and invoices.
                  Silver keeps the source keys while exposing normalized trade facts.
                </p>
              </div>
            </article>
            <article className="contract-card">
              <div className="contract-icon"><Sparkles size={16} /></div>
              <div>
                <h3>AI intake contract</h3>
                <p>
                  Excel and PDF uploads must first resolve to an entity type, confidence score, and target layer
                  before any Silver publish is allowed.
                </p>
              </div>
            </article>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Data quality gates</span>
              <h2 className="panel-title">Rules that block bad publishes</h2>
            </div>
          </div>
          <div className="rule-stack">
            {BUSINESS_RULES.map((rule) => (
              <article key={rule.code} className="rule-card">
                <div className="rule-code-row">
                  <code>{rule.code}</code>
                  <span className={`severity-pill severity-pill--${rule.severity.toLowerCase()}`}>{rule.severity}</span>
                </div>
                <p>{rule.rule}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
