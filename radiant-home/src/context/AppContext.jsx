import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const AppContext = createContext(null)

// 'nexus' is internal - no external URL needed
const DEFAULT_MODULE_CONFIG = {
  nexus:  { label: 'Radiant - Nexus',            url: '',                               enabled: true,  required: true,  internal: true },
  mvt:    { label: 'Radiant - Segment P&L',      url: 'https://dev2.calichesolutions.com/login', enabled: true,  required: false, internal: false },
  trader: { label: 'Radiant - Trader Desk',      url: 'http://localhost:8001/#',       enabled: true,  required: false, internal: false },
  credit: { label: 'Radiant - Credit Management', url: 'http://localhost:8010/',       enabled: true,  required: false, internal: false },
  risk:   { label: 'Radiant - Risk',             url: '',                               enabled: false, required: false, internal: false },
}

const AI_PROVIDERS = [
  { key: 'claude', name: 'Claude', model: 'claude-sonnet-4-6', host: 'https://api.anthropic.com', temperature: 0.3, maxTokens: 1024, active: true },
  { key: 'openai', name: 'OpenAI', model: 'gpt-4.1', host: 'https://api.openai.com', temperature: 0.3, maxTokens: 1024, active: false },
  { key: 'local', name: 'Local LLM', model: 'llama-3.1-8b-instruct', host: 'http://localhost:11434', temperature: 0.3, maxTokens: 1024, active: false },
]

// Two sections: 'portal' (launchpad/ecosystem/config) and 'nexus' (full data foundation app)
export function AppProvider({ children, initialScreen = 'launchpad' }) {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark'
    return window.localStorage.getItem('radiant-theme') === 'light' ? 'light' : 'dark'
  })
  const [appSection, setAppSection] = useState('portal')
  const [currentScreen, setCurrentScreen] = useState(initialScreen)
  const [currentRecord, setCurrentRecord] = useState(null)
  const [lastUserAction, setLastUserAction] = useState(null)
  const [copilotOpen, setCopilotOpen] = useState(false)
  const [moduleConfig, setModuleConfig] = useState(DEFAULT_MODULE_CONFIG)
  const [aiProviders, setAIProviders] = useState(AI_PROVIDERS)
  const [chatHistory, setChatHistory] = useState([])
  const [sessionId] = useState(() => `sess_${Date.now()}`)
  const [navCollapsed, setNavCollapsed] = useState(false)

  const navigate = useCallback((screen, record = null, action = null) => {
    setCurrentScreen(screen)
    setCurrentRecord(record)
    if (action) setLastUserAction(action)
  }, [])

  const enterNexus = useCallback(() => {
    setAppSection('nexus')
    setCurrentScreen('nexus-dashboard')
  }, [])

  const exitNexus = useCallback(() => {
    setAppSection('portal')
    setCurrentScreen('launchpad')
  }, [])

  const getAIContext = useCallback(() => ({
    screen_context: currentScreen,
    record_context: currentRecord,
    last_action: lastUserAction,
    session_id: sessionId,
    agent_key: 'chat_copilot',
  }), [currentScreen, currentRecord, lastUserAction, sessionId])

  const addChatMessage = useCallback((role, content) => {
    setChatHistory((prev) => [...prev, { role, content, ts: Date.now() }])
  }, [])

  const activeProvider = aiProviders.find((provider) => provider.active) || aiProviders[0]

  const updateModuleConfig = useCallback((key, patch) => {
    setModuleConfig((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }))
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : '')
    window.localStorage.setItem('radiant-theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  return (
    <AppContext.Provider
      value={{
        appSection,
        setAppSection,
        currentScreen,
        currentRecord,
        lastUserAction,
        copilotOpen,
        setCopilotOpen,
        theme,
        toggleTheme,
        moduleConfig,
        updateModuleConfig,
        aiProviders,
        setAIProviders,
        activeProvider,
        chatHistory,
        addChatMessage,
        sessionId,
        navCollapsed,
        setNavCollapsed,
        navigate,
        enterNexus,
        exitNexus,
        getAIContext,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
