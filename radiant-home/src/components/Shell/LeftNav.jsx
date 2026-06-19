import { useApp } from '../../context/AppContext'
import {
  Rocket, Settings, Layers,
  LayoutDashboard, GitBranch, Database, AlertTriangle,
  Bot, Users, Activity, ShieldCheck, ArrowLeft, Upload
} from 'lucide-react'
import './LeftNav.css'

const PORTAL_NAV = [
  { key: 'launchpad', label: 'Launchpad',        icon: Rocket  },
  { key: 'ecosystem', label: 'Live Architecture', icon: Layers  },
  { key: 'config',    label: 'Configure',         icon: Settings },
]

const NEXUS_NAV = [
  {
    group: 'NEXUS',
    items: [
      { key: 'nexus-dashboard', label: 'Dashboard',    icon: LayoutDashboard },
      { key: 'nexus-pipelines', label: 'Pipelines',    icon: GitBranch,     badge: 4 },
      { key: 'nexus-explorer',  label: 'Data Explorer', icon: Database },
      { key: 'nexus-intake',    label: 'Intake Studio', icon: Upload, badge: 3 },
      { key: 'nexus-alerts',    label: 'Alerts',        icon: AlertTriangle, badge: 3 },
      { key: 'nexus-activity',  label: 'Activity Log', icon: Activity },
    ],
  },
  {
    group: 'TOOLS',
    items: [
      { key: 'nexus-aiops',      label: 'AI Ops',    icon: Bot },
      { key: 'nexus-compliance', label: 'Compliance', icon: ShieldCheck },
      { key: 'nexus-admin',      label: 'Admin',      icon: Users },
    ],
  },
]

export default function LeftNav() {
  const { appSection, currentScreen, navigate, exitNexus, navCollapsed } = useApp()
  const isNexus = appSection === 'nexus'

  return (
    <nav className={`leftnav ${navCollapsed ? 'leftnav--collapsed' : ''}`}>

      {/* ── NEXUS section nav ── */}
      {isNexus && (
        <>
          <button className="nav-back-btn" onClick={exitNexus} title="Back to Portal">
            <ArrowLeft size={14} />
            {!navCollapsed && <span>Back to Portal</span>}
          </button>

          {!navCollapsed && (
            <div className="nav-nexus-header">
              <span className="nav-nexus-title">Radiant Nexus</span>
              <span className="nav-nexus-sub">Data Foundation</span>
            </div>
          )}

          {NEXUS_NAV.map(section => (
            <div className="nav-section" key={section.group}>
              {!navCollapsed && <span className="nav-section-label">{section.group}</span>}
              {section.items.map(item => {
                const Icon = item.icon
                const active = currentScreen === item.key
                return (
                  <button
                    key={item.key}
                    className={`nav-item ${active ? 'nav-item--active' : ''}`}
                    onClick={() => navigate(item.key)}
                    title={navCollapsed ? item.label : undefined}
                  >
                    <Icon size={15} className="nav-icon" />
                    {!navCollapsed && <span className="nav-label">{item.label}</span>}
                    {!navCollapsed && item.badge
                      ? <span className="nav-badge">{item.badge}</span>
                      : null}
                  </button>
                )
              })}
            </div>
          ))}
        </>
      )}

      {/* ── PORTAL section nav ── */}
      {!isNexus && (
        <>
          <div className="nav-section nav-section--portal">
            {!navCollapsed && <span className="nav-section-label">RADIANT PORTAL</span>}
            {PORTAL_NAV.map(item => {
              const Icon = item.icon
              const active = currentScreen === item.key
              return (
                <button
                  key={item.key}
                  className={`nav-item ${active ? 'nav-item--active' : ''}`}
                  onClick={() => navigate(item.key)}
                  title={navCollapsed ? item.label : undefined}
                >
                  <Icon size={15} className="nav-icon" />
                  {!navCollapsed && <span className="nav-label">{item.label}</span>}
                </button>
              )
            })}
          </div>

          {!navCollapsed && (
            <div className="nav-nexus-note">
              <span>Pipelines · Data Sources · Alerts</span>
              <span className="nav-nexus-sub">→ Inside Radiant Nexus</span>
            </div>
          )}
        </>
      )}
    </nav>
  )
}
