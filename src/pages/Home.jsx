import { useNavigate } from 'react-router-dom'

export default function Home({ groups, userName, mode, onSwitchMode, onLogout }) {
  const navigate = useNavigate()
  const isGroup = mode === 'group'

  return (
    <div className="page">
      {/* Top bar */}
      <div className="top-bar">
        <div style={{ fontSize: 22 }}>🔗</div>
        <span className="top-bar-title">LetsLink</span>
        <button className="icon-btn" onClick={onLogout} title="Log out">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>

      {/* Greeting */}
      <div style={{ padding: '20px 20px 0' }}>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 2 }}>Good to see you 👋</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 16 }}>
          Hey, {userName}
        </div>

        {/* Mode toggle pill */}
        <div style={{
          display: 'inline-flex', background: 'var(--tag-bg)',
          borderRadius: 100, padding: 4, marginBottom: 24,
        }}>
          {['solo', 'group'].map(m => (
            <button key={m} onClick={() => onSwitchMode(m)} style={{
              padding: '8px 18px', borderRadius: 100, border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: 600,
              background: mode === m ? 'var(--primary)' : 'transparent',
              color: mode === m ? 'white' : 'var(--text-muted)',
              transition: 'all 0.2s',
            }}>
              {m === 'solo' ? '🚶 Solo' : '👥 Group'}
            </button>
          ))}
        </div>
      </div>

      {/* Feature tiles */}
      <div style={{ padding: '0 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

        {/* Explore */}
        <Tile
          emoji="🗺"
          label="Explore"
          sub="Find nearby spaces & events"
          color="#FDF0E8"
          accent="#E8652A"
          onClick={() => navigate('/explore')}
          wide={false}
        />

        {/* Rewards */}
        <Tile
          emoji="🏆"
          label="Rewards"
          sub="800 pts · Level 1"
          color="#FFF9E6"
          accent="#E5B830"
          onClick={() => navigate('/rewards')}
        />

        {/* Chat — full width */}
        <Tile
          emoji="💬"
          label="Chat"
          sub="5 conversations"
          color="#EEF4FF"
          accent="#5B7FD4"
          onClick={() => navigate('/chat')}
          wide
        />

        {/* Groups — only in group mode, full width */}
        {isGroup && (
          <Tile
            emoji="👥"
            label="My Groups"
            sub={`${groups.length} group${groups.length !== 1 ? 's' : ''} · Tap to plan`}
            color="#EDFAF1"
            accent="#3D8C40"
            onClick={() => navigate('/groups')}
            wide
          />
        )}

        {/* Create / Join group — only in group mode */}
        {isGroup && (
          <>
            <Tile
              emoji="➕"
              label="Create Group"
              sub="Start a new outing"
              color="#FDF0E8"
              accent="#E8652A"
              onClick={() => navigate('/create-group')}
            />
            <Tile
              emoji="🚪"
              label="Join Group"
              sub="Accept invites"
              color="#F4EEFF"
              accent="#8B5CF6"
              onClick={() => navigate('/join-group')}
            />
          </>
        )}
      </div>

      {/* Solo mode nudge */}
      {!isGroup && (
        <div style={{ margin: '20px 20px 0', background: 'var(--primary-light)', borderRadius: 16, padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 3 }}>Want to plan with friends?</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Switch to Group mode above</div>
          </div>
          <div style={{ fontSize: 28 }}>👥</div>
        </div>
      )}

      {/* Recent / upcoming quick-view */}
      {isGroup && groups.length > 0 && (
        <div style={{ padding: '20px 20px 0' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Your Groups</div>
          {groups.slice(0, 2).map(g => (
            <div key={g.id}
              onClick={() => navigate(`/group/${g.id}`)}
              style={{
                background: 'white', borderRadius: 14, padding: '14px', marginBottom: 10,
                display: 'flex', alignItems: 'center', gap: 12,
                boxShadow: 'var(--shadow)', cursor: 'pointer',
              }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                {g.memberEmojis[0]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{g.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Upcoming: {g.upcoming}</div>
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                {g.currentMembers}/{g.maxMembers}
              </span>
            </div>
          ))}
          {groups.length > 2 && (
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/groups')}>
              See all {groups.length} groups →
            </button>
          )}
        </div>
      )}

      <div style={{ height: 8 }} />
    </div>
  )
}

function Tile({ emoji, label, sub, color, accent, onClick, wide }) {
  return (
    <button
      onClick={onClick}
      style={{
        gridColumn: wide ? 'span 2' : 'span 1',
        background: color,
        border: `1.5px solid ${accent}22`,
        borderRadius: 18,
        padding: '18px',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'all 0.18s',
        boxShadow: 'var(--shadow)',
        fontFamily: 'var(--font-body)',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--shadow)' }}
    >
      <div style={{ fontSize: wide ? 28 : 32, marginBottom: 8 }}>{emoji}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: '#1A1A1A', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 12, color: accent, fontWeight: 500 }}>{sub}</div>
    </button>
  )
}
