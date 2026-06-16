import { useState } from 'react'
import { Eye, EyeOff, Bot, Zap } from 'lucide-react'
import './Login.css'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('demo@radiant.local')
  const [password, setPassword] = useState('Radiant123!')
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (!email || !password) { setError('Please enter your credentials.'); return }
    onLogin({ email })
  }

  return (
    <div className="login-bg">
      <div className="login-glow" />
      <div className="login-panel">
        <div className="login-logo">
          <Zap size={18} className="login-logo-icon" />
          <div>
            <div className="login-logo-name">RADIANT</div>
            <div className="login-logo-tag">Enterprise Data Platform</div>
          </div>
        </div>

        <h2 className="login-title">Sign in</h2>
        <p className="login-sub">Access the Radiant platform portal</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={submit} className="login-form">
          <div className="login-field">
            <label className="login-label">EMAIL</label>
            <input className="login-input" type="email" value={email}
                   onChange={e => setEmail(e.target.value)} placeholder="you@company.com" />
          </div>
          <div className="login-field">
            <label className="login-label">PASSWORD</label>
            <div className="pwd-wrap">
              <input className="login-input" type={showPwd ? 'text' : 'password'} value={password}
                     onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
              <button type="button" className="pwd-toggle" onClick={() => setShowPwd(p => !p)}>
                {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <button type="submit" className="login-btn">Sign in</button>
        </form>

        <div className="login-ai-note">
          <Bot size={12} />
          AI Copilot · Context-aware · Powered by Claude
        </div>
      </div>
    </div>
  )
}
