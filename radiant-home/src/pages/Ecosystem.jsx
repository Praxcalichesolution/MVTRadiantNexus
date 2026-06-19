import { useState, useEffect, useRef, useCallback } from 'react'
import { Bot, Zap, Activity, ArrowLeft } from 'lucide-react'
import { useApp } from '../context/AppContext'
import './Ecosystem.css'

// ── Canvas dimensions ──────────────────────────────────────
const W = 1120, H = 775
const NX = 540, NY = 350, NR = 56   // Nexus center
const AI_BUS_Y = 628
const AI_NODE_Y = 678
const MODULE_NODE_WIDTH = 176
const MODULE_NODE_HALF = MODULE_NODE_WIDTH / 2

// ── Status colours ─────────────────────────────────────────
const SC = {
  safe:      '#22c55e',
  warn:      '#f59e0b',
  breach:    '#ef4444',
  watchlist: '#3b82f6',
  offline:   '#475569',
}

// ── Source systems ─────────────────────────────────────────
const SOURCES = [
  { id:'s1', label:'SAP ERP',           sub:'Trade Positions',  x:95,  y:182, status:'warn',      rate:'1.2M/h',   icon:'sap',     output:true  },
  { id:'s2', label:'Right Angle',       sub:'Prices & Curves',  x:95,  y:200, status:'breach',    rate:'—',        icon:'chart',   output:true  },
  { id:'s3', label:'Oracle DB',         sub:'Legacy Systems',   x:95,  y:108, status:'watchlist', rate:'88K/day',  icon:'db',      output:false },
  { id:'s4', label:'PostgreSQL',        sub:'Internal Data',    x:95,  y:330, status:'safe',      rate:'340K/h',   icon:'db',      output:false },
  { id:'s5', label:'Storage Location',  sub:'Local / Cloud',    x:95,  y:416, status:'safe',      rate:'220K/h',   icon:'storage', output:false },
  { id:'s6', label:'SFTP External',     sub:'Counterparties',   x:95,  y:498, status:'safe',      rate:'5K/h',     icon:'folder',  output:false },
  { id:'s7', label:'REST API',          sub:'Market Data',      x:95,  y:576, status:'safe',      rate:'Stream',   icon:'api',     output:false },
  { id:'s8', label:'Excel Uploads',     sub:'Manual Data',      x:95,  y:628, status:'safe',      rate:'On Demand',icon:'sheet',   output:false },
]

// ── Output targets (receive write-back from platform) ──────
const DISPLAY_SOURCES = SOURCES.map((source) => ({
  ...source,
  y: ({
    s3: 108,
    s1: 182,
    s2: 256,
    s4: 330,
    s5: 404,
    s6: 478,
    s7: 552,
    s8: 626,
  })[source.id] ?? source.y,
})).sort((a, b) => a.y - b.y)

const OUTPUT_SOURCE_IDS = ['s1', 's2']   // SAP and Right Angle

// ── AI / LLM nodes ─────────────────────────────────────────
const LLM_NODES = [
  { id:'llm1', label:'Local LLM',    sub:'Llama 3 · Ollama',   x:430, y:710, color:'#10b981', icon:'local-llm' },
  { id:'llm2', label:'External LLM', sub:'GPT-4 · Claude API', x:760, y:710, color:'#8b5cf6', icon:'ext-llm'  },
]


// ── Platform modules ───────────────────────────────────────
const MODULES = [
  { id:'m1', label:'Segment P&L', fullName:'Segment Profit & Loss', x:960, y:150, status:'safe', color:'#a78bfa', icon:'mvt', outputTo:['s1','s2'] },
  { id:'m2', label:'Trader', fullName:'Trader Desk',             x:960, y:285, status:'warn',    color:'#f97316', icon:'trader', outputTo:['s1','s2'] },
  { id:'m3', label:'Credit', fullName:'Credit Management',       x:960, y:420, status:'safe',    color:'#22d3ee', icon:'credit', outputTo:['s1'] },
  { id:'m4', label:'Risk',   fullName:'Positions & Market Data', x:960, y:555, status:'safe',    color:'#e56f8f', icon:'risk',   outputTo:['s1'] },
]

const VALUE_PROPS = [
  {
    key: 'legacy',
    kicker: 'Legacy challenge',
    title: 'Too many systems, too much context switching',
    detail: 'Operators bounce between ETRM, ERP, shipping, spreadsheets, PDFs, and market feeds just to see one picture.',
    badges: ['Fragmented workflow', 'Manual chasing', 'No shared context'],
  },
  {
    key: 'outcomes',
    kicker: 'Operational lift',
    title: 'The data foundation that enables precision',
    detail: 'Radiant Nexus makes molecule tracking, parcel traceability, and location-level P&L possible across the operating model.',
    badges: ['Molecule tracking', 'Location-level P&L', 'Audit-ready traceability'],
  },
  {
    key: 'radiant',
    kicker: 'AI-ready future',
    title: 'One command center with AI at the user’s side',
    detail: 'Radiant brings every downstream module into one guided workspace so teams can decide, act, and monitor faster.',
    badges: ['One workspace', 'Shared AI context', 'Actionable guidance'],
  },
]

