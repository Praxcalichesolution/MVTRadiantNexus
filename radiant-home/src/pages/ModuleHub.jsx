import { ExternalLink, CheckCircle, XCircle, AlertTriangle, Activity, Database,
         TrendingUp, BarChart2, Shield, Lock, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'
import './ModuleHub.css'

const MODULE_META = {
  nexus: {
    icon: Database,
    color: 'var(--accent)',
    dimColor: 'var(--accent-dim)',
    borderColor: 'rgba(6,182,212,0.4)',
    status: 'online',
    required: true,
    tagline: 'Central Data Foundation',
    description: 'The foundational data ingestion and transformation layer. Nexus connects all external source systems, normalises data into the canonical model, and serves live feeds to every downstream Radiant module.',
    stats: [
      { label: 'PIPELINES', value: '12' },
      { label: 'SOURCES', value: '8' },
      { label: 'RECORDS TODAY', value: '2.4M' },
    ],
    features: ['Dynamic pipeline builder', 'Schema mapping', 'AI anomaly detection', 'REST + SFTP + DB connectors'],
  },
  mvt: {
    icon: TrendingUp,
    color: 'var(--accent-2)',
    dimColor: 'var(--accent-2-dim)',
    borderColor: 'rgba(167,139,250,0.3)',
    status: 'online',
    required: false,
    tagline: 'Molecular Value Tracker',
    description: 'Tracks molecular-level commodity value metrics across trade positions. Integrates with Nexus to pull live price and volume data for PnL attribution and position analytics.',
    stats: [
      { label: 'POSITIONS', value: '1,842' },
      { label: 'DATA FEED', value: 'Live' },
      { label: 'LAST REFRESH', value: '4m ago' },
    ],
    features: ['Position analytics', 'PnL attribution', 'Market data integration', 'AI-driven insights'],
  },
  trader: {
    icon: BarChart2,
    color: 'var(--accent-3)',
    dimColor: 'rgba(249,115,22,0.12)',
    borderColor: 'rgba(249,115,22,0.3)',
    status: 'warn',
    required: false,
    tagline: 'Trader Desk',
    description: 'Front-office trading desk application with real-time execution support, limit checks, and deal capture. Consumes Nexus market data and risk feeds for pre-deal validation.',
    stats: [
      { label: 'ACTIVE DESKS', value: '4' },
      { label: 'DEALS TODAY', value: '138' },
      { label: 'HEALTH CHECK', value: 'Warn' },
    ],
    features: ['Deal capture', 'Pre-deal limit check', 'Real-time P&L', 'Execution workflow'],
  },
  credit: {
    icon: Shield,
    color: 'var(--text-muted)',
    dimColor: 'rgba(100,116,139,0.1)',
    borderColor: 'rgba(100,116,139,0.2)',
    status: 'offline',
    required: false,
    tagline: 'Credit Management',
    description: 'Counterparty credit risk management with limit monitoring, breach detection, and pre-deal credit checks. Requires Nexus for exposure data feeds.',
    stats: [
      { label: 'COUNTERPARTIES', value: '—' },
      { label: 'OPEN BREACHES', value: '—' },
      { label: 'STATUS', value: 'Not Deployed' },
    ],
    features: ['Credit limit management', 'Breach detection', 'Counterparty analytics', 'Pre-deal credit check'],
  },
  risk: {
    icon: Activity,
    color: '#e56f8f',
    dimColor: 'rgba(229,116,139,0.12)',
    borderColor: 'rgba(229,111,143,0.3)',
    status: 'offline',
    required: false,
    tagline: 'Risk',
    description: 'Centralized positions and market data monitoring with exposure views, limit context, and intraday risk workflows driven from the same shared foundation.',
    stats: [
      { label: 'POSITIONS', value: 'â€”' },
      { label: 'MARKETS', value: 'â€”' },
      { label: 'STATUS', value: 'Not Deployed' },
    ],
    features: ['Position monitoring', 'Market data integration', 'Risk limit tracking', 'Scenario context'],
  },
}

const STATUS_MAP = {
  online:  { icon: CheckCircle, label: 'Online',       color: 'var(--risk-safe)'      },
  warn:    { icon: AlertTriangle, label: 'Degraded',   color: 'var(--risk-warn)'      },
  offline: { icon: XCircle, label: 'Not Deployed',     color: 'var(--text-muted)'     },
}

function ModuleCard({ moduleKey, meta, config }) {
  const Icon = meta.icon
  const StatusIcon = STATUS_MAP[meta.status].icon
  const statusColor = STATUS_MAP[meta.status].color

  const launch = () => {
    if (config.enabled && config.url && meta.status !== 'offline') {
      window.open(config.url, '_blank')
    }
  }

  return (
    <div className={`module-card ${meta.required ? 'module-card--nexus' : ''}`}
         style={{ '--mod-color': meta.color, '--mod-dim': meta.dimColor, '--mod-border': meta.borderColor }}>
      {meta.required && (
        <div className="nexus-badge"><Star size={10} /> Foundation Layer — Required</div>
      )}
      <div className="module-card-header">
        <div className="module-icon-wrap" style={{ background: meta.dimColor, border: `1px solid ${meta.borderColor}` }}>
          <Icon size={20} style={{ color: meta.color }} />
        </div>
        <div className="module-title-block">
          <h3 className="module-name">Radiant – {meta.tagline}</h3>
          <div className="module-status">
            <StatusIcon size={12} style={{ color: statusColor }} />
            <span style={{ color: statusColor, fontSize: 12 }}>{STATUS_MAP[meta.status].label}</span>
          </div>
        </div>
        {meta.status !== 'offline' && (
          <div className="module-live-dot" style={{ background: meta.status === 'online' ? 'var(--risk-safe)' : 'var(--risk-warn)' }} />
        )}
      </div>

      <p className="module-desc">{meta.description}</p>

      <div className="module-stats">
        {meta.stats.map(s => (
          <div className="module-stat" key={s.label}>
            <span className="module-stat-val" style={{ color: meta.color }}>{s.value}</span>
            <span className="module-stat-lbl">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="module-features">
        {meta.features.map(f => (
          <span className="feature-chip" key={f}>{f}</span>
        ))}
      </div>

      <div className="module-footer">
        <span className="module-url">{config.url || 'Not configured'}</span>
        <button
          className={`module-launch-btn ${meta.status === 'offline' ? 'module-launch-btn--disabled' : ''}`}
          onClick={launch}
          disabled={meta.status === 'offline'}
        >
          {meta.status === 'offline' ? (
            <><Lock size={12} /> Not Available</>
          ) : (
            <><ExternalLink size={12} /> Launch</>
          )}
        </button>
      </div>
    </div>
  )
}

export default function ModuleHub() {
  const { moduleConfig } = useApp()

  return (
    <div className="module-hub">
      <div className="page-header">
        <div>
          <h1 className="page-title">Module Hub</h1>
          <p className="page-sub">All Radiant modules · Nexus is the required data foundation for every module</p>
        </div>
      </div>

      <div className="ecosystem-banner">
        <div className="eco-flow">
          <div className="eco-node eco-node--sources">
            <span className="eco-node-label">External Sources</span>
            <span className="eco-node-sub">SAP · Right Angle · Excel · SFTP · API</span>
          </div>
          <div className="eco-arrow">→</div>
          <div className="eco-node eco-node--nexus">
            <Database size={14} />
            <span className="eco-node-label">Radiant – Nexus</span>
            <span className="eco-node-sub">Data Foundation</span>
          </div>
          <div className="eco-arrow">→</div>
          <div className="eco-node eco-node--modules">
            <span className="eco-node-label">Application Modules</span>
            <span className="eco-node-sub">MVT · Trader Desk · Credit · Risk</span>
          </div>
        </div>
      </div>

      <div className="module-grid">
        {Object.entries(MODULE_META).map(([key, meta]) => (
          <ModuleCard key={key} moduleKey={key} meta={meta} config={moduleConfig[key] || {}} />
        ))}
      </div>
    </div>
  )
}
