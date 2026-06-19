import { useState, useRef, useEffect } from 'react'
import { X, Send, Bot, User, Loader, Sparkles } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import './CopilotDrawer.css'

const SCREEN_PROMPTS = {
  // Portal
  launchpad:         ['What does Radiant Nexus do?', 'Which modules are live?', 'How do I launch a module?'],
  ecosystem:         ['How does data flow through Nexus?', 'Why is SAP showing degraded?', 'What sources feed Nexus?'],
  config:            ['How do I set a module URL?', 'Explain AI provider options', 'What integrations are supported?'],
  // Nexus
  'nexus-dashboard': ['What\'s the platform health today?', 'Which pipelines need attention?', 'Summarise active alerts'],
  'nexus-pipelines': ['Show failed pipelines', 'What\'s the throughput today?', 'Explain the SAP issue'],
  'nexus-sources':   ['Which sources are connected?', 'When did SAP last sync?', 'Explain the data model'],
  'nexus-alerts':    ['Triage open alerts', 'What caused the last failure?', 'How do I resolve pipeline errors?'],
  'nexus-aiops':     ['Which AI provider is active?', 'List all agents', 'Explain context awareness'],
}

function ChatBubble({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div className={`chat-bubble ${isUser ? 'chat-bubble--user' : 'chat-bubble--ai'}`}>
      <div className="chat-bubble-icon">
        {isUser ? <User size={13} /> : <Bot size={13} />}
      </div>
      <div className="chat-bubble-body">
        {msg.streaming
          ? <span className="chat-stream">{msg.content}<span className="cursor" /></span>
          : <span>{msg.content}</span>
        }
      </div>
    </div>
  )
}

export default function CopilotDrawer() {
  const { copilotOpen, setCopilotOpen, currentScreen, activeProvider,
          chatHistory, addChatMessage, getAIContext } = useApp()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  const prompts = SCREEN_PROMPTS[currentScreen] || SCREEN_PROMPTS.launchpad || []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory])

  useEffect(() => {
    if (copilotOpen) inputRef.current?.focus()
  }, [copilotOpen])

  // Pre-fill from quick actions
  useEffect(() => {
    const last = chatHistory[chatHistory.length - 1]
    if (last?.role === 'user' && copilotOpen) sendMessage(last.content, true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copilotOpen])

  const sendMessage = async (text, fromContext = false) => {
    const userText = fromContext ? text : input.trim()
    if (!userText || loading) return
    if (!fromContext) {
      addChatMessage('user', userText)
      setInput('')
    }
    setLoading(true)

    // Simulate AI streaming response
    const ctx = getAIContext()
    const mockResponse = generateMockResponse(userText, ctx)

    addChatMessage('assistant', '')
    let accumulated = ''
    for (let i = 0; i < mockResponse.length; i++) {
      await new Promise(r => setTimeout(r, 18))
      accumulated += mockResponse[i]
      // Update last message
      // (simplified - in real app use streamAI with SSE)
    }
    // Replace placeholder with full message
    addChatMessage('assistant', mockResponse)
    setLoading(false)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (!copilotOpen) return null

  return (
    <div className="copilot-drawer">
      <div className="copilot-header">
        <div className="copilot-title">
          <Sparkles size={14} className="copilot-title-icon" />
          AI Copilot
          <span className="copilot-context-badge">{currentScreen}</span>
        </div>
        <div className="copilot-header-right">
          <span className="copilot-provider">{activeProvider?.name} · {activeProvider?.model}</span>
          <button className="copilot-close" onClick={() => setCopilotOpen(false)}>
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="copilot-prompt-chips">
        {prompts.map(p => (
          <button key={p} className="copilot-chip" onClick={() => { addChatMessage('user', p); sendMessage(p, true) }}>
            {p}
          </button>
        ))}
      </div>

      <div className="copilot-messages">
        {chatHistory.length === 0 && (
          <div className="copilot-empty">
            <Bot size={28} className="copilot-empty-icon" />
            <p>Context-aware AI assistant</p>
            <p className="copilot-empty-sub">I know your current screen, open records, and session history. Ask me anything.</p>
          </div>
        )}
        {chatHistory.map((m, i) => <ChatBubble key={i} msg={m} />)}
        {loading && (
          <div className="chat-bubble chat-bubble--ai">
            <div className="chat-bubble-icon"><Bot size={13} /></div>
            <div className="chat-typing"><span /><span /><span /></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="copilot-input-row">
        <textarea
          ref={inputRef}
          className="copilot-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={`Ask about ${currentScreen}…`}
          rows={1}
        />
        <button
          className="copilot-send"
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
        >
          {loading ? <Loader size={14} className="spin" /> : <Send size={14} />}
        </button>
      </div>
    </div>
  )
}

function generateMockResponse(text, ctx) {
  const t = text.toLowerCase()
  if (t.includes('alert') || t.includes('triage'))
    return `There are 3 open alerts on the platform.\n\n• **Pipeline: SAP → Nexus** — last run failed 2h ago due to auth timeout. Priority: High.\n• **Data Source: Right Angle** — schema drift detected on trade_positions table. Priority: Medium.\n• **Module: Trader Desk** — health check failing intermittently. Priority: Low.\n\nRecommended action: Start with the SAP pipeline auth issue — it affects Molecular Value Tracker feeds downstream.`
  if (t.includes('pipeline'))
    return `12 pipelines are currently active. 10 are healthy, 1 is degraded (SAP ingest), and 1 failed (Right Angle schema). Today's throughput: 2.4M records processed. Average latency: 340ms. The next scheduled batch runs in 18 minutes.`
  if (t.includes('module') || t.includes('health'))
    return `Module status summary:\n\n• **Radiant – Nexus** — Online ✓ (core data foundation, all pipelines running)\n• **Radiant – Segment P&L** — Online ✓ (last data refresh 4 min ago)\n• **Radiant – Trader Desk** — Online ✓ (intermittent health check failure noted)\n• **Radiant – Credit** — Not deployed\n• **Radiant – Risk** — Not deployed\n\nNexus is serving all active modules. No critical dependency failures.`
  if (t.includes('brief') || t.includes('morning'))
    return `**Platform Brief — ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}**\n\nAll 3 active modules are operational. 12 pipelines are running; 1 requires attention (SAP auth). 2.4M records ingested since midnight. 3 open alerts, 1 high-priority. Nexus data foundation is healthy and serving all downstream modules. No SLA breaches.`
  if (t.includes('source') || t.includes('connect'))
    return `8 data sources are registered in Nexus:\n\n• SAP (ERP) — Connected, last sync 2h ago\n• Right Angle (Trading) — Schema drift warning\n• Excel Uploads — Healthy\n• Azure Blob Storage — Connected\n• PostgreSQL (Internal) — Healthy\n• REST API — Healthy\n• SFTP (External) — Healthy\n• Oracle DB — Connected\n\nAll sources are mapped to the Nexus canonical data model.`
  return `I understand you're asking about "${text}". Based on your current context (screen: ${ctx.screen_context}), here's what I can see: the platform is operating normally with 3 active modules and 12 pipelines. Ask me something more specific and I'll pull the relevant detail.`
}
