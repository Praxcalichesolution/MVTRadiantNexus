import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import TopBar from './components/Shell/TopBar'
import LeftNav from './components/Shell/LeftNav'
import BottomAIBar from './components/Shell/BottomAIBar'
import CopilotDrawer from './components/Shell/CopilotDrawer'
import Login from './pages/Login'
// Portal screens
import Launchpad from './pages/Launchpad'
import Configuration from './pages/Configuration'
import Ecosystem from './pages/Ecosystem'
// Nexus screens
import Dashboard from './pages/Dashboard'
import Pipelines from './pages/Pipelines'
import DataExplorer from './pages/DataExplorer'
import IntakeStudio from './pages/IntakeStudio'
import AIConfig from './pages/AIConfig'
import Placeholder from './pages/Placeholder'
import './App.css'

const NEXUS_PLACEHOLDERS = {
  'nexus-alerts':     { title: 'Alerts',         sub: 'Platform-wide alert feed and incident management' },
  'nexus-activity':   { title: 'Activity Log',   sub: 'Audit trail of pipeline runs, data events, and user actions' },
  'nexus-compliance': { title: 'Compliance',      sub: 'Data governance, audit trails, and regulatory compliance' },
  'nexus-admin':      { title: 'Admin',           sub: 'User management, roles, and platform administration' },
}

function Shell() {
  const { appSection, currentScreen, navCollapsed } = useApp()
  const immersivePortal = appSection === 'portal' && currentScreen === 'launchpad'

  const renderScreen = () => {
    // ── Portal section ──────────────────────────────────────
    if (appSection === 'portal') {
      switch (currentScreen) {
        case 'launchpad':  return <Launchpad />
        case 'ecosystem':  return <Ecosystem />
        case 'config':     return <Configuration />
        default:           return <Launchpad />
      }
    }

    // ── Nexus section ───────────────────────────────────────
    switch (currentScreen) {
      case 'nexus-dashboard': return <Dashboard />
      case 'nexus-pipelines': return <Pipelines />
      case 'nexus-explorer':  return <DataExplorer />
      case 'nexus-intake':    return <IntakeStudio />
      case 'nexus-aiops':     return <AIConfig />
      default: {
        const p = NEXUS_PLACEHOLDERS[currentScreen]
        return p
          ? <Placeholder title={p.title} sub={p.sub} />
          : <Dashboard />
      }
    }
  }

  return (
    <div className="app-shell">
      <TopBar />
      {!immersivePortal && <LeftNav />}
      <main
        className={`main-content ${navCollapsed ? 'main-content--collapsed' : ''} ${immersivePortal ? 'main-content--immersive' : ''}`}
      >
        {renderScreen()}
      </main>
      <BottomAIBar />
      <CopilotDrawer />
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(null)

  if (!user) return (
    <AppProvider>
      <Login onLogin={setUser} />
    </AppProvider>
  )

  return (
    <AppProvider initialScreen="launchpad">
      <Shell />
    </AppProvider>
  )
}
