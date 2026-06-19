import { useEffect, useState } from 'react'
import {
  Activity,
  ArrowRight,
  Bot,
  ChartCandlestick,
  DatabaseZap,
  Layers3,
  Sparkles,
  ScanSearch,
  Shield,
  ShipWheel,
} from 'lucide-react'
import calicheLogo from '../assets/caliche-logo.png'
import LaunchpadConfigDrawer from '../components/launchpad/LaunchpadConfigDrawer'
import { useApp } from '../context/AppContext'
import Ecosystem from './Ecosystem'
import './Launchpad.css'

const MODULES = [
  {
    key: 'nexus',
    name: 'Radiant Nexus',
    subtitle: 'Core Data Hub',
    icon: DatabaseZap,
    stroke: '#46d7f4',
    glow: '0 0 30px rgba(70, 215, 244, 0.34)',
    ring: 'rgba(70, 215, 244, 0.62)',
    cardBg:
      'linear-gradient(180deg, rgba(10,34,52,0.98) 0%, rgba(7,18,31,0.99) 100%)',
    accentBg: 'rgba(70, 215, 244, 0.14)',
    cta: 'ENTER NEXUS',
    detailTitle: 'RADIANT NEXUS - The Central Hub',
    detail:
      'Radiant Nexus acts as the central data consolidation and management module. It ingests ETRM, ERP, shipping, document, and market feeds, then builds one AI-ready governed data foundation for every other module.',
    features: [
      'Data ingestion pipelines',
      'Schema normalization',
      'Data governance and security',
      'Unified access layer',
    ],
    ai: ['AI agents', 'Normalized data', 'Natural language search'],
    capsule: ['DATA INGESTION', 'NORMALIZATION'],
  },
  {
    key: 'mvt',
    name: 'Radiant Segment P&L',
    subtitle: 'Segment + Margin Intelligence',
    icon: ShipWheel,
    stroke: '#4fd1bb',
    glow: '0 0 30px rgba(79, 209, 187, 0.32)',
    ring: 'rgba(79, 209, 187, 0.58)',
    cardBg:
      'linear-gradient(180deg, rgba(8,40,44,0.98) 0%, rgba(7,18,31,0.99) 100%)',
    accentBg: 'rgba(79, 209, 187, 0.14)',
    cta: 'VIEW P&L',
    detailTitle: 'RADIANT SEGMENT P&L - Commercial Performance',
    detail:
      'Radiant Segment P&L gives teams segment-level profit and loss visibility across physical and commercial activity, with reconciled inputs, attribution logic, and drilldowns that explain margin movement.',
    features: [
      'Segment-level P&L views',
      'Margin attribution',
      'Trade-to-segment reconciliation',
      'Variance monitoring',
    ],
    ai: ['P&L anomaly alerts', 'Margin drivers', 'Segment forecasting'],
    capsule: ['SEGMENT P&L', 'MARGIN ATTRIBUTION'],
  },
  {
    key: 'trader',
    name: 'Radiant Trader',
    subtitle: 'Fast Trading Cockpit',
    icon: ChartCandlestick,
    stroke: '#f09240',
    glow: '0 0 30px rgba(240, 146, 64, 0.34)',
    ring: 'rgba(240, 146, 64, 0.62)',
    cardBg:
      'linear-gradient(180deg, rgba(56,29,11,0.98) 0%, rgba(10,18,30,0.99) 100%)',
    accentBg: 'rgba(240, 146, 64, 0.15)',
    cta: 'TRADE NOW',
    detailTitle: 'RADIANT TRADER - Trading Workflow',
    detail:
      'Radiant Trader gives energy traders a faster operating surface for signals, desk context, and AI-assisted decisions throughout the trading day.',
    features: [
      'Trading workflow',
      'Signal visibility',
      'Position context',
      'Action-oriented insights',
    ],
    ai: ['Predictive signals', 'Workflow automation', 'Trader copilots'],
    capsule: ['TRADING WORKFLOW', 'SIGNAL VISIBILITY'],
  },
  {
    key: 'credit',
    name: 'Radiant Credit',
    subtitle: 'Risk + Exposure',
    icon: Shield,
    stroke: '#d86b1f',
    glow: '0 0 30px rgba(216, 107, 31, 0.3)',
    ring: 'rgba(216, 107, 31, 0.52)',
    cardBg:
      'linear-gradient(180deg, rgba(49,24,11,0.98) 0%, rgba(8,17,31,0.99) 100%)',
    accentBg: 'rgba(216, 107, 31, 0.14)',
    cta: 'MONITOR RISK',
    detailTitle: 'RADIANT CREDIT - Risk & Exposure',
    detail:
      'Radiant Credit helps monitor counterparty exposure, limits, risk signals, and decision support with AI-assisted review for credit and risk teams.',
    features: [
      'Exposure tracking',
      'Counterparty watchlists',
      'Risk alerts',
      'Decision support',
    ],
    ai: ['Anomaly detection', 'Risk alerts', 'Decision support'],
    capsule: ['EXPOSURE TRACKING', 'COUNTERPARTY WATCHLISTS'],
  },
  {
    key: 'risk',
    name: 'Radiant Risk',
    subtitle: 'Positions + Market Data',
    icon: Activity,
    stroke: '#e56f8f',
    glow: '0 0 30px rgba(229, 111, 143, 0.28)',
    ring: 'rgba(229, 111, 143, 0.48)',
    cardBg:
      'linear-gradient(180deg, rgba(50,19,33,0.98) 0%, rgba(8,17,31,0.99) 100%)',
    accentBg: 'rgba(229, 111, 143, 0.14)',
    cta: 'OPEN RISK',
    detailTitle: 'RADIANT RISK - Positions & Market Data',
    detail:
      'Radiant Risk brings together position exposure, market data, and risk measures so teams can monitor intraday changes, challenge limits, and react faster from one shared operating surface.',
    features: [
      'Position exposure views',
      'Market data integration',
      'Risk limit monitoring',
      'Intraday scenario context',
    ],
    ai: ['Exposure alerts', 'Market moves', 'Limit utilization'],
    capsule: ['POSITIONS & RISK', 'MARKET DATA'],
  },
]

