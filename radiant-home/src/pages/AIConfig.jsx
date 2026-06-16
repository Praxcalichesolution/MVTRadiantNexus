import { useState } from 'react'
import { Bot, CheckCircle, XCircle, Zap, Eye, EyeOff, RefreshCw,
         Cpu, Globe, Server, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext'
import './AIConfig.css'

const AGENTS = [
  { key: 'chat_copilot',         name: 'Chat Copilot',          category: 'Global',   desc: 'Context-aware assistant. Knows current screen, record, and session.' },
  { key: 'daily_briefing',       name: 'Daily Briefing',         category: 'Global',   desc: 'Generates the morning platform brief on the dashboard.' },
  { key: 'pipeline_analyst',     name: 'Pipeline Analyst',       category: 'Nexus',    desc: 'Analyses pipeline health, failure root causes, and throughput.' },
  { key: 'source_inspector',     name: 'Source Inspector',       category: 'Nexus',    desc: 'Reviews data source connectivity, schema drift, and sync status.' },
  { key: 'alert_triage',         name: 'Alert Triage',           category: 'Nexus',    desc: 'Prioritises open alerts and suggests resolution paths.' },
  { key: 'data_model_guide',     name: 'Data Model Guide',       category: 'Nexus',    desc: 'Explains the Nexus canonical data model and field mappings.' },
  { key: 'module_health_scan',   name: 'Module Health Scan',     category: 'Platform', desc: 'Checks all module health endpoints and summarises status.' },
]

const PROVIDER_ICONS = { claude: Sparkles, openai: Globe, local: Server }

function ProviderCard({ provider, active, onActivate, onUpdate }) {
  const [showKey, setShowKey] = useState(false)
  const [expanded, setExpanded] = useState(active)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const Icon = PROVIDER_ICONS[provider.key] || Bot

  const test = async () => {
    setTesting(true)
    await new Promise(r => setTimeout(r, 1200))
    setTestResult(provider.key === 'local' ? 'error' : 'ok')
    setTesting(false)
  }

  return (
    <div className={`provider-card ${active ? 'provider-card--active' : ''}`}>
      <div className="provider-header" onClick={() => setExpanded(p => !p)}>
        <div className="provider-icon-wrap">
          <Icon size={16} />
        </div>
        <div className="provider-title-block">
          <span className="provider-name">{provider.name}</span>
          <span className="provider-model">{provider.model}</span>
        </div>
        <div className="provider-header-right">
          {active && <span className="active-badge">Active</span>}
          {!active && (
            <button className="activate-btn" onClick={e => { e.stopPropagation(); onActivate(provider.key) }}>
              Set Active
            </button>
          )}
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </div>

      {expanded && (
        <div className="provider-body">
          <div className="provider-form">
            <div className="form-row">
              <label className="form-label">HOST URL</label>
              <input className="form-input" defaultValue={provider.host} />
            </div>
            <div className="form-row">
              <label className="form-label">MODEL</label>
              <input className="form-input" defaultValue={provider.model} />
            </div>
            <div className="form-row">
              <label className="form-label">API KEY</label>
              <div className="key-input-wrap">
                <input className="form-input key-input" type={showKey ? 'text' : 'password'}
                       defaultValue="sk-••••••••••••••••••••••" />
                <button className="key-toggle" onClick={() => setShowKey(p => !p)}>
                  {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </div>
            <div className="form-row-inline">
              <div className="form-row">
                <label className="form-label">TEMPERATURE</label>
                <input className="form-input form-input--sm" type="number" step={0.1} min={0} max={2} defaultValue={provider.temperature} />
              </div>
              <div className="form-row">
                <label className="form-label">MAX TOKENS</label>
                <input className="form-input form-input--sm" type="number" defaultValue={provider.maxTokens} />
              </div>
            </div>
          </div>
          <div className="provider-actions">
            <button className="btn-secondary" onClick={test} disabled={testing}>
              {testing ? <RefreshCw size={12} className="spin" /> : <Zap size={12} />}
              {testing ? 'Testing…' : 'Test Connection'}
            </button>
            {testResult === 'ok'    && <span className="test-ok"><CheckCircle size={12} /> Connected</span>}
            {testResult === 'error' && <span className="test-err"><XCircle size={12} /> Failed — check URL and key</span>}
            <button className="btn-primary">Save</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function AIConfig() {
  const { aiProviders, setAIProviders } = useApp()

  const activate = (key) => {
    setAIProviders(prev => prev.map(p => ({ ...p, active: p.key === key })))
  }

  return (
    <div className="aiconfig-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Ops</h1>
          <p className="page-sub">Provider configuration, agent catalog, and context model settings</p>
        </div>
      </div>

      <div className="aiconfig-section">
        <h2 className="section-title">AI Providers</h2>
        <p className="section-sub">Configure which LLM provider powers the copilot and agents. Only one can be active at a time.</p>
        <div className="provider-list">
          {aiProviders.map(p => (
            <ProviderCard key={p.key} provider={p} active={p.active}
                          onActivate={activate} onUpdate={() => {}} />
          ))}
        </div>
      </div>

      <div className="aiconfig-section">
        <h2 className="section-title">Agent Catalog</h2>
        <p className="section-sub">Named agents with specific roles. Each agent has its own system prompt, context scope, and output style.</p>
        <table className="agent-table">
          <thead>
            <tr>
              <th>Agent</th>
              <th>Category</th>
              <th>Description</th>
              <th>Key</th>
            </tr>
          </thead>
          <tbody>
            {AGENTS.map(a => (
              <tr key={a.key}>
                <td><span className="agent-name">{a.name}</span></td>
                <td><span className={`agent-cat agent-cat--${a.category.toLowerCase()}`}>{a.category}</span></td>
                <td className="text-secondary">{a.desc}</td>
                <td><code className="agent-key">{a.key}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="aiconfig-section">
        <h2 className="section-title">Context Model</h2>
        <p className="section-sub">What the AI knows about your session at all times.</p>
        <div className="context-grid">
          {['Current screen', 'Open record / entity', 'Last user action', 'Session history',
            'User role', 'Active module', 'Live pipeline metrics', 'Open alerts count'].map(item => (
            <div className="context-item" key={item}>
              <CheckCircle size={12} className="context-check" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