// ── SVG Icon components ────────────────────────────────────
function NodeIcon({ type, cx, cy, color }) {
  const s = color
  switch (type) {
    case 'sap':     return <g transform={`translate(${cx},${cy})`}>
      <circle r={7} fill="none" stroke={s} strokeWidth={1.2}/>
      <circle r={2.5} fill={s}/>
      {[0,60,120,180,240,300].map(a => <rect key={a} x={-1} y={5} width={2} height={3.5} fill={s} transform={`rotate(${a})`}/>)}
    </g>
    case 'chart':   return <g transform={`translate(${cx-7},${cy-5})`}>
      <rect x={0}  y={7}  width={3} height={3}  fill={s} rx={0.5}/>
      <rect x={4}  y={3}  width={3} height={7}  fill={s} rx={0.5}/>
      <rect x={8}  y={0}  width={3} height={10} fill={s} rx={0.5}/>
      <line x1={0} y1={12} x2={14} y2={12} stroke={s} strokeWidth={1}/>
    </g>
    case 'db':      return <g transform={`translate(${cx},${cy})`}>
      <ellipse rx={7} ry={2.5} cy={-5} fill="none" stroke={s} strokeWidth={1.2}/>
      <ellipse rx={7} ry={2.5} cy={5}  fill="none" stroke={s} strokeWidth={1.2}/>
      <line x1={-7} y1={-5} x2={-7} y2={5} stroke={s} strokeWidth={1.2}/>
      <line x1={7}  y1={-5} x2={7}  y2={5} stroke={s} strokeWidth={1.2}/>
    </g>
    case 'storage': return <g transform={`translate(${cx},${cy})`}>
      <path d={`M -7 3 Q -7 -7 0 -7 Q 4 -7 5 -4 Q 9 -5 9 0 Q 9 5 4 5 L -5 5 Q -8 5 -8 2 Z`}
            fill="none" stroke={s} strokeWidth={1.2}/>
      <line x1={-2} y1={5} x2={-2} y2={10} stroke={s} strokeWidth={1}/>
      <line x1={2}  y1={5} x2={2}  y2={10} stroke={s} strokeWidth={1}/>
      <line x1={-4} y1={10} x2={4} y2={10} stroke={s} strokeWidth={1}/>
    </g>
    case 'folder':  return <g transform={`translate(${cx},${cy})`}>
      <path d={`M -7 -3 L -7 6 Q -7 7 -6 7 L 7 7 Q 8 7 8 6 L 8 -1 Q 8 -2 7 -2 L 0 -2 L -2 -5 Q -2.5 -6 -3.5 -6 L -6 -6 Q -7 -6 -7 -5 Z`}
            fill="none" stroke={s} strokeWidth={1.2}/>
    </g>
    case 'api':     return <g transform={`translate(${cx},${cy})`}>
      <circle cx={-5} cy={0} r={3.5} fill="none" stroke={s} strokeWidth={1.2}/>
      <circle cx={5}  cy={0} r={3.5} fill="none" stroke={s} strokeWidth={1.2}/>
      <line x1={-1.5} y1={0} x2={1.5} y2={0} stroke={s} strokeWidth={1.2}/>
      <line x1={-1.5} y1={-3} x2={-1.5} y2={3} stroke={s} strokeWidth={0.8}/>
      <line x1={1.5}  y1={-3} x2={1.5}  y2={3} stroke={s} strokeWidth={0.8}/>
    </g>
    case 'sheet':   return <g transform={`translate(${cx},${cy})`}>
      <rect x={-6} y={-6} width={12} height={12} rx={1} fill="none" stroke={s} strokeWidth={1.2}/>
      <line x1={-6} y1={-2} x2={6} y2={-2} stroke={s} strokeWidth={0.8}/>
      <line x1={-6} y1={2}  x2={6} y2={2}  stroke={s} strokeWidth={0.8}/>
      <line x1={-2} y1={-6} x2={-2} y2={6} stroke={s} strokeWidth={0.8}/>
    </g>
    case 'mvt':     return <g transform={`translate(${cx},${cy})`}>
      <polyline points={'-8,4 -4,-2 0,6 4,-6 8,0'} fill="none" stroke={s} strokeWidth={1.5}/>
    </g>
    case 'trader':  return <g transform={`translate(${cx-5},${cy-5})`}>
      <rect x={0} y={6}  width={3} height={4} fill={s} rx={0.5}/>
      <rect x={4} y={3}  width={3} height={7} fill={s} rx={0.5}/>
      <rect x={8} y={0}  width={3} height={10}fill={s} rx={0.5}/>
    </g>
    case 'credit':  return <g transform={`translate(${cx},${cy})`}>
      <path d={`M 0 -8 L 7 -4 L 7 3 Q 7 8 0 10 Q -7 8 -7 3 L -7 -4 Z`}
            fill="none" stroke={s} strokeWidth={1.2}/>
      <line x1={0} y1={-1} x2={0} y2={4} stroke={s} strokeWidth={1.5}/>
      <line x1={-2} y1={1} x2={2} y2={1} stroke={s} strokeWidth={1.5}/>
    </g>
    case 'risk':    return <g transform={`translate(${cx},${cy})`}>
      <polyline points={'-8,3 -4,-2 -1,1 3,-5 8,-1'} fill="none" stroke={s} strokeWidth={1.4}/>
      <circle cx={-8} cy={3} r={1.2} fill={s}/>
      <circle cx={-4} cy={-2} r={1.2} fill={s}/>
      <circle cx={-1} cy={1} r={1.2} fill={s}/>
      <circle cx={3} cy={-5} r={1.2} fill={s}/>
      <circle cx={8} cy={-1} r={1.2} fill={s}/>
    </g>
    case 'local-llm': return <g transform={`translate(${cx},${cy})`}>
      <rect x={-7} y={-6} width={14} height={12} rx={2} fill="none" stroke={s} strokeWidth={1.2}/>
      <line x1={-4} y1={-2} x2={4}  y2={-2} stroke={s} strokeWidth={0.9}/>
      <line x1={-4} y1={1}  x2={2}  y2={1}  stroke={s} strokeWidth={0.9}/>
      <circle cx={4} cy={4} r={2} fill={s}/>
    </g>
    case 'ext-llm': return <g transform={`translate(${cx},${cy})`}>
      <circle r={7} fill="none" stroke={s} strokeWidth={1.2}/>
      <line x1={-4} y1={-2} x2={4}  y2={-2} stroke={s} strokeWidth={0.9}/>
      <line x1={-4} y1={2}  x2={4}  y2={2}  stroke={s} strokeWidth={0.9}/>
      <line x1={0}  y1={-7} x2={0}  y2={7}  stroke={s} strokeWidth={0.9}/>
    </g>
    default: return null
  }
}

// Smooth cubic bezier from a to b, curving via midpoint
function curve(x1, y1, x2, y2) {
  const mx = (x1 + x2) / 2
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`
}

// Animated packet dot
function Packet({ pathId, color, dur, delay }) {
  return (
    <circle r={3.5} fill={color} opacity={0.9} filter="url(#glow)">
      <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${delay}s`} calcMode="spline"
                     keySplines="0.4 0 0.6 1" keyTimes="0;1">
        <mpath href={`#${pathId}`}/>
      </animateMotion>
      <animate attributeName="opacity" values="0;1;1;0" dur={`${dur}s`} repeatCount="indefinite" begin={`${delay}s`}/>
    </circle>
  )
}

// ── Source node ────────────────────────────────────────────
function SourceNode({ src, selected, onClick }) {
  const col = SC[src.status]
  return (
    <g onClick={() => onClick(src.id)} style={{ cursor:'pointer' }}>
      <rect x={src.x-72} y={src.y-24} width={144} height={48} rx={6}
            fill="#1e293b" stroke={selected ? col : '#334155'} strokeWidth={selected ? 1.5 : 1}/>
      {/* Status bar on left */}
      <rect x={src.x-72} y={src.y-24} width={4} height={48} rx={2} fill={col}/>
      {/* Icon */}
      <NodeIcon type={src.icon} cx={src.x-46} cy={src.y} color={col}/>
      {/* Label */}
      <text x={src.x-28} y={src.y-7}  fill="#f1f5f9" fontSize={11.8} fontWeight="700">{src.label}</text>
      <text x={src.x-28} y={src.y+8}  fill="#90a4ba" fontSize={10}>{src.sub}</text>
      {/* Rate */}
      <text x={src.x+60} y={src.y+8} fill="#8fa2b8" fontSize={9.4} textAnchor="end">{src.rate}</text>
      {/* Status dot */}
      <circle cx={src.x+62} cy={src.y-10} r={4} fill={col}>
        {src.status !== 'offline' && <animate attributeName="opacity" values="0.35;1;0.35" dur="2.2s" repeatCount="indefinite"/>}
      </circle>
      {/* Output badge */}
      {src.output && (
        <text x={src.x+60} y={src.y-16} fill="#f97316" fontSize={8} textAnchor="end" fontWeight="600">↩ receives</text>
      )}
    </g>
  )
}

