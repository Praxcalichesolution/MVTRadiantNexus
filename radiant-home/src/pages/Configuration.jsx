import { useState } from 'react'
import { Save, RotateCcw, ExternalLink, CheckCircle, XCircle,
         Eye, EyeOff, Activity, Database, TrendingUp, BarChart2, Shield } from 'lucide-react'
import { useApp } from '../context/AppContext'
import './Configuration.css'

const MODULE_ICONS = {
  nexus:  { icon: Database,  color: 'var(--accent)'   },
  mvt:    { icon: TrendingUp, color: 'var(--accent-2)' },
  trader: { icon: BarChart2, color: 'var(--accent-3)'  },
  credit: { icon: Shield,    color: 'var(--text-muted)'},
  risk:   { icon: Activity,  color: 'var(--risk-warn)' },
}

function ModuleConfigRow({ moduleKey, config, onUpdate }) {
  const [localUrl, setLocalUrl] = useState(config.url)
  const [saved, setSaved] = useState(true)
  const meta = MODULE_ICONS[moduleKey]
  const Icon = meta.icon

  const handleSave = () => {
    onUpdate(moduleKey, { url: localUrl })
    setSaved(true)
  }

  const testConnection = async () => {
    // In real app: ping config.url + '/health'
    alert(`Testing connection to ${localUrl}…\n\n(In production this pings the /health endpoint)`)
  }

  return (
    <div className="config-row">
      <div className="config-row-label">
        <div className="config-icon" style={{ background: `${meta.color}20`, border: `1px solid ${meta.color}40` }}>
          <Icon size={14} style={{ color: meta.color }} />
        </div>
        <div>
          <span className="config-name">{config.label}</span>
          {config.required && <span className="required-badge">Required</span>}
        </div>
      </div>

      <div className="config-controls">
        <label className="toggle-label">
          <input
            type="checkbox"
            checked={config.enabled}
            disabled={config.required}
            onChange={e => onUpdate(moduleKey, { enabled: e.target.checked })}
          />
          <span className="toggle-track">
            <span className="toggle-thumb" />
          </span>
          <span className="toggle-text">{config.enabled ? 'Enabled' : 'Disabled'}</span>
        </label>

        <div className="url-input-wrap">
          <input
            className="url-input"
            value={localUrl}
            onChange={e => { setLocalUrl(e.target.value); setSaved(false) }}
            placeholder="http://localhost:5173"
          />
          <button className="url-test-btn" onClick={testConnection} title="Test connection">
            <ExternalLink size={12} />
          </button>
        </div>

        <button
          className={`save-btn ${saved ? 'save-btn--saved' : 'save-btn--dirty'}`}
          onClick={handleSave}
          disabled={saved}
        >
          {saved ? <><CheckCircle size={12} /> Saved</> : <><Save size={12} /> Save</>}
        </button>
      </div>
    </div>
  )
}

export default function Configuration() {
  const { moduleConfig, updateModuleConfig } = useApp()

  return (
    <div className="config-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Configuration</h1>
          <p className="page-sub">Module URLs, enable/disable settings, and platform integration options</p>
        </div>
      </div>

      <div className="config-section">
        <div className="config-section-header">
          <h2 className="config-section-title">Module URLs</h2>
          <p className="config-section-sub">Set the host URL for each deployed module. Claude will ping these to show live status in the portal.</p>
        </div>
        <div className="config-rows">
          {Object.entries(moduleConfig).map(([key, cfg]) => (
            <ModuleConfigRow key={key} moduleKey={key} config={cfg} onUpdate={updateModuleConfig} />
          ))}
        </div>
      </div>

      <div className="config-section">
        <div className="config-section-header">
          <h2 className="config-section-title">Health Check Settings</h2>
          <p className="config-section-sub">Configure how the portal checks each module's availability.</p>
        </div>
        <div className="config-form">
          <div className="form-row">
            <label className="form-label">HEALTH CHECK ENDPOINT</label>
            <input className="form-input" defaultValue="/api/health" />
          </div>
          <div className="form-row">
            <label className="form-label">POLL INTERVAL (seconds)</label>
            <input className="form-input" type="number" defaultValue={30} min={5} max={300} />
          </div>
          <div className="form-row">
            <label className="form-label">TIMEOUT (ms)</label>
            <input className="form-input" type="number" defaultValue={3000} />
          </div>
          <button className="btn-secondary"><Save size={13} /> Save Settings</button>
        </div>
      </div>

      <div className="config-section">
        <div className="config-section-header">
          <h2 className="config-section-title">Nexus Data Foundation Settings</h2>
          <p className="config-section-sub">Database connection and data model configuration for the central data foundation.</p>
        </div>
        <div className="config-form">
          <div className="form-row">
            <label className="form-label">DATABASE HOST</label>
            <input className="form-input" defaultValue="localhost" />
          </div>
          <div className="form-row">
            <label className="form-label">DATABASE PORT</label>
            <input className="form-input" type="number" defaultValue={5432} />
          </div>
          <div className="form-row">
            <label className="form-label">DATABASE NAME</label>
            <input className="form-input" defaultValue="radiant_nexus" />
          </div>
          <div className="form-row">
            <label className="form-label">SCHEMA</label>
            <input className="form-input" defaultValue="public" />
          </div>
          <button className="btn-primary"><Save size={13} /> Save & Test Connection</button>
        </div>
      </div>
    </div>
  )
}
