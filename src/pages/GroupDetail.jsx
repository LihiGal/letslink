import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { VENUES } from '../data/hardcoded'
import Toast from '../components/Toast'

// ─── Main Group Detail ──────────────────────────────────────────────
export default function GroupDetail({ groups, onUpdateGroup }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const group = groups.find(g => g.id === id)
  const [step, setStep] = useState('availability') // availability | preferences | suggestions | booked | visibility
  const [toast, setToast] = useState(null)
  const [showNotAllConfirmed, setShowNotAllConfirmed] = useState(false)
  const [dateStr, setDateStr] = useState('')
  const [timeStr, setTimeStr] = useState('')
  const [votes, setVotes] = useState({})                 // venueId → voted bool
  const [selectedVenue, setSelectedVenue] = useState(null)
  const [selectedInterest, setSelectedInterest] = useState(null)
  const [filterPlaces, setFilterPlaces] = useState('New')
  const [preferredTime, setPreferredTime] = useState('6 p.m.')
  const [visibilityChoice, setVisibilityChoice] = useState('Members only')
  const [slots, setSlots] = useState('1')
  const [safety, setSafety] = useState(true)

  if (!group) return (
    <div className="page">
      <div className="top-bar">
        <button className="top-bar-back" onClick={() => navigate('/')}>← Back</button>
        <span className="top-bar-title">Group</span>
        <div />
      </div>
      <div className="empty-state"><div>Group not found.</div></div>
    </div>
  )

  const confirmedMembers = Object.entries(group.availability).filter(([, v]) => v).map(([k]) => k)
  const allConfirmed = confirmedMembers.length === Object.keys(group.availability).length

  const handlePlan = () => {
    if (!allConfirmed) { setShowNotAllConfirmed(true); return }
    setStep('preferences')
  }

  const handleVote = (venueId) => {
    setVotes(prev => ({ ...prev, [venueId]: !prev[venueId] }))
  }

  const handleSelect = () => {
    const voted = VENUES.filter(v => votes[v.id])
    setSelectedVenue(voted[0] || VENUES[0])
    setStep('booked')
  }

  const handleConfirm = () => setStep('visibility')

  const handleVisibilityConfirm = () => {
    onUpdateGroup(group.id, { planBooked: selectedVenue })
    setToast('Plan confirmed! 🎉')
    setTimeout(() => navigate('/'), 1400)
  }

  return (
    <div className="page">
      {/* Top bar */}
      <div className="top-bar">
        <button className="top-bar-back" onClick={() => step === 'availability' ? navigate('/') : setStep(prev => {
          const order = ['availability', 'preferences', 'suggestions', 'booked', 'visibility']
          const i = order.indexOf(prev)
          return i > 0 ? order[i - 1] : 'availability'
        })}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          {step === 'availability' ? 'Home' : 'Back'}
        </button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700 }}>{group.name}</div>
        </div>
        <button className="icon-btn" onClick={() => navigate('/chat')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
        </button>
      </div>

      {/* ── Step: Availability ── */}
      {step === 'availability' && (
        <AvailabilityStep
          group={group}
          dateStr={dateStr} setDateStr={setDateStr}
          timeStr={timeStr} setTimeStr={setTimeStr}
          showNotAllConfirmed={showNotAllConfirmed}
          setShowNotAllConfirmed={setShowNotAllConfirmed}
          onPlan={handlePlan}
          onChat={() => navigate('/chat')}
        />
      )}

      {/* ── Step: Preferences ── */}
      {step === 'preferences' && (
        <PreferencesStep
          selectedInterest={selectedInterest}
          setSelectedInterest={setSelectedInterest}
          preferredTime={preferredTime}
          setPreferredTime={setPreferredTime}
          filterPlaces={filterPlaces}
          setFilterPlaces={setFilterPlaces}
          onFindEvents={() => setStep('suggestions')}
        />
      )}

      {/* ── Step: Suggestions / Voting ── */}
      {step === 'suggestions' && (
        <SuggestionsStep
          preferredTime={preferredTime}
          votes={votes}
          onVote={handleVote}
          onSelect={handleSelect}
          groupSize={Object.keys(group.availability).length}
        />
      )}

      {/* ── Step: Plan Booked ── */}
      {step === 'booked' && selectedVenue && (
        <BookedStep
          venue={selectedVenue}
          preferredTime={preferredTime}
          group={group}
          onConfirm={handleConfirm}
          onCancel={() => setStep('suggestions')}
          onVisibility={() => setStep('visibility')}
        />
      )}

      {/* ── Step: Visibility ── */}
      {step === 'visibility' && (
        <VisibilityStep
          visibilityChoice={visibilityChoice}
          setVisibilityChoice={setVisibilityChoice}
          slots={slots}
          setSlots={setSlots}
          safety={safety}
          setSafety={setSafety}
          onConfirm={handleVisibilityConfirm}
        />
      )}

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}