// ── Module node ────────────────────────────────────────────
function ModuleNode({ mod, selected, onClick }) {
  const alive = mod.status !== 'offline'
  const col = alive ? mod.color : SC.offline
  return (
    <g onClick={() => onClick(mod.id)} style={{ cursor:'pointer' }}>
      <rect x={mod.x - MODULE_NODE_HALF} y={mod.y-30} width={MODULE_NODE_WIDTH} height={60} rx={8}
            fill="#1e293b" stroke={selected ? col : '#334155'} strokeWidth={selected ? 2 : 1}/>
      <rect x={mod.x - MODULE_NODE_HALF} y={mod.y-30} width={MODULE_NODE_WIDTH} height={5} rx={2} fill={col} opacity={alive ? 0.8 : 0.3}/>
      {/* Icon */}
      <NodeIcon type={mod.icon} cx={mod.x-50} cy={mod.y+5} color={col}/>
      {/* Labels */}
      <text x={mod.x-28} y={mod.y-8}  fill="#f1f5f9" fontSize={12.2} fontWeight="700">{mod.label}</text>
      <text x={mod.x-28} y={mod.y+8}  fill="#90a4ba" fontSize={9.3}>{mod.fullName}</text>
      {/* Status */}
      <circle cx={mod.x+76} cy={mod.y-18} r={4.5} fill={col}>
        {alive && <animate attributeName="opacity" values="0.35;1;0.35" dur="1.9s" repeatCount="indefinite"/>}
      </circle>
      {/* Output arrow badge */}
      {mod.outputTo.length > 0 && (
        <text x={mod.x-72} y={mod.y+32} fill="#f97316" fontSize={8} fontWeight="600">↩ sends output</text>
      )}
    </g>
  )
}

// ── Nexus node ─────────────────────────────────────────────
function NexusNode({ count }) {
  return (
    <g>
      {[1,2,3].map(i => (
        <circle key={i} cx={NX} cy={NY} r={NR+10+i*16} fill="none" stroke="rgba(6,182,212,0.07)" strokeWidth={1}>
          <animate attributeName="r" values={`${NR+8+i*16};${NR+18+i*16};${NR+8+i*16}`}
                   dur={`${2.2+i*0.5}s`} repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.6;0;0.6" dur={`${2.2+i*0.5}s`} repeatCount="indefinite"/>
        </circle>
      ))}
      <circle cx={NX} cy={NY} r={NR+8} fill="rgba(6,182,212,0.06)" stroke="rgba(6,182,212,0.2)" strokeWidth={1}/>
      <circle cx={NX} cy={NY} r={NR}   fill="#1a2744" stroke="#06b6d4" strokeWidth={2.5}/>
      <circle cx={NX} cy={NY} r={NR}   fill="none" stroke="#06b6d4" strokeWidth={2} strokeDasharray="22 160" opacity={0.35}>
        <animateTransform attributeName="transform" type="rotate"
                          from={`0 ${NX} ${NY}`} to={`360 ${NX} ${NY}`} dur="9s" repeatCount="indefinite"/>
      </circle>
      <text x={NX} y={NY-12} fill="#06b6d4" fontSize={16} fontWeight="800" textAnchor="middle" letterSpacing="0.1em">NEXUS</text>
      <text x={NX} y={NY+5}  fill="#b3c5d7" fontSize={11} textAnchor="middle">Data Foundation</text>
      <text x={NX} y={NY+20} fill="#8fa2b8" fontSize={10}  textAnchor="middle">{count.toLocaleString()} rec/s</text>
    </g>
  )
}

// ── Main component ─────────────────────────────────────────
function ValueVisual({ type, badges }) {
  if (type === 'legacy') {
    return (
      <div className="eco-value-visual eco-value-visual--legacy" aria-hidden="true">
        <div className="eco-legacy-user">
          <span />
          <span />
        </div>
        <div className="eco-legacy-systems">
          <span className="eco-mini-screen eco-mini-screen--blue" />
          <span className="eco-mini-screen eco-mini-screen--amber" />
          <span className="eco-mini-screen eco-mini-screen--teal" />
          <span className="eco-mini-screen eco-mini-screen--violet" />
        </div>
        <div className="eco-legacy-route">
          <span />
          <span />
          <span />
        </div>
      </div>
    )
  }

  if (type === 'outcomes') {
    return (
      <div className="eco-value-visual eco-value-visual--outcomes" aria-hidden="true">
        {badges.map((badge) => (
          <span key={badge} className="eco-outcome-pill">{badge}</span>
        ))}
      </div>
    )
  }

  return (
    <div className="eco-value-visual eco-value-visual--radiant" aria-hidden="true">
      <div className="eco-radiant-workspace">
        <span className="eco-radiant-screen" />
        <span className="eco-radiant-user">
          <i />
          <i />
        </span>
        <span className="eco-radiant-ai">
          <b />
          <b />
          <b />
        </span>
      </div>
    </div>
  )
}

function ValueCard({ item, compact = false }) {
  return (
    <article
      className={`eco-value-card eco-value-card--${item.key} ${
        compact ? 'eco-value-card--compact' : ''
      }`}
    >
      <p className="eco-value-card__kicker">{item.kicker}</p>
      <ValueVisual type={item.key} badges={item.badges} />
      <p className="eco-value-card__title">{item.title}</p>
      <p className="eco-value-card__detail">{item.detail}</p>
      <div className="eco-value-card__badges">
        {item.badges.map((badge) => (
          <span key={badge} className="eco-value-card__badge">{badge}</span>
        ))}
      </div>
    </article>
  )
}