const NAV_ITEMS = ['DASHBOARD', 'DATA FOUNDATION', 'TRADING', 'RISK', 'SETTINGS']

function ModuleGlyph({ icon: Icon, stroke, accentBg }) {
  return (
    <div
      className="launchpad-glyph"
      style={{
        borderColor: `${stroke}55`,
        background: `radial-gradient(circle at 50% 30%, ${accentBg}, rgba(255,255,255,0.02) 72%)`,
        boxShadow: `inset 0 0 28px ${accentBg}, 0 0 22px ${accentBg}`,
      }}
    >
      <div className="launchpad-glyph__orbit" style={{ borderColor: `${stroke}44` }} />
      <div className="launchpad-glyph__orbit launchpad-glyph__orbit--inner" style={{ borderColor: `${stroke}33` }} />
      <div className="launchpad-glyph__core" style={{ borderColor: `${stroke}66`, color: stroke }}>
        <Icon size={30} strokeWidth={2.1} />
      </div>
      <span className="launchpad-glyph__node" style={{ backgroundColor: stroke, top: '8%', left: '50%' }} />
      <span className="launchpad-glyph__node" style={{ backgroundColor: stroke, top: '50%', left: '8%' }} />
      <span className="launchpad-glyph__node" style={{ backgroundColor: stroke, top: '50%', right: '8%' }} />
      <span className="launchpad-glyph__node" style={{ backgroundColor: stroke, bottom: '8%', left: '50%' }} />
    </div>
  )
}

