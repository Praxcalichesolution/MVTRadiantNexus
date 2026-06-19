import {
  ArrowRight,
  Bot,
  CalendarDays,
  Database,
  FileSpreadsheet,
  GitBranch,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Waves,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../context/AppContext'
import {
  BUSINESS_RULES,
  DOWNSTREAM_PRODUCTS,
  MEDALLION_LAYERS,
  RIGHT_ANGLE_TABLES,
} from '../data/nexusBlueprint'
import './Dashboard.css'

const LOAD_TREND = [
  { window: '00:00', bronze: 120, silver: 44, gold: 18 },
  { window: '04:00', bronze: 180, silver: 76, gold: 32 },
  { window: '08:00', bronze: 260, silver: 116, gold: 54 },
  { window: '12:00', bronze: 340, silver: 168, gold: 72 },
  { window: '16:00', bronze: 428, silver: 214, gold: 96 },
  { window: 'Now', bronze: 392, silver: 205, gold: 91 },
]

const SOURCE_BARS = [
  { name: 'RightAngle', score: 98, latency: 180, volume: 1.82 },
  { name: 'Excel Uploads', score: 86, latency: 310, volume: 0.24 },
  { name: 'PDF Intake', score: 82, latency: 420, volume: 0.12 },
  { name: 'Bronze Rules', score: 94, latency: 140, volume: 0.91 },
  { name: 'Silver Publish', score: 88, latency: 225, volume: 0.66 },
  { name: 'Gold Refresh', score: 92, latency: 160, volume: 0.41 },
]

const VOLUME_WAVE = [
  { point: 'Mon', volume: 1.9, records: 0.32 },
  { point: 'Tue', volume: 2.6, records: 0.41 },
  { point: 'Wed', volume: 2.3, records: 0.39 },
  { point: 'Thu', volume: 3.4, records: 0.57 },
  { point: 'Fri', volume: 4.1, records: 0.72 },
  { point: 'Sat', volume: 3.6, records: 0.61 },
  { point: 'Sun', volume: 2.8, records: 0.46 },
]

const HEATMAP_WINDOWS = ['00', '04', '08', '12', '16', '20']
const SOURCE_HEATMAP = [
  { source: 'RightAngle', intensity: [0.68, 0.84, 0.96, 0.91, 0.88, 0.73] },
  { source: 'Excel', intensity: [0.12, 0.24, 0.18, 0.41, 0.52, 0.16] },
  { source: 'PDF', intensity: [0.08, 0.14, 0.12, 0.35, 0.44, 0.11] },
  { source: 'Schedules', intensity: [0.42, 0.51, 0.65, 0.83, 0.72, 0.48] },
  { source: 'Invoices', intensity: [0.28, 0.32, 0.44, 0.61, 0.74, 0.56] },
  { source: 'Risk', intensity: [0.18, 0.21, 0.38, 0.57, 0.49, 0.36] },
]

function statusClass(status) {
  return status.toLowerCase().replace(/\s+/g, '-')
}

function sourceTotals() {
  return RIGHT_ANGLE_TABLES.reduce((sum, table) => sum + table.rows, 0)
}

function formatToday() {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())
}

function metricToneClass(tone) {
  return `metric-card--${tone}`
}