export default function Ecosystem({ embedded = false, onClose = null }) {
  const { setCopilotOpen, addChatMessage, navigate } = useApp()
  const [selected, setSelected]   = useState(null)
  const [count, setCount]         = useState(2847)
  const timer = useRef(null)
  const legacyStory = VALUE_PROPS.find((item) => item.key === 'legacy')
  const outcomeStory = VALUE_PROPS.find((item) => item.key === 'outcomes')
  const radiantStory = VALUE_PROPS.find((item) => item.key === 'radiant')

  useEffect(() => {
    timer.current = setInterval(() => setCount(p => Math.max(0, p + Math.floor(Math.random()*160 - 50))), 1100)
    return () => clearInterval(timer.current)
  }, [])

  const handleSelect = useCallback(id => setSelected(p => p === id ? null : id), [])

  // ── Path definitions ──────────────────────────────────────
  // source → nexus  (right edge of source box → left edge of nexus)
  const inPaths = DISPLAY_SOURCES.map(s => ({
    id: `in-${s.id}`,
    d:  curve(s.x + 72, s.y, NX - NR, NY),
    col: SC[s.status],
    dash: s.status === 'breach',
    // always show packets — breach shows red dashed moving dots
    packets: [0, 0.45, 0.85],
    dur: 2.0 + (parseInt(s.id[1]) % 4) * 0.35,
  }))

  // nexus → module  (right edge of nexus → left edge of module box)
  const outPaths = MODULES.map(m => ({
    id:  `out-${m.id}`,
    d:   curve(NX + NR, NY, m.x - MODULE_NODE_HALF, m.y),
    col: m.status !== 'offline' ? m.color : SC.offline,
    dash: m.status === 'offline',
    // offline still shows slow grey dashed dots
    packets: m.status !== 'offline' ? [0, 0.5] : [0.3],
    dur: 1.9 + MODULES.indexOf(m) * 0.25,
  }))

  // module write-back → nexus  (left of module → right of nexus, going below)
  // Routes: MVT and Trader write data back to nexus which pushes to SAP/Right Angle
  const writePaths = MODULES.filter(m => m.outputTo.length > 0 && m.status !== 'offline').map(m => ({
    id:  `wb-${m.id}`,
    // arc going below — control points dip down
    d:   `M ${m.x - MODULE_NODE_HALF} ${m.y + 10} C ${NX + 80} ${m.y + 60}, ${NX - 80} ${NY + 90}, ${NX - NR} ${NY + 15}`,
    col: '#f97316',
    packets: [0.1, 0.6],
    dur: 2.6 + MODULES.indexOf(m) * 0.3,
  }))

  // nexus output feed → SAP and Right Angle  (left of nexus → right of target source)
  const feedPaths = OUTPUT_SOURCE_IDS.map((sid, i) => {
    const src = DISPLAY_SOURCES.find(s => s.id === sid)
    return {
      id:  `feed-${sid}`,
      d:   `M ${NX - NR} ${NY - 10 + i * 20} C ${NX - 120} ${NY - 80 + i * 40}, ${src.x + 150} ${src.y - 40}, ${src.x + 72} ${src.y}`,
      col: '#f97316',
      packets: [0, 0.5],
      dur: 2.4 + i * 0.4,
    }
  })

  const selectedItem = DISPLAY_SOURCES.find(s => s.id === selected) || MODULES.find(m => m.id === selected)

  return (
    <div className={`ecosystem ${embedded ? 'ecosystem--embedded' : ''}`}>
      <div className="eco-header">
        <div>
          {embedded ? (
            <div className="eco-embedded-intro">
              <p className="eco-embedded-kicker">Live data flow overview</p>
              <p className="eco-embedded-sub">
                External systems into Radiant Nexus, downstream modules, and one shared AI access layer.
              </p>
            </div>
          ) : (
            <button className="eco-back-btn" onClick={() => navigate('launchpad')}>
              <ArrowLeft size={13} />
              Back to Launchpad
            </button>
          )}
          {!embedded ? <h1 className="page-title">Live Architecture</h1> : null}
          <p className="page-sub">Real-time data flow · Radiant Nexus data foundation · bidirectional pipeline view</p>
        </div>
        <div className="eco-header-actions">
          <div className="eco-legend">
            {[['#22c55e','Healthy'],['#f59e0b','Degraded'],['#ef4444','Failed'],['#f97316','Output Feed'],['#3b82f6','Scheduled']].map(([c,l]) => (
              <div className="eco-legend-item" key={l}>
                <span className="eco-legend-dot" style={{ background: c }}/>
                <span>{l}</span>
              </div>
            ))}
          </div>
          <button className="btn-secondary" onClick={() => { addChatMessage('user','Explain the current data flow and any issues'); setCopilotOpen(true) }}>
            <Bot size={13}/> Ask AI
          </button>
        </div>
      </div>

      {embedded ? (
        <div className="eco-embedded-layout">
          <aside className="eco-story-rail eco-story-rail--left">
            <ValueCard item={legacyStory} compact />
          </aside>

          <div className="eco-center-column">
            <article className="eco-outcome-banner">
              <div className="eco-outcome-banner__copy">
                <p className="eco-value-card__kicker">{outcomeStory.kicker}</p>
                <h3>{outcomeStory.title}</h3>
                <p>{outcomeStory.detail}</p>
              </div>
              <div className="eco-outcome-banner__badges">
                {outcomeStory.badges.map((badge) => (
                  <span key={badge} className="eco-outcome-pill">{badge}</span>
                ))}
              </div>
            </article>

            <div className="eco-canvas-wrap">
              <div className="eco-stats-bar">
                <div className="eco-stat-pill eco-stat-pill--safe"><span className="dot"/>8 Sources</div>
                <div className="eco-stat-pill eco-stat-pill--safe"><span className="dot"/>12 Pipelines Active</div>
                <div className="eco-stat-pill eco-stat-pill--warn"><span className="dot"/>2 Issues</div>
                <div className="eco-stat-pill eco-stat-pill--orange"><span className="dot"/>2 Output Feeds Active</div>
                <div className="eco-stat-pill eco-stat-pill--accent"><Activity size={11}/>{count.toLocaleString()} rec/s</div>
              </div>

              <svg viewBox={`0 0 ${W} ${H}`} className="eco-svg" preserveAspectRatio="xMidYMid meet">
                <defs>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                  </filter>
                  <filter id="zoneGlowCyan" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="8" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                  </filter>
                  <filter id="zoneGlowViolet" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="7" result="blur"/>
                    <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                  </filter>
                  {inPaths.map(p    => <path key={p.id}    id={p.id}    d={p.d} fill="none"/>)}
                  {outPaths.map(p   => <path key={p.id}    id={p.id}    d={p.d} fill="none"/>)}
                  {writePaths.map(p => <path key={p.id}    id={p.id}    d={p.d} fill="none"/>)}
                  {feedPaths.map(p  => <path key={p.id}    id={p.id}    d={p.d} fill="none"/>)}
                  {/* â”€â”€ Shared AI layer: 4 paths showing ALL Radiant components use LLMs â”€â”€ */}
                  {/* Nexus â†’ Local LLM (green) */}
                  <path id="ai-nex-local"  d={`M 520 ${NY+NR} C 520 560, 430 605, 430 ${AI_NODE_Y - 17}`} fill="none"/>
                  {/* Nexus â†’ External LLM (purple) */}
                  <path id="ai-nex-ext"    d={`M 560 ${NY+NR} C 560 560, 760 605, 760 ${AI_NODE_Y - 17}`} fill="none"/>
                  {/* Radiant Platform â†’ Local LLM (green, from left edge of platform box) */}
                  <path id="ai-plat-local" d={`M 844 350 C 750 460, 600 585, 430 ${AI_NODE_Y - 17}`} fill="none"/>
                  {/* Radiant Platform â†’ External LLM (purple, from bottom of platform box) */}
                  <path id="ai-plat-ext"   d={`M 972 618 C 972 646, 880 ${AI_NODE_Y - 17}, 760 ${AI_NODE_Y - 17}`} fill="none"/>
                </defs>

                {/* â”€â”€ OVERARCHING BOX: Source / External Systems â”€â”€ */}
                <rect x={8} y={22} width={204} height={710} rx={12}
                      fill="rgba(51,65,85,0.2)" stroke="rgba(125,148,179,0.74)" strokeWidth={1.6} strokeDasharray="10 6"/>
                <rect x={18} y={30} width={184} height={34} rx={10}
                      fill="rgba(15,23,42,0.82)" stroke="rgba(148,163,184,0.38)" strokeWidth={1}/>
                <text x={110} y={51} fill="#d7e8f8" fontSize={10.2} fontWeight="800" letterSpacing="0.16em" textAnchor="middle">SOURCE / EXTERNAL SYSTEMS</text>

                {/* â”€â”€ OVERARCHING BOX: Radiant â”€â”€ */}
                <rect x={222} y={22} width={888} height={710} rx={12}
                      fill="rgba(6,182,212,0.04)" stroke="rgba(45,212,191,0.64)" strokeWidth={2.1} strokeDasharray="10 6" filter="url(#zoneGlowCyan)"/>
                <text x={666} y={50} fill="#d86b1f" fontSize={14.5} fontWeight="800" letterSpacing="0.16em" textAnchor="middle" opacity={0.95}>RADIANT PLATFORM</text>

                {/* â”€â”€ Radiant Platform inner container â”€â”€ */}
                <rect x={844} y={48} width={256} height={570} rx={12}
                      fill="rgba(216,107,31,0.08)" stroke="rgba(216,107,31,0.52)" strokeWidth={1.7} strokeDasharray="6 4" filter="url(#zoneGlowViolet)"/>
                <line x1={893} y1={150} x2={893} y2={555} stroke="rgba(216,107,31,0.16)" strokeWidth={1} strokeDasharray="4 4"/>
                {[150,285,420,555].map(y => <line key={y} x1={893} y1={y} x2={891} y2={y} stroke="rgba(216,107,31,0.38)" strokeWidth={2}/>)}

                {/* â”€â”€ Connection lines: sources â†’ nexus â”€â”€ */}
                {inPaths.map(p => (
                  <path key={`line-${p.id}`} d={p.d} fill="none"
                        stroke={p.col} strokeWidth={p.dash ? 1 : 1.2} opacity={0.28}
                        strokeDasharray={p.dash ? '5 6' : 'none'}/>
                ))}
                {/* â”€â”€ Connection lines: nexus â†’ modules â”€â”€ */}
                {outPaths.map(p => (
                  <path key={`line-${p.id}`} d={p.d} fill="none"
                        stroke={p.col} strokeWidth={p.dash ? 1 : 1.5} opacity={0.32}
                        strokeDasharray={p.dash ? '5 7' : 'none'}/>
                ))}
                {/* â”€â”€ Write-back arcs â”€â”€ */}
                {writePaths.map(p => (
                  <path key={`line-${p.id}`} d={p.d} fill="none"
                        stroke={p.col} strokeWidth={1} opacity={0.22} strokeDasharray="4 5"/>
                ))}
                {/* â”€â”€ Output feed arcs â”€â”€ */}
                {feedPaths.map(p => (
                  <path key={`line-${p.id}`} d={p.d} fill="none"
                        stroke={p.col} strokeWidth={1} opacity={0.22} strokeDasharray="4 5"/>
                ))}
                {/* â”€â”€ Shared AI layer: static guide lines for all 4 paths â”€â”€ */}
                <path d={`M 520 ${NY+NR} C 520 560, 430 605, 430 ${AI_NODE_Y - 17}`}
                      fill="none" stroke="#10b981" strokeWidth={0.8} opacity={0.18} strokeDasharray="5 5"/>
                <path d={`M 560 ${NY+NR} C 560 560, 760 605, 760 ${AI_NODE_Y - 17}`}
                      fill="none" stroke="#8b5cf6" strokeWidth={0.8} opacity={0.18} strokeDasharray="5 5"/>
                <path d={`M 844 350 C 750 460, 600 585, 430 ${AI_NODE_Y - 17}`}
                      fill="none" stroke="#10b981" strokeWidth={0.8} opacity={0.18} strokeDasharray="5 5"/>
                <path d={`M 972 618 C 972 646, 880 ${AI_NODE_Y - 17}, 760 ${AI_NODE_Y - 17}`}
                      fill="none" stroke="#8b5cf6" strokeWidth={0.8} opacity={0.18} strokeDasharray="5 5"/>
                {/* â”€â”€ AI zone separator & bus â”€â”€ */}
                <rect x={230} y={AI_BUS_Y} width={882} height={124} rx={0}
                      fill="rgba(99,102,241,0.05)" stroke="rgba(129,140,248,0.26)" strokeWidth={1}/>
                <line x1={230} y1={AI_BUS_Y} x2={1112} y2={AI_BUS_Y}
                      stroke="rgba(99,102,241,0.25)" strokeWidth={1} strokeDasharray="7 4"/>
                <text x={671} y={AI_BUS_Y - 6} fill="#7f8cff" fontSize={9} fontWeight="700"
                      letterSpacing="0.12em" textAnchor="middle">SHARED AI ACCESS LAYER</text>
                {/* â”€â”€ Connector stub from Nexus down to bus â”€â”€ */}
                <line x1={540} y1={NY+NR+2} x2={540} y2={AI_BUS_Y - 2}
                      stroke="rgba(99,102,241,0.15)" strokeWidth={1} strokeDasharray="4 5"/>
                {/* â”€â”€ Connector stub from Platform container down to bus â”€â”€ */}
                <line x1={972} y1={618} x2={972} y2={AI_BUS_Y - 2}
                      stroke="rgba(99,102,241,0.15)" strokeWidth={1}/>

                <g transform="translate(376 583)">
                  <rect x="0" y="0" width="118" height="24" rx="12" fill="rgba(16,185,129,0.12)" stroke="rgba(16,185,129,0.36)" strokeWidth="1"/>
                  <text x="59" y="16" fill="#4ade80" fontSize="9.4" fontWeight="700" textAnchor="middle">MOLECULE TRACKING</text>
                </g>
                <g transform="translate(501 583)">
                  <rect x="0" y="0" width="126" height="24" rx="12" fill="rgba(249,115,22,0.11)" stroke="rgba(249,115,22,0.34)" strokeWidth="1"/>
                  <text x="63" y="16" fill="#fb923c" fontSize="9.4" fontWeight="700" textAnchor="middle">LOCATION-LEVEL P&amp;L</text>
                </g>
                <g transform="translate(636 583)">
                  <rect x="0" y="0" width="122" height="24" rx="12" fill="rgba(59,130,246,0.11)" stroke="rgba(59,130,246,0.34)" strokeWidth="1"/>
                  <text x="61" y="16" fill="#60a5fa" fontSize="9.4" fontWeight="700" textAnchor="middle">TRACEABLE MOVEMENTS</text>
                </g>

                {/* â”€â”€ Animated packets: inbound â”€â”€ */}
                {inPaths.map((p, i) =>
                  p.packets.map((delay, j) => (
                    <Packet key={`${p.id}-${j}`} pathId={p.id} color={p.col} dur={p.dur} delay={delay + i * 0.18}/>
                  ))
                )}
                {/* â”€â”€ Animated packets: outbound â”€â”€ */}
                {outPaths.map((p, i) =>
                  p.packets.map((delay, j) => (
                    <Packet key={`${p.id}-${j}`} pathId={p.id} color={p.col} dur={p.dur} delay={delay}/>
                  ))
                )}
                {/* â”€â”€ Animated packets: write-back â”€â”€ */}
                {writePaths.map((p, i) =>
                  p.packets.map((delay, j) => (
                    <Packet key={`${p.id}-${j}`} pathId={p.id} color={p.col} dur={p.dur} delay={delay + i * 0.3}/>
                  ))
                )}
                {/* â”€â”€ Animated packets: output feed â”€â”€ */}
                {feedPaths.map((p, i) =>
                  p.packets.map((delay, j) => (
                    <Packet key={`${p.id}-${j}`} pathId={p.id} color={p.col} dur={p.dur} delay={delay}/>
                  ))
                )}
                {/* â”€â”€ Animated packets: all 4 AI query streams â”€â”€ */}
                <Packet pathId="ai-nex-local"  color="#10b981" dur={3.8} delay={0}/>
                <Packet pathId="ai-nex-ext"    color="#8b5cf6" dur={4.2} delay={1.1}/>
                <Packet pathId="ai-plat-local" color="#10b981" dur={4.6} delay={2.0}/>
                <Packet pathId="ai-plat-ext"   color="#8b5cf6" dur={3.4} delay={0.5}/>

                {/* â”€â”€ Source nodes â”€â”€ */}
                {DISPLAY_SOURCES.map(s => (
                  <SourceNode key={s.id} src={s} selected={selected === s.id} onClick={handleSelect}/>
                ))}

                {/* â”€â”€ Nexus â”€â”€ */}
                <NexusNode count={count}/>

                {/* â”€â”€ Module nodes â”€â”€ */}
                {MODULES.map(m => (
                  <ModuleNode key={m.id} mod={m} selected={selected === m.id} onClick={handleSelect}/>
                ))}

                {/* â”€â”€ LLM nodes â”€â”€ */}
                {LLM_NODES.map(n => (
                  <g key={n.id} style={{ cursor:'default' }}>
                    <circle cx={n.x} cy={AI_NODE_Y} r={46} fill="none"
                            stroke={n.color} strokeWidth={0.6} opacity={0.15}/>
                    <rect x={n.x-66} y={AI_NODE_Y-24} width={132} height={48} rx={10}
                          fill="#1a2744" stroke={n.color} strokeWidth={1.2}/>
                    <rect x={n.x-66} y={AI_NODE_Y-24} width={132} height={4} rx={2} fill={n.color} opacity={0.75}/>
                    <NodeIcon type={n.icon} cx={n.x-42} cy={AI_NODE_Y+2} color={n.color}/>
                    <text x={n.x-20} y={AI_NODE_Y-6}  fill="#f1f5f9" fontSize={11.5} fontWeight="700">{n.label}</text>
                    <text x={n.x-20} y={AI_NODE_Y+9}  fill="#8fa2b8" fontSize={9.2}>{n.sub}</text>
                    <text x={n.x} y={AI_NODE_Y+30} fill={n.color} fontSize={7.8} textAnchor="middle" opacity={0.78}>
                      Nexus Â· Segment P&L Â· Trader Â· Credit Â· Risk
                    </text>
                  </g>
                ))}
                <text x={671} y={754} fill="#64748b" fontSize={8.5} fontWeight="600"
                      letterSpacing="0.1em" textAnchor="middle">ALL RADIANT MODULES SHARE THIS LAYER</text>
              </svg>

              {selectedItem && (
                <div className="eco-detail-panel">
                  <div className="eco-detail-header">
                    <span className="eco-detail-name">{selectedItem.label || selectedItem.fullName}</span>
                    <span className={`eco-detail-status eco-detail-status--${selectedItem.status}`}>
                      {selectedItem.status}
                    </span>
                  </div>
                  <div className="eco-detail-sub">{selectedItem.sub || selectedItem.fullName}</div>
                  {selectedItem.rate && (
                    <div className="eco-detail-row"><span>Throughput</span><span>{selectedItem.rate}</span></div>
                  )}
                  {selectedItem.outputTo?.length > 0 && (
                    <div className="eco-detail-row eco-detail-row--orange"><span>Sends output to</span><span>SAP and Right Angle</span></div>
                  )}
                  <button className="eco-detail-ai" onClick={() => {
                    addChatMessage('user', `Tell me about ${selectedItem.label}: status, data flow, and any issues`)
                    setCopilotOpen(true)
                  }}>
                    <Zap size={11}/> Ask AI about this node
                  </button>
                </div>
              )}
            </div>
          </div>

          <aside className="eco-story-rail eco-story-rail--right">
            <ValueCard item={radiantStory} compact />
          </aside>
        </div>
      ) : (
        <>
          <div className="eco-value-strip">
            {VALUE_PROPS.map((item) => (
              <ValueCard key={item.title} item={item} />
            ))}
          </div>

          <div className="eco-canvas-wrap">
        <div className="eco-stats-bar">
          <div className="eco-stat-pill eco-stat-pill--safe"><span className="dot"/>8 Sources</div>
          <div className="eco-stat-pill eco-stat-pill--safe"><span className="dot"/>12 Pipelines Active</div>
          <div className="eco-stat-pill eco-stat-pill--warn"><span className="dot"/>2 Issues</div>
          <div className="eco-stat-pill eco-stat-pill--orange"><span className="dot"/>2 Output Feeds Active</div>
          <div className="eco-stat-pill eco-stat-pill--accent"><Activity size={11}/>{count.toLocaleString()} rec/s</div>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="eco-svg" preserveAspectRatio="xMidYMid meet">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="zoneGlowCyan" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="8" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <filter id="zoneGlowViolet" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="7" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            {inPaths.map(p    => <path key={p.id}    id={p.id}    d={p.d} fill="none"/>)}
            {outPaths.map(p   => <path key={p.id}    id={p.id}    d={p.d} fill="none"/>)}
            {writePaths.map(p => <path key={p.id}    id={p.id}    d={p.d} fill="none"/>)}
            {feedPaths.map(p  => <path key={p.id}    id={p.id}    d={p.d} fill="none"/>)}
            {/* ── Shared AI layer: 4 paths showing ALL Radiant components use LLMs ── */}
            {/* Nexus → Local LLM (green) */}
            <path id="ai-nex-local"  d={`M 520 ${NY+NR} C 520 560, 430 605, 430 ${AI_NODE_Y - 17}`} fill="none"/>
            {/* Nexus → External LLM (purple) */}
            <path id="ai-nex-ext"    d={`M 560 ${NY+NR} C 560 560, 760 605, 760 ${AI_NODE_Y - 17}`} fill="none"/>
            {/* Radiant Platform → Local LLM (green, from left edge of platform box) */}
            <path id="ai-plat-local" d={`M 844 350 C 750 460, 600 585, 430 ${AI_NODE_Y - 17}`} fill="none"/>
            {/* Radiant Platform → External LLM (purple, from bottom of platform box) */}
            <path id="ai-plat-ext"   d={`M 972 618 C 972 646, 880 ${AI_NODE_Y - 17}, 760 ${AI_NODE_Y - 17}`} fill="none"/>
          </defs>

          {/* ── OVERARCHING BOX: Source / External Systems ── */}
          <rect x={8} y={22} width={204} height={710} rx={12}
                fill="rgba(51,65,85,0.2)" stroke="rgba(125,148,179,0.74)" strokeWidth={1.6} strokeDasharray="10 6"/>
          <rect x={18} y={30} width={184} height={34} rx={10}
                fill="rgba(15,23,42,0.82)" stroke="rgba(148,163,184,0.38)" strokeWidth={1}/>
          <text x={110} y={51} fill="#d7e8f8" fontSize={10.2} fontWeight="800" letterSpacing="0.16em" textAnchor="middle">SOURCE / EXTERNAL SYSTEMS</text>

          {/* ── OVERARCHING BOX: Radiant ── */}
          <rect x={222} y={22} width={888} height={710} rx={12}
                fill="rgba(6,182,212,0.04)" stroke="rgba(45,212,191,0.64)" strokeWidth={2.1} strokeDasharray="10 6" filter="url(#zoneGlowCyan)"/>
          <text x={666} y={50} fill="#d86b1f" fontSize={14.5} fontWeight="800" letterSpacing="0.16em" textAnchor="middle" opacity={0.95}>RADIANT PLATFORM</text>

          {/* ── Inner label: Radiant – Nexus ── */}

          {/* ── Radiant Platform inner container ── */}
          <rect x={844} y={48} width={256} height={570} rx={12}
                fill="rgba(216,107,31,0.08)" stroke="rgba(216,107,31,0.52)" strokeWidth={1.7} strokeDasharray="6 4" filter="url(#zoneGlowViolet)"/>
          <line x1={893} y1={150} x2={893} y2={555} stroke="rgba(167,139,250,0.12)" strokeWidth={1} strokeDasharray="4 4"/>
          {[150,285,420,555].map(y => <line key={y} x1={893} y1={y} x2={891} y2={y} stroke="rgba(167,139,250,0.28)" strokeWidth={2}/>)}

          {/* ── Connection lines: sources → nexus ── */}
          {inPaths.map(p => (
            <path key={`line-${p.id}`} d={p.d} fill="none"
                  stroke={p.col} strokeWidth={p.dash ? 1 : 1.2} opacity={0.28}
                  strokeDasharray={p.dash ? '5 6' : 'none'}/>
          ))}
          {/* ── Connection lines: nexus → modules ── */}
          {outPaths.map(p => (
            <path key={`line-${p.id}`} d={p.d} fill="none"
                  stroke={p.col} strokeWidth={p.dash ? 1 : 1.5} opacity={0.32}
                  strokeDasharray={p.dash ? '5 7' : 'none'}/>
          ))}
          {/* ── Write-back arcs ── */}
          {writePaths.map(p => (
            <path key={`line-${p.id}`} d={p.d} fill="none"
                  stroke={p.col} strokeWidth={1} opacity={0.22} strokeDasharray="4 5"/>
          ))}
          {/* ── Output feed arcs ── */}
          {feedPaths.map(p => (
            <path key={`line-${p.id}`} d={p.d} fill="none"
                  stroke={p.col} strokeWidth={1} opacity={0.22} strokeDasharray="4 5"/>
          ))}
          {/* ── Shared AI layer: static guide lines for all 4 paths ── */}
          <path d={`M 520 ${NY+NR} C 520 560, 430 605, 430 ${AI_NODE_Y - 17}`}
                fill="none" stroke="#10b981" strokeWidth={0.8} opacity={0.18} strokeDasharray="5 5"/>
          <path d={`M 560 ${NY+NR} C 560 560, 760 605, 760 ${AI_NODE_Y - 17}`}
                fill="none" stroke="#8b5cf6" strokeWidth={0.8} opacity={0.18} strokeDasharray="5 5"/>
          <path d={`M 844 350 C 750 460, 600 585, 430 ${AI_NODE_Y - 17}`}
                fill="none" stroke="#10b981" strokeWidth={0.8} opacity={0.18} strokeDasharray="5 5"/>
          <path d={`M 972 618 C 972 646, 880 ${AI_NODE_Y - 17}, 760 ${AI_NODE_Y - 17}`}
                fill="none" stroke="#8b5cf6" strokeWidth={0.8} opacity={0.18} strokeDasharray="5 5"/>
          {/* ── AI zone separator & bus ── */}
          <rect x={230} y={AI_BUS_Y} width={882} height={124} rx={0}
                fill="rgba(99,102,241,0.05)" stroke="rgba(129,140,248,0.26)" strokeWidth={1}/>
          <line x1={230} y1={AI_BUS_Y} x2={1112} y2={AI_BUS_Y}
                stroke="rgba(99,102,241,0.25)" strokeWidth={1} strokeDasharray="7 4"/>
          <text x={671} y={AI_BUS_Y - 6} fill="#7f8cff" fontSize={9} fontWeight="700"
                letterSpacing="0.12em" textAnchor="middle">SHARED AI ACCESS LAYER</text>
          {/* ── Connector stub from Nexus down to bus ── */}
          <line x1={540} y1={NY+NR+2} x2={540} y2={AI_BUS_Y - 2}
                stroke="rgba(99,102,241,0.15)" strokeWidth={1} strokeDasharray="4 5"/>
          {/* ── Connector stub from Platform container down to bus ── */}
          <line x1={972} y1={618} x2={972} y2={AI_BUS_Y - 2}
                stroke="rgba(99,102,241,0.15)" strokeWidth={1}/>

          <g transform="translate(30 662)">
            <rect x="0" y="0" width="162" height="52" rx="12"
                  fill="rgba(15,23,42,0.84)" stroke="rgba(125,148,179,0.34)" strokeWidth="1"/>
            <circle cx="24" cy="19" r="7" fill="none" stroke="#8fb8db" strokeWidth="1.1"/>
            <path d="M 14 39 Q 24 28 34 39" fill="none" stroke="#8fb8db" strokeWidth="1.1"/>
            <rect x="50" y="10" width="18" height="12" rx="3" fill="none" stroke="#3b82f6" strokeWidth="1"/>
            <rect x="78" y="6" width="18" height="12" rx="3" fill="none" stroke="#f59e0b" strokeWidth="1"/>
            <rect x="106" y="14" width="18" height="12" rx="3" fill="none" stroke="#10b981" strokeWidth="1"/>
            <path d="M 43 35 C 60 30, 73 24, 87 18" fill="none" stroke="rgba(148,163,184,0.5)" strokeWidth="1" strokeDasharray="3 4"/>
            <path d="M 67 27 C 82 25, 95 22, 115 20" fill="none" stroke="rgba(148,163,184,0.5)" strokeWidth="1" strokeDasharray="3 4"/>
            <text x="50" y="41" fill="#c6d7e8" fontSize="8.6" fontWeight="700">Legacy user chases multiple systems</text>
          </g>

          <g transform="translate(850 662)">
            <rect x="0" y="0" width="226" height="52" rx="12"
                  fill="rgba(17,24,39,0.86)" stroke="rgba(94,234,212,0.32)" strokeWidth="1"/>
            <rect x="16" y="10" width="78" height="28" rx="8" fill="rgba(10,36,56,0.72)" stroke="rgba(34,211,238,0.34)" strokeWidth="1"/>
            <line x1="24" y1="19" x2="86" y2="19" stroke="rgba(93,226,247,0.7)" strokeWidth="1"/>
            <line x1="24" y1="26" x2="74" y2="26" stroke="rgba(93,226,247,0.44)" strokeWidth="1"/>
            <circle cx="126" cy="18" r="7" fill="none" stroke="#d7f7ff" strokeWidth="1.1"/>
            <path d="M 116 39 Q 126 28 136 39" fill="none" stroke="#d7f7ff" strokeWidth="1.1"/>
            <circle cx="177" cy="24" r="13" fill="rgba(34,211,238,0.14)" stroke="rgba(45,212,191,0.72)" strokeWidth="1.2"/>
            <circle cx="173" cy="22" r="1.8" fill="#5eead4"/>
            <circle cx="181" cy="22" r="1.8" fill="#5eead4"/>
            <path d="M 173 28 Q 177 31 181 28" fill="none" stroke="#5eead4" strokeWidth="1"/>
            <path d="M 139 24 C 149 20, 156 20, 164 24" fill="none" stroke="rgba(94,234,212,0.48)" strokeWidth="1.2"/>
            <text x="16" y="45" fill="#dff8ff" fontSize="8.8" fontWeight="700">One Radiant workspace with AI beside the user</text>
          </g>

          <g transform="translate(376 583)">
            <rect x="0" y="0" width="118" height="24" rx="12" fill="rgba(16,185,129,0.12)" stroke="rgba(16,185,129,0.36)" strokeWidth="1"/>
            <text x="59" y="16" fill="#4ade80" fontSize="9.4" fontWeight="700" textAnchor="middle">MOLECULE TRACKING</text>
          </g>
          <g transform="translate(501 583)">
            <rect x="0" y="0" width="126" height="24" rx="12" fill="rgba(249,115,22,0.11)" stroke="rgba(249,115,22,0.34)" strokeWidth="1"/>
            <text x="63" y="16" fill="#fb923c" fontSize="9.4" fontWeight="700" textAnchor="middle">LOCATION-LEVEL P&amp;L</text>
          </g>
          <g transform="translate(636 583)">
            <rect x="0" y="0" width="122" height="24" rx="12" fill="rgba(59,130,246,0.11)" stroke="rgba(59,130,246,0.34)" strokeWidth="1"/>
            <text x="61" y="16" fill="#60a5fa" fontSize="9.4" fontWeight="700" textAnchor="middle">TRACEABLE MOVEMENTS</text>
          </g>

          {/* ── Animated packets: inbound ── */}
          {inPaths.map((p, i) =>
            p.packets.map((delay, j) => (
              <Packet key={`${p.id}-${j}`} pathId={p.id} color={p.col} dur={p.dur} delay={delay + i * 0.18}/>
            ))
          )}
          {/* ── Animated packets: outbound ── */}
          {outPaths.map((p, i) =>
            p.packets.map((delay, j) => (
              <Packet key={`${p.id}-${j}`} pathId={p.id} color={p.col} dur={p.dur} delay={delay}/>
            ))
          )}
          {/* ── Animated packets: write-back ── */}
          {writePaths.map((p, i) =>
            p.packets.map((delay, j) => (
              <Packet key={`${p.id}-${j}`} pathId={p.id} color={p.col} dur={p.dur} delay={delay + i * 0.3}/>
            ))
          )}
          {/* ── Animated packets: output feed ── */}
          {feedPaths.map((p, i) =>
            p.packets.map((delay, j) => (
              <Packet key={`${p.id}-${j}`} pathId={p.id} color={p.col} dur={p.dur} delay={delay}/>
            ))
          )}
          {/* ── Animated packets: all 4 AI query streams ── */}
          <Packet pathId="ai-nex-local"  color="#10b981" dur={3.8} delay={0}/>
          <Packet pathId="ai-nex-ext"    color="#8b5cf6" dur={4.2} delay={1.1}/>
          <Packet pathId="ai-plat-local" color="#10b981" dur={4.6} delay={2.0}/>
          <Packet pathId="ai-plat-ext"   color="#8b5cf6" dur={3.4} delay={0.5}/>

          {/* ── Source nodes ── */}
          {DISPLAY_SOURCES.map(s => (
            <SourceNode key={s.id} src={s} selected={selected === s.id} onClick={handleSelect}/>
          ))}

          {/* ── Nexus ── */}
          <NexusNode count={count}/>

          {/* ── Module nodes ── */}
          {MODULES.map(m => (
            <ModuleNode key={m.id} mod={m} selected={selected === m.id} onClick={handleSelect}/>
          ))}

          {/* ── LLM nodes ── */}
          {LLM_NODES.map(n => (
            <g key={n.id} style={{ cursor:'default' }}>
              {/* Glow ring */}
              <circle cx={n.x} cy={AI_NODE_Y} r={46} fill="none"
                      stroke={n.color} strokeWidth={0.6} opacity={0.15}/>
              {/* Node body */}
              <rect x={n.x-66} y={AI_NODE_Y-24} width={132} height={48} rx={10}
                    fill="#1a2744" stroke={n.color} strokeWidth={1.2}/>
              {/* Top accent bar */}
              <rect x={n.x-66} y={AI_NODE_Y-24} width={132} height={4} rx={2} fill={n.color} opacity={0.75}/>
              {/* Icon */}
              <NodeIcon type={n.icon} cx={n.x-42} cy={AI_NODE_Y+2} color={n.color}/>
              {/* Labels */}
              <text x={n.x-20} y={AI_NODE_Y-6}  fill="#f1f5f9" fontSize={11.5} fontWeight="700">{n.label}</text>
              <text x={n.x-20} y={AI_NODE_Y+9}  fill="#8fa2b8" fontSize={9.2}>{n.sub}</text>
              {/* "Used by all modules" annotation */}
              <text x={n.x} y={AI_NODE_Y+30} fill={n.color} fontSize={7.8} textAnchor="middle" opacity={0.78}>
                Nexus · Segment P&L · Trader · Credit · Risk
              </text>
            </g>
          ))}
          {/* AI layer bottom label */}
          <text x={671} y={754} fill="#64748b" fontSize={8.5} fontWeight="600"
                letterSpacing="0.1em" textAnchor="middle">ALL RADIANT MODULES SHARE THIS LAYER</text>
        </svg>

        {selectedItem && (
          <div className="eco-detail-panel">
            <div className="eco-detail-header">
              <span className="eco-detail-name">{selectedItem.label || selectedItem.fullName}</span>
              <span className={`eco-detail-status eco-detail-status--${selectedItem.status}`}>
                {selectedItem.status}
              </span>
            </div>
            <div className="eco-detail-sub">{selectedItem.sub || selectedItem.fullName}</div>
            {selectedItem.rate && (
              <div className="eco-detail-row"><span>Throughput</span><span>{selectedItem.rate}</span></div>
            )}
            {selectedItem.outputTo?.length > 0 && (
              <div className="eco-detail-row eco-detail-row--orange"><span>Sends output to</span><span>SAP and Right Angle</span></div>
            )}
            <button className="eco-detail-ai" onClick={() => {
              addChatMessage('user', `Tell me about ${selectedItem.label}: status, data flow, and any issues`)
              setCopilotOpen(true)
            }}>
              <Zap size={11}/> Ask AI about this node
            </button>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  )
}
