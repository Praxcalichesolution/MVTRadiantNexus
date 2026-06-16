import { Construction } from 'lucide-react'

export default function Placeholder({ title, sub }) {
  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{title}</h1>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 32 }}>{sub}</p>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: 12, height: 300,
        background: 'var(--bg-card)', border: '1px dashed var(--border)',
        borderRadius: 'var(--radius-lg)', color: 'var(--text-muted)'
      }}>
        <Construction size={32} style={{ opacity: 0.3 }} />
        <span style={{ fontSize: 13 }}>Screen coming soon</span>
      </div>
    </div>
  )
}