export default function Dashboard() {
  const { addChatMessage, navigate, setCopilotOpen } = useApp()
  const totalRawRows = sourceTotals()
  const kpis = [
    { label: 'Source systems', value: '6', detail: 'RightAngle + analyst intake', tone: 'cyan' },
    { label: 'Loaded volume', value: '4.1M', detail: 'Simulated bbl equivalent today', tone: 'violet' },
    { label: 'Raw rows', value: String(totalRawRows), detail: 'Confirmed RightAngle table count', tone: 'amber' },
    { label: 'As of date', value: formatToday(), detail: 'Dashboard telemetry snapshot', tone: 'emerald' },
  ]

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Nexus Medallion Command</h1>
          <p className="page-sub">
            RightAngle is the entry point into Bronze. Silver normalizes the business model.
            Gold serves Segment P&L, Trader, Credit, and Risk.
          </p>
        </div>
        <div className="page-actions">
          <button className="btn-secondary" onClick={() => navigate('nexus-explorer')}>
            <Database size={13} /> Explore Data
          </button>
          <button className="btn-primary" onClick={() => navigate('nexus-intake')}>
            <FileSpreadsheet size={13} /> Open Intake Studio
          </button>
        </div>
      </div>

      <section className="hero-card hero-card--medallion">
        <div className="hero-content">
          <div className="hero-main">
            <div className="hero-kicker">Entry point to modern warehouse</div>
            <h2 className="hero-title">
              RightAngle raw tables land first, AI-assisted uploads join the same governed path,
              and every downstream module keeps lineage back to source.
            </h2>
            <p className="hero-summary">
              Confirmed raw RightAngle objects in <code>MVT_datafoundation</code>: <code>dbo.RA_Trades</code>,
              <code> dbo.RA_Schedules</code>, <code>dbo.RA_Invoices</code>, <code>dbo.RA_Positions</code>,
              and <code>dbo.RA_RiskMetrics</code>.
            </p>

            <div className="hero-flow">
              <div className="hero-node hero-node--source">
                <span className="hero-node-label">Source</span>
                <strong>RightAngle ETRM</strong>
                <span>Trades, schedules, invoices, positions, risk</span>
              </div>
              <ArrowRight size={18} className="hero-arrow" />
              <div className="hero-node hero-node--bronze">
                <span className="hero-node-label">Bronze</span>
                <strong>Raw + lineage</strong>
                <span>Batch, table, record key, payload, source file</span>
              </div>
              <ArrowRight size={18} className="hero-arrow" />
              <div className="hero-node hero-node--silver">
                <span className="hero-node-label">Silver</span>
                <strong>Canonical entities</strong>
                <span>Trade, schedule, invoice, position, risk</span>
              </div>
              <ArrowRight size={18} className="hero-arrow" />
              <div className="hero-node hero-node--gold">
                <span className="hero-node-label">Gold</span>
                <strong>Module marts</strong>
                <span>Segment P&amp;L, Trader, Credit, Risk</span>
              </div>
            </div>
          </div>

          <aside className="hero-side">
            <div className="hero-side-card">
              <div className="hero-side-title">
                <Sparkles size={14} />
                AI intake signal
              </div>
              <p>
                Excel and PDF uploads can land in the same Bronze schema, get classified by AI,
                and route to the right Silver entity with human review when confidence is low.
              </p>
              <button
                className="brief-btn"
                onClick={() => {
                  addChatMessage('user', 'Show me how Excel and PDF uploads are routed through Bronze, Silver, and Gold.')
                  setCopilotOpen(true)
                }}
              >
                <Bot size={12} /> Ask AI about intake
              </button>
            </div>
            <div className="hero-metrics">
              <div className="hero-metric">
                <span className="hero-metric-val">5</span>
                <span className="hero-metric-lbl">RIGHTANGLE RAW TABLES</span>
              </div>
              <div className="hero-metric">
                <span className="hero-metric-val">3</span>
                <span className="hero-metric-lbl">MEDALLION LAYERS</span>
              </div>
              <div className="hero-metric">
                <span className="hero-metric-val">3</span>
                <span className="hero-metric-lbl">DOWNSTREAM MODULES</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="kpi-ribbon">
        {kpis.map((kpi) => (
          <article key={kpi.label} className={`metric-card ${metricToneClass(kpi.tone)}`}>
            <span className="metric-card-label">{kpi.label}</span>
            <strong className="metric-card-value">{kpi.value}</strong>
            <span className="metric-card-detail">{kpi.detail}</span>
          </article>
        ))}
      </section>

      <section className="visual-grid">
        <article className="panel panel--viz panel--viz-large">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Loaded volume pulse</span>
              <h2 className="panel-title">Bronze, Silver, and Gold movement through the day</h2>
            </div>
            <div className="panel-header-chip">
              <CalendarDays size={13} />
              Today
            </div>
          </div>
          <div className="chart-shell">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={LOAD_TREND} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="bronzeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.04} />
                  </linearGradient>
                  <linearGradient id="silverFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0.04} />
                  </linearGradient>
                  <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#facc15" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#facc15" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.12)" vertical={false} />
                <XAxis dataKey="window" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    boxShadow: 'var(--shadow-card)',
                  }}
                />
                <Area type="monotone" dataKey="bronze" stroke="#f97316" strokeWidth={2.4} fill="url(#bronzeFill)" />
                <Area type="monotone" dataKey="silver" stroke="#22c55e" strokeWidth={2.2} fill="url(#silverFill)" />
                <Area type="monotone" dataKey="gold" stroke="#facc15" strokeWidth={2} fill="url(#goldFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel panel--viz">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Source sync score</span>
              <h2 className="panel-title">Active source and stage health</h2>
            </div>
          </div>
          <div className="chart-shell chart-shell--compact">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={SOURCE_BARS} layout="vertical" margin={{ top: 8, right: 8, left: 12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} width={88} />
                <Tooltip
                  formatter={(value, key, item) => {
                    if (key === 'score') return [`${value}%`, 'Sync score']
                    if (key === 'latency') return [`${value} ms`, 'Latency']
                    return [value, item?.name]
                  }}
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    boxShadow: 'var(--shadow-card)',
                  }}
                />
                <Bar dataKey="score" radius={[0, 10, 10, 0]} fill="url(#syncGradient)" animationDuration={1600} />
                <defs>
                  <linearGradient id="syncGradient" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#22c55e" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="visual-grid">
        <article className="panel panel--viz panel--viz-large">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Source intensity heat map</span>
              <h2 className="panel-title">Simulated source activity by window</h2>
            </div>
            <div className="panel-header-chip">
              <Waves size={13} />
              Live-feel telemetry
            </div>
          </div>
          <div className="heatmap-card">
            <div className="heatmap-head">
              <span className="heatmap-source-label">Source</span>
              {HEATMAP_WINDOWS.map((window) => (
                <span key={window} className="heatmap-time-label">{window}</span>
              ))}
            </div>
            {SOURCE_HEATMAP.map((row) => (
              <div key={row.source} className="heatmap-row">
                <span className="heatmap-row-label">{row.source}</span>
                {row.intensity.map((value, index) => (
                  <span
                    key={`${row.source}-${HEATMAP_WINDOWS[index]}`}
                    className="heatmap-cell"
                    style={{
                      '--intensity': value,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </article>

        <article className="panel panel--viz">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Weekly lift</span>
              <h2 className="panel-title">Volume and record wave</h2>
            </div>
          </div>
          <div className="chart-shell chart-shell--compact">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={VOLUME_WAVE} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.12)" vertical={false} />
                <XAxis dataKey="point" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis yAxisId="left" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    boxShadow: 'var(--shadow-card)',
                  }}
                />
                <Line yAxisId="left" type="monotone" dataKey="volume" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4, fill: '#06b6d4' }} activeDot={{ r: 6 }} />
                <Line yAxisId="right" type="monotone" dataKey="records" stroke="#a78bfa" strokeWidth={2.4} dot={{ r: 3, fill: '#a78bfa' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="layer-grid">
        {MEDALLION_LAYERS.map((layer) => (
          <article key={layer.key} className={`layer-card layer-card--${layer.key}`}>
            <div className="layer-card-top">
              <div>
                <span className="layer-chip">{layer.title}</span>
                <h3>{layer.tagline}</h3>
              </div>
              <span className={`status-pill status-pill--${statusClass(layer.status)}`}>{layer.status}</span>
            </div>
            <p>{layer.summary}</p>
            <div className="layer-records">{layer.records}</div>
            <div className="entity-group">
              {layer.entities.map((entity) => (
                <span key={entity} className="entity-pill">{entity}</span>
              ))}
            </div>
            <ul className="plain-list">
              {layer.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <div className="content-grid">
        <section className="panel panel--wide">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">RightAngle raw inventory</span>
              <h2 className="panel-title">What is already landing from the ETRM system</h2>
            </div>
          </div>
          <div className="raw-table-list">
            {RIGHT_ANGLE_TABLES.map((table) => (
              <article key={table.name} className="raw-table-card">
                <div className="raw-table-top">
                  <div>
                    <h3>{table.name}</h3>
                    <p>{table.grain}</p>
                  </div>
                  <span className="raw-row-count">{table.rows} rows</span>
                </div>
                <div className="entity-group">
                  {table.keys.map((field) => (
                    <span key={field} className="entity-pill entity-pill--muted">{field}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">Business rules</span>
              <h2 className="panel-title">Controls that move Bronze to Silver</h2>
            </div>
          </div>
          <div className="rule-stack">
            {BUSINESS_RULES.map((rule) => (
              <article key={rule.code} className="rule-card">
                <div className="rule-top">
                  <code>{rule.code}</code>
                  <span className={`severity-pill severity-pill--${rule.severity.toLowerCase()}`}>{rule.severity}</span>
                </div>
                <p>{rule.rule}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <span className="panel-kicker">Activation layer</span>
            <h2 className="panel-title">How Gold serves the other modules</h2>
          </div>
        </div>
        <div className="product-grid">
          {DOWNSTREAM_PRODUCTS.map((product) => (
            <article key={product.name} className="product-card">
              <div className="product-top">
                <div className="product-icon">
                  <PackageCheck size={16} />
                </div>
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.purpose}</p>
                </div>
              </div>
              <div className="entity-group">
                {product.marts.map((mart) => (
                  <span key={mart} className="entity-pill entity-pill--gold">{mart}</span>
                ))}
              </div>
              <ul className="plain-list">
                {product.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="panel panel--cta">
        <div className="cta-copy">
          <span className="panel-kicker">Next platform moves</span>
          <h2 className="panel-title">This repo now includes the SQL warehouse blueprint and matching product story.</h2>
          <p>
            The database design lives in <code>warehouse/mvt_medallion_blueprint.sql</code>.
            The UI now makes the lineage path explicit: RightAngle and uploads enter Bronze, transform under
            rules in Silver, and activate as Gold marts for each module.
          </p>
        </div>
        <div className="cta-actions">
          <button className="btn-secondary" onClick={() => navigate('nexus-pipelines')}>
            <GitBranch size={13} /> View pipeline lanes
          </button>
          <button className="btn-secondary" onClick={() => navigate('nexus-explorer')}>
            <ShieldCheck size={13} /> Inspect raw records
          </button>
        </div>
      </section>
    </div>
  )
}