export default function Launchpad() {
  const { moduleConfig, updateModuleConfig, navigate, enterNexus } = useApp()
  const [configOpen, setConfigOpen] = useState(false)
  const [architectureOpen, setArchitectureOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [activeKey, setActiveKey] = useState('nexus')

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 40)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!architectureOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setArchitectureOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [architectureOpen])

  const activeModule = MODULES.find((module) => module.key === activeKey) ?? MODULES[0]
  const ActiveIcon = activeModule.icon

  const handleOpen = (key) => {
    if (key === 'nexus') {
      enterNexus()
      return
    }

    const cfg = moduleConfig[key]
    if (cfg?.enabled && cfg?.url) {
      window.open(cfg.url, '_blank')
    }
  }

  return (
    <div
      className={`launchpad-shell transition duration-500 ${
        mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      <div className="launchpad-stack">
        <section className="launchpad-stage">
          <div className="launchpad-stage__header">
            <div className="launchpad-brand">
              <div className="launchpad-brand__logo">
                <img src={calicheLogo} alt="Caliche Solutions" />
              </div>
              <div>
                <h1 className="launchpad-brand__title">RADIANT</h1>
                <p className="launchpad-brand__sub">PLATFORM</p>
              </div>
            </div>

            <nav className="launchpad-nav" aria-label="Launchpad sections">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item}
                  className="launchpad-nav__item"
                  onClick={
                    item === 'DATA FOUNDATION'
                      ? () => navigate('ecosystem')
                      : item === 'SETTINGS'
                        ? () => setConfigOpen(true)
                        : undefined
                  }
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>

          <div className="launchpad-intel">
            <div className="launchpad-intel__story">
              <p className="launchpad-intel__eyebrow">CALICHE SOLUTIONS</p>
              <h2>One-stop energy command center</h2>
              <p>
                Nexus unifies the data layer, then launches segment P&amp;L, trading,
                credit, and risk intelligence from one AI-assisted surface.
              </p>
              <button
                className="launchpad-intel__cta"
                onClick={() => setArchitectureOpen(true)}
              >
                <Layers3 size={15} />
                LIVE ARCHITECTURE
              </button>
            </div>

            <div className="launchpad-intel__map">
              <p className="launchpad-intel__label">{`${MODULES.length} CONNECTED MODULES`}</p>
              <div className="launchpad-intel__flow">
                {MODULES.map((module, index) => (
                  <div
                    key={module.key}
                    className={`launchpad-intel__node ${
                      activeModule.key === module.key ? 'launchpad-intel__node--active' : ''
                    }`}
                    style={{
                      borderColor: `${module.stroke}55`,
                      boxShadow:
                        activeModule.key === module.key ? module.glow : 'none',
                    }}
                  >
                    <span
                      className="launchpad-intel__dot"
                      style={{ backgroundColor: module.stroke }}
                    />
                    <span>{module.name.replace('Radiant ', '')}</span>
                    {index < MODULES.length - 1 ? (
                      <i
                        className="launchpad-intel__link"
                        style={{
                          background: `linear-gradient(90deg, ${module.stroke}, ${MODULES[index + 1].stroke})`,
                        }}
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <div className="launchpad-agent">
              <div className="launchpad-agent__avatar">
                <div className="launchpad-agent__ring launchpad-agent__ring--outer" />
                <div className="launchpad-agent__ring launchpad-agent__ring--inner" />
                <div className="launchpad-agent__core">
                  <Bot size={28} strokeWidth={2.1} />
                </div>
              </div>
              <div className="launchpad-agent__copy">
                <p className="launchpad-agent__label">
                  <Sparkles size={14} />
                  AI AGENT
                </p>
                <h3>Guided launch intelligence</h3>
                <p>Hover a module to surface mission context, signals, and next actions.</p>
              </div>
            </div>
          </div>

          <div className="launchpad-stage__body">
            <div className="launchpad-rail">
              <div className="launchpad-rail__arc launchpad-rail__arc--right" />

              <div className="launchpad-tiles">
                {MODULES.map((module) => {
                  const isActive = activeModule.key === module.key
                  return (
                    <button
                      key={module.key}
                      type="button"
                      className={`launchpad-tile ${isActive ? 'launchpad-tile--active' : ''}`}
                      style={{
                        borderColor: module.ring,
                        background: module.cardBg,
                        boxShadow: isActive
                          ? `${module.glow}, inset 0 0 0 1px rgba(255,255,255,0.08)`
                          : `0 0 0 1px rgba(255,255,255,0.03), ${module.glow}`,
                      }}
                      onMouseEnter={() => setActiveKey(module.key)}
                      onFocus={() => setActiveKey(module.key)}
                      onClick={() => setActiveKey(module.key)}
                    >
                      <ModuleGlyph
                        icon={module.icon}
                        stroke={module.stroke}
                        accentBg={module.accentBg}
                      />

                      <div className="launchpad-tile__text">
                        <span className="launchpad-tile__index">{`0${MODULES.findIndex((item) => item.key === module.key) + 1}`}</span>
                        <h2>{module.name}</h2>
                        <p>{module.subtitle}</p>
                      </div>

                      <button
                        className="launchpad-tile__cta"
                        style={{
                          borderColor: `${module.stroke}66`,
                          color: module.stroke,
                          boxShadow: `0 0 12px ${module.accentBg}`,
                        }}
                        onClick={(event) => {
                          event.stopPropagation()
                          handleOpen(module.key)
                        }}
                      >
                        {module.cta}
                        <ArrowRight size={14} />
                      </button>
                    </button>
                  )
                })}
              </div>
            </div>

          </div>

          <aside className="launchpad-overview launchpad-overview--bottom">
            <div className="launchpad-overview__header">
              <div>
                <p className="launchpad-overview__kicker">MODULE OVERVIEW & FEATURES</p>
                <div className="launchpad-overview__divider" />
                <h3>{activeModule.detailTitle}</h3>
              </div>
              <div className="launchpad-overview__meta">
                {activeModule.capsule.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>

            <div className="launchpad-overview__grid">
              <div className="launchpad-overview__lead">
                <div className="launchpad-overview__hero">
                  <div className="launchpad-overview__glyph">
                    <ModuleGlyph
                      icon={ActiveIcon}
                      stroke={activeModule.stroke}
                      accentBg={activeModule.accentBg}
                    />
                  </div>
                  <div className="launchpad-overview__copy">
                    <p className="launchpad-overview__body">{activeModule.detail}</p>
                    <div className="launchpad-overview__chips launchpad-overview__chips--hero">
                      {activeModule.ai.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="launchpad-overview__actions">
                  <button
                    className="launchpad-overview__primary"
                    onClick={() => handleOpen(activeModule.key)}
                  >
                    OPEN MODULE
                    <ArrowRight size={15} />
                  </button>
                  <button
                    className="launchpad-overview__secondary"
                    onClick={activeModule.key === 'nexus' ? () => navigate('ecosystem') : () => setConfigOpen(true)}
                  >
                    {activeModule.key === 'nexus' ? 'VIEW FLOW' : 'CONFIGURE'}
                    <ScanSearch size={15} />
                  </button>
                </div>
              </div>

              <div className="launchpad-overview__section">
                <p className="launchpad-overview__label">Key Features</p>
                <ul>
                  {activeModule.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </div>

              <div className="launchpad-overview__section">
                <p className="launchpad-overview__label">AI Ready</p>
                <div className="launchpad-overview__chips">
                  {activeModule.ai.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </section>
      </div>

      <LaunchpadConfigDrawer
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        moduleConfig={moduleConfig}
        updateModuleConfig={updateModuleConfig}
      />

      {architectureOpen ? (
        <div
          className="launchpad-architecture-modal"
          onClick={() => setArchitectureOpen(false)}
        >
          <div
            className="launchpad-architecture-modal__dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="launchpad-architecture-modal__bar">
              <div>
                <p className="launchpad-architecture-modal__eyebrow">RADIANT NEXUS FLOW</p>
                <h2>Live Architecture</h2>
              </div>
              <button
                className="launchpad-architecture-modal__close"
                onClick={() => setArchitectureOpen(false)}
              >
                Close
              </button>
            </div>

            <div className="launchpad-architecture-modal__body">
              <Ecosystem embedded onClose={() => setArchitectureOpen(false)} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
