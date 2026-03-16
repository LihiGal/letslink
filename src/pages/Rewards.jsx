import { useState } from 'react'
import { CURRENT_USER } from '../data/hardcoded'
import { HomeIconBtn } from '../components/BottomNav'
import Toast from '../components/Toast'

export default function Rewards() {
  const [toast, setToast] = useState(null)
  const pct = Math.round((CURRENT_USER.points / CURRENT_USER.nextLevelPoints) * 100)

  const handleRedeem = () => {
    setToast('Not enough Points to redeem!')
  }

  return (
    <div className="page">
      <div className="top-bar">
        <HomeIconBtn />
        <span className="top-bar-title">Rewards</span>
        <button className="icon-btn" onClick={() => {}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </button>
      </div>

      <div style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {/* Badge icon */}
        <div style={{ width: 120, height: 120, marginBottom: 28, position: 'relative' }}>
          <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" width="120" height="120">
            {/* Ribbon */}
            <path d="M45 72 L30 110 L60 90 L90 110 L75 72" fill="var(--primary)" opacity="0.8"/>
            {/* Circle */}
            <circle cx="60" cy="50" r="38" fill="white" stroke="var(--primary)" strokeWidth="4"/>
            <circle cx="60" cy="50" r="30" fill="var(--primary-light)" stroke="var(--primary)" strokeWidth="2" strokeDasharray="4 3"/>
            {/* Check */}
            <circle cx="60" cy="50" r="20" fill="var(--primary)"/>
            <path d="M50 50 L57 57 L70 43" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        {/* Points */}
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>
          {CURRENT_USER.points.toLocaleString()} points
        </div>

        {/* Level bar */}
        <div style={{ width: '100%', marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            <span>Level {CURRENT_USER.level}</span>
            <span>Level {CURRENT_USER.level + 1}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 6 }}>
            {CURRENT_USER.points}/{CURRENT_USER.nextLevelPoints} points to next level
          </div>
        </div>

        <div style={{ height: 32 }} />

        {/* Redeem button */}
        <button className="btn btn-primary btn-full" style={{ fontSize: 16, padding: '14px' }} onClick={handleRedeem}>
          Redeem
        </button>

        {/* How to earn */}
        <div style={{ marginTop: 32, width: '100%' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>How to earn points</div>
          {[
            { emoji: '📍', label: 'Attend an event', pts: '+50 pts' },
            { emoji: '👥', label: 'Join a new group', pts: '+30 pts' },
            { emoji: '🎯', label: 'Plan a group outing', pts: '+100 pts' },
            { emoji: '🌟', label: 'Invite a friend', pts: '+20 pts' },
          ].map(({ emoji, label, pts }) => (
            <div key={label} style={{
              background: 'var(--card)', borderRadius: 12, padding: '14px 16px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 8, boxShadow: 'var(--shadow)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 22 }}>{emoji}</span>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{label}</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{pts}</span>
            </div>
          ))}
        </div>
      </div>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}