// ─── Step 1: Availability ─────────────────────────────────────────
function AvailabilityStep({ group, dateStr, setDateStr, timeStr, setTimeStr, showNotAllConfirmed, setShowNotAllConfirmed, onPlan, onChat }) {
  return (
    <>
      <div style={{ padding: '20px 20px 8px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '0.3px' }}>
          SELECT AVAILABILITY
        </div>

        {/* Sync Calendar row */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)', flex: 1 }}>Sync Calendar</span>
          <select className="form-input form-select" style={{ flex: 1, padding: '8px 30px 8px 10px', fontSize: 13 }}
            value={dateStr} onChange={e => setDateStr(e.target.value)}>
            <option value="">Date</option>
            <option>Feb 25</option><option>Mar 1</option><option>Mar 5</option><option>Mar 10</option>
          </select>
          <button className="btn btn-secondary btn-sm" style={{ fontSize: 12 }}>Confirm Changes</button>
        </div>

        {/* Time row */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center' }}>
          <select className="form-input form-select" style={{ flex: 1, padding: '8px 30px 8px 10px', fontSize: 13 }}
            value={timeStr} onChange={e => setTimeStr(e.target.value)}>
            <option value="">Time</option>
            <option>5:00 PM</option><option>6:00 PM</option><option>7:00 PM</option><option>8:00 PM</option>
          </select>
        </div>

        {/* Connected members */}
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12 }}>Connected:</div>
        <div className="member-row" style={{ padding: 0, marginBottom: 20 }}>
          {Object.entries(group.availability).map(([name, confirmed], i) => (
            <div key={name} className="member-avatar">
              <div className="avatar-circle" style={{ background: avatarBg(i), fontSize: 20 }}>
                {group.memberEmojis[i] || '👤'}
                {confirmed
                  ? <div className="avatar-check">✓</div>
                  : <div className="avatar-x">✕</div>
                }
              </div>
              <span className="avatar-name">{name}</span>
            </div>
          ))}
        </div>

        {/* Group Chat btn */}
        <button className="btn btn-secondary btn-full" style={{ marginBottom: 12 }} onClick={onChat}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          Group Chat
        </button>
      </div>

      {/* Not all confirmed toast */}
      {showNotAllConfirmed && (
        <div style={{
          margin: '0 20px 16px',
          background: '#FFF9E6',
          border: '1px solid var(--accent)',
          borderRadius: 12,
          padding: '14px 16px',
          position: 'relative',
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
            Not everyone has confirmed their availability!
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {Object.entries(group.availability).filter(([,v]) => !v).map(([k]) => k).join(', ')} hasn't responded yet.
          </div>
          <button
            onClick={() => setShowNotAllConfirmed(false)}
            style={{ position: 'absolute', top: 10, right: 12, background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--text-muted)' }}>
            CLOSE ✕
          </button>
        </div>
      )}

      {/* Bottom: back + plan */}
      <div className="bottom-actions" style={{ position: 'relative', background: 'transparent', border: 'none' }}>
        <button className="btn btn-secondary" onClick={() => {}}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <button className="btn btn-primary btn-full" onClick={onPlan}>
          Plan
        </button>
      </div>
    </>
  )
}

// ─── Step 2: Preferences ──────────────────────────────────────────
const INTERESTS = ['Drinks', 'Food', 'Casual', 'Sports', 'Games', 'Any']

function PreferencesStep({ selectedInterest, setSelectedInterest, preferredTime, setPreferredTime, filterPlaces, setFilterPlaces, onFindEvents }) {
  return (
    <>
      <div style={{ padding: '20px 20px 0' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '0.3px' }}>
          INTERESTS:
        </div>
      </div>

      <div className="interest-grid" style={{ paddingBottom: 20 }}>
        {INTERESTS.map(i => (
          <button key={i} className={`interest-tag ${selectedInterest === i ? 'active' : ''}`}
            onClick={() => setSelectedInterest(prev => prev === i ? null : i)}>
            {i}
          </button>
        ))}
      </div>

      <div style={{ padding: '0 20px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 10, letterSpacing: '0.3px' }}>
          SELECT PREFERRED TIME:
        </div>
        <select className="form-input form-select" style={{ marginBottom: 20 }}
          value={preferredTime} onChange={e => setPreferredTime(e.target.value)}>
          <option>Time</option>
          <option>5 p.m.</option><option>6 p.m.</option><option>7 p.m.</option><option>8 p.m.</option>
        </select>

        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 10, letterSpacing: '0.3px' }}>
          FILTER PLACES:
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {['Favourites', 'New', 'Both'].map(f => (
            <button key={f} className={`btn btn-sm ${filterPlaces === f ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilterPlaces(f)}>{f}</button>
          ))}
        </div>
      </div>

      <div className="bottom-actions" style={{ position: 'relative', background: 'transparent', border: 'none' }}>
        <button className="btn btn-secondary btn-sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <button className="btn btn-primary btn-full" onClick={onFindEvents}>
          Find Events
        </button>
      </div>
    </>
  )
}

// ─── Step 3: Suggestions / Voting ────────────────────────────────
function SuggestionsStep({ preferredTime, votes, onVote, onSelect, groupSize }) {
  const suggestions = VENUES.slice(0, 4)
  const hasVoted = Object.values(votes).some(Boolean)

  return (
    <>
      <div style={{ padding: '20px 20px 8px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.3px' }}>SUGGESTIONS:</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Selected Time: {preferredTime}</div>
      </div>

      {/* 2-column vote grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: '8px 20px', marginBottom: 8 }}>
        {suggestions.map(venue => {
          const voted = votes[venue.id] || false
          const voteCount = voted ? venue.votes + 1 : venue.votes
          return (
            <div key={venue.id} className="vote-card" style={{ border: voted ? '2px solid var(--primary)' : '1.5px solid var(--border)' }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>{venue.emoji}</div>
              <div className="vote-card-name">{venue.name}</div>
              <div className="vote-card-meta">
                <span>⭐ {venue.rating}</span>
                <span>{venue.distance}</span>
                <span>{venue.costTier}</span>
                {venue.costLabel === 'RSVP' && <span>RSVP</span>}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Click for more</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button
                  className={`btn btn-xs ${voted ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => onVote(venue.id)}>
                  {voted ? '✓ Voted' : 'Vote'}
                </button>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                  {voteCount}/{groupSize}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="bottom-actions" style={{ position: 'relative', background: 'transparent', border: 'none' }}>
        <button className="btn btn-secondary btn-sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
        <button className="btn btn-primary btn-full" onClick={onSelect} disabled={!hasVoted}>
          Select Option
        </button>
      </div>
    </>
  )
}

// ─── Step 4: Plan Booked ──────────────────────────────────────────
function BookedStep({ venue, preferredTime, group, onConfirm, onCancel, onVisibility }) {
  return (
    <>
      <div style={{ padding: '20px 20px 8px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.3px' }}>PLAN BOOKED</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>Selected Time: {preferredTime}</div>
      </div>

      {/* Venue detail card */}
      <div style={{ margin: '12px 20px', background: 'var(--card)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', overflow: 'hidden' }}>
        <div style={{
          height: 110, background: `linear-gradient(135deg, var(--primary-light), var(--accent)33)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56,
        }}>{venue.emoji}</div>
        <div style={{ padding: '16px' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
            {venue.name}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 16 }}>
            <span>📅 Upcoming: {venue.date}</span>
            <span>📍 {venue.address}</span>
          </div>
          <button className="btn btn-outline btn-sm">Event Page</button>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ padding: '0 20px', display: 'flex', gap: 10, marginBottom: 16 }}>
        <button className="btn btn-primary btn-full" onClick={onConfirm}>Confirm</button>
        <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
      </div>

      {/* Member avatars */}
      <div className="member-row" style={{ marginBottom: 16 }}>
        {Object.keys(group.availability).map((name, i) => (
          <div key={name} className="member-avatar">
            <div className="avatar-circle" style={{ background: avatarBg(i), fontSize: 20 }}>
              {group.memberEmojis[i] || '👤'}
            </div>
            <span className="avatar-name">{name}</span>
          </div>
        ))}
      </div>

      <div style={{ padding: '0 20px' }}>
        <button className="btn btn-secondary btn-sm" onClick={onVisibility}>Visibility →</button>
      </div>
    </>
  )
}

// ─── Step 5: Visibility ───────────────────────────────────────────
function VisibilityStep({ visibilityChoice, setVisibilityChoice, slots, setSlots, safety, setSafety, onConfirm }) {
  return (
    <>
      <div style={{ padding: '20px 20px 8px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.3px', marginBottom: 16 }}>
          VISIBILITY:
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {['Members only', 'Friends of Friends', 'Anyone'].map(v => (
            <button key={v}
              onClick={() => setVisibilityChoice(v)}
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                border: `1.5px solid ${visibilityChoice === v ? 'var(--primary)' : 'var(--border)'}`,
                background: visibilityChoice === v ? 'var(--primary-light)' : 'var(--card)',
                color: visibilityChoice === v ? 'var(--primary)' : 'var(--text)',
                fontFamily: 'var(--font-body)',
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.18s',
              }}>
              {v}
            </button>
          ))}
        </div>

        <div style={{
          background: 'var(--bg)',
          borderRadius: 12,
          padding: '12px 14px',
          marginBottom: 20,
          fontSize: 12,
          color: 'var(--text-muted)',
          lineHeight: 1.5,
        }}>
          Posting will only show distance radius and location interest. Ex: Drinks
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>Slots available:</div>
          <select className="form-input form-select" style={{ width: 80 }} value={slots} onChange={e => setSlots(e.target.value)}>
            <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option>
          </select>
        </div>

        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8 }}>Safety:</div>
          <button
            onClick={() => setSafety(v => !v)}
            style={{
              padding: '10px 16px',
              borderRadius: 100,
              border: `1.5px solid ${safety ? 'var(--primary)' : 'var(--border)'}`,
              background: safety ? 'var(--primary-light)' : 'var(--card)',
              color: safety ? 'var(--primary)' : 'var(--text-muted)',
              fontFamily: 'var(--font-body)',
              fontSize: 13, fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.18s',
            }}>
            {safety ? '✓ ' : ''}Request to Join
          </button>
        </div>

        <button className="btn btn-primary btn-full" onClick={onConfirm}>Confirm</button>
      </div>
    </>
  )
}

const AVATAR_COLORS = ['#F7C948', '#A8E6CF', '#FFD3B6', '#C9B1FF', '#B8D4FF', '#FFB3BA']
function avatarBg(i) { return AVATAR_COLORS[i % AVATAR_COLORS.length] }
