import { Menu, Bell, Sun, Moon, Bot, Activity, ChevronRight, Database } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import './TopBar.css'

const PORTAL_KPIS = [
  { label: 'ACTIVE PIPELINES', value: '12',    color: 'var(--accent)'     },
  { label: 'DATA SOURCES',     value: '8',     color: 'var(--accent-2)'   },
  { label: 'OPEN ALERTS',      value: '3',     color: 'var(--risk-warn)'  },
]

const NEXUS_KPIS = [
  { label: 'PIPELINES',    value: '12',   color: 'var(--risk-safe)' },
  { label: 'SOURCES',      value: '8',    color: 'var(--accent)'    },
  { label: 'RECORDS TODAY',value: '2.4M', color: 'var(--accent-2)'  },
  { label: 'ALERTS',       value: '3',    color: 'var(--risk-warn)' },
]

export default function TopBar() {
  const { setNavCollapsed, setCopilotOpen,
          activeProvider, theme, toggleTheme, appSection, exitNexus, currentScreen, moduleConfig } = useApp()

  const isNexus = appSection === 'nexus'
  const isPortalLaunchpad = appSection === 'portal' && currentScreen === 'launchpad'
  const liveModules = Object.values(moduleConfig).filter((cfg) => cfg.enabled).length
  const totalModules = Object.keys(moduleConfig).length
  const portalKpis = [
    { label: 'MODULES LIVE', value: `${liveModules} / ${totalModules}`, color: 'var(--risk-safe)' },
    ...PORTAL_KPIS,
  ]
  const kpis = isNexus ? NEXUS_KPIS : portalKpis

  return (
    <header className={`topbar ${isPortalLaunchpad ? 'topbar--launchpad' : ''}`}>
      <div className="topbar-left">
        {!isPortalLaunchpad && (
          <button className="topbar-toggle" onClick={() => setNavCollapsed(p => !p)} aria-label="Toggle nav">
            <Menu size={18} />
          </button>
        )}

        {/* Breadcrumb: Portal / Nexus */}
        <div className="topbar-logo">
          {isNexus ? (
            <div className="topbar-breadcrumb">
              <button className="breadcrumb-portal" onClick={exitNexus}>RADIANT</button>
              <ChevronRight size={12} className="breadcrumb-sep" />
              <div className="breadcrumb-active">
                <Database size={12} />
                <span>NEXUS</span>
              </div>
            </div>
          ) : (
            <>
              <span className="logo-radiant">RADIANT</span>
              <span className="logo-platform">PLATFORM</span>
            </>
          )}
        </div>
      </div>

      <div className="topbar-kpis">
        {isPortalLaunchpad ? (
          <div className="topbar-focus-banner">
            <span className="topbar-focus-label">Platform model</span>
            <span className="topbar-focus-value">Radiant Nexus is required. Segment P&amp;L, Trader Desk, Credit, and Risk launch from the same shared data foundation.</span>
          </div>
        ) : (
          kpis.map(k => (
            <div className="kpi-chip" key={k.label}>
              <span className="kpi-label">{k.label}</span>
              <span className="kpi-value" style={{ color: k.color }}>{k.value}</span>
            </div>
          ))
        )}
      </div>

      <div className="topbar-right">
        <button
          className={`ai-badge ${activeProvider ? 'ai-badge--on' : 'ai-badge--off'}`}
          onClick={() => setCopilotOpen(p => !p)}
          title="Open AI Copilot"
        >
          <Bot size={13} />
          <span className="ai-badge-label">{activeProvider?.name ?? 'AI'}</span>
          <Activity size={11} className="ai-pulse" />
        </button>

        <button className="topbar-icon-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button className="topbar-icon-btn" title="Notifications">
          <Bell size={15} />
          <span className="notif-dot" />
        </button>

        <div className="topbar-avatar"><span>PB</span></div>
      </div>
    </header>
  )
}
