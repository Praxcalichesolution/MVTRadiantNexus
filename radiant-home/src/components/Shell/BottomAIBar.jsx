import { Bot, Zap, Sun, ChevronUp } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import './BottomAIBar.css'

const SCREEN_CONTEXT = {
  // Portal
  launchpad:        { hint: 'Module launchpad. Ask which module to use, how to configure URLs, or what Nexus does.', actions: ['What is Nexus?', 'Module Status', 'How to Launch'] },
  ecosystem:        { hint: 'Live architecture view. Ask how data flows, why a source is failing, or what Nexus ingests.', actions: ['Data Flow', 'Source Issues', 'Nexus Role'] },
  config:           { hint: 'Configure module URLs and platform settings.', actions: ['Module URLs', 'Test Connection', 'AI Config'] },
  // Nexus
  'nexus-dashboard':{ hint: 'Nexus dashboard. Ask about pipeline health, data volume, or active alerts.', actions: ['Morning Brief', 'Active Alerts', 'Top Pipelines'] },
  'nexus-pipelines':{ hint: 'Pipeline monitor. Ask about failures, throughput, or scheduling.', actions: ['Failed Pipelines', 'Throughput Today', 'Fix SAP Issue'] },
  'nexus-sources':  { hint: 'Data source registry. Ask about connection status, schema, or last sync.', actions: ['Source Health', 'Last Sync', 'Schema Summary'] },
  'nexus-alerts':   { hint: 'Alert feed. Ask about priority issues, root causes, or resolution steps.', actions: ['Triage Alerts', 'Root Cause', 'Escalation Path'] },
  'nexus-aiops':    { hint: 'AI Ops. Ask about provider status, agent catalog, or context model.', actions: ['Provider Status', 'Agent Catalog', 'Context Model'] },
  default:          { hint: 'AI Copilot ready. Ask anything about the Radiant platform.', actions: ['What is Nexus?', 'Module Status', 'Help'] },
}

export default function BottomAIBar() {
  const { copilotOpen, setCopilotOpen, currentScreen, appSection, activeProvider, addChatMessage } = useApp()
  // Strip nexus- prefix for context lookup
  const screenKey = currentScreen.replace('nexus-', '')
  const ctx = SCREEN_CONTEXT[currentScreen] || SCREEN_CONTEXT[screenKey] || SCREEN_CONTEXT.default

  const fireQuickAction = (action) => {
    addChatMessage('user', action)
    setCopilotOpen(true)
  }

  return (
    <div className="bottom-ai-bar">
      <div className="bab-left">
        <div className="bab-provider-dot" title={`Active: ${activeProvider?.name}`} />
        <span className="bab-hint">{ctx.hint}</span>
      </div>
      <div className="bab-actions">
        {ctx.actions.map(a => (
          <button key={a} className="bab-chip" onClick={() => fireQuickAction(a)}>
            <Zap size={11} />
            {a}
          </button>
        ))}
        <button className="bab-open-btn" onClick={() => setCopilotOpen(p => !p)}>
          <Bot size={14} />
          Ask AI
          <ChevronUp size={12} className={copilotOpen ? 'flip' : ''} />
        </button>
      </div>
    </div>
  )
}
