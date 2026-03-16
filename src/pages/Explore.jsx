import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { VENUES } from '../data/hardcoded'
import { HomeIconBtn } from '../components/BottomNav'
import Toast from '../components/Toast'

const DISTANCE_OPTS = ['Distance', 'Under 1 km', 'Under 2 km', 'Under 5 km']
const INTEREST_OPTS = ['All', 'Drinks', 'Food', 'Music', 'Events', 'Sports', 'Café']
const COST_OPTS = ['All', '$', '$$', '$$$']

export default function Explore() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [distFilter, setDistFilter] = useState('Distance')
  const [intFilter, setIntFilter] = useState('All')
  const [costFilter, setCostFilter] = useState('All')
  const [showFavs, setShowFavs] = useState(false)
  const [visitedOnly, setVisitedOnly] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [selectedVenue, setSelectedVenue] = useState(null)
  const [attending, setAttending] = useState([])
  const [toast, setToast] = useState(null)
  const [showInviteFriends, setShowInviteFriends] = useState(false)

  const filtered = VENUES.filter(v => {
    if (search && !v.name.toLowerCase().includes(search.toLowerCase())) return false
    if (intFilter !== 'All' && v.category !== intFilter) return false
    if (costFilter !== 'All' && v.costTier !== costFilter) return false
    return true
  })

  const handleAttend = (venue) => {
    if (attending.includes(venue.id)) {
      setShowInviteFriends(true)
    } else {
      setAttending(prev => [...prev, venue.id])
      setToast('Attending! ✓')
      setShowInviteFriends(true)
    }
  }

  const handleInvite = () => {
    setShowInviteFriends(false)
    setSelectedVenue(null)
    navigate('/chat')
  }

  return (
    <div className="page">
      <div className="top-bar">
        <HomeIconBtn />
        <span className="top-bar-title">Explore</span>
        <button className="icon-btn" onClick={() => {}}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </button>
      </div>

      {/* Search */}
      <div className="search-bar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Filters row 1 */}
      <div className="chips" style={{ paddingBottom: 8 }}>
        {DISTANCE_OPTS.map(o => (
          <button key={o} className={`chip ${distFilter === o ? 'active' : ''}`} onClick={() => setDistFilter(o)}>
            {o} {distFilter === o && o !== 'Distance' ? '▲' : '▼'}
          </button>
        ))}
        <button className={`chip ${showFavs ? 'active' : ''}`} onClick={() => setShowFavs(v => !v)}>
          Favourites
        </button>
      </div>

      {/* Filters row 2 */}
      <div className="chips" style={{ paddingTop: 0, paddingBottom: 12 }}>
        <button className={`chip ${visitedOnly ? 'active' : ''}`} onClick={() => setVisitedOnly(v => !v)}>
          Visited
        </button>
        <button className={`chip ${showNew ? 'active' : ''}`} onClick={() => setShowNew(v => !v)}>
          New
        </button>
        {COST_OPTS.slice(1).map(c => (
          <button key={c} className={`chip ${costFilter === c ? 'active' : ''}`} onClick={() => setCostFilter(prev => prev === c ? 'All' : c)}>
            {c}
          </button>
        ))}
      </div>

      {/* Today Near You */}
      <div style={{ padding: '0 20px 8px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12, letterSpacing: '0.3px' }}>
          TODAY NEAR YOU
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '0 20px' }}>
        {filtered.map(venue => (
          <div key={venue.id} className="venue-card" onClick={() => setSelectedVenue(venue)}>
            <div className="venue-card-emoji">{venue.emoji}</div>
            <div className="venue-card-info">
              <div className="venue-card-name">
                {venue.name}
                {venue.verified && <span className="venue-verified">✓ Verified</span>}
              </div>
              <div className="venue-card-meta">{venue.expected}</div>
              <div className="venue-card-row">
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>⭐ {venue.rating}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{venue.distance}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{venue.costTier}</span>
                {attending.includes(venue.id) && (
                  <span style={{ fontSize: 11, background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: 100, fontWeight: 600 }}>
                    Going ✓
                  </span>
                )}
              </div>
            </div>
            <button
              className="icon-btn"
              onClick={e => { e.stopPropagation(); /* save to favourites */ }}
              style={{ alignSelf: 'flex-start', marginTop: -2 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Venue detail modal */}
      {selectedVenue && (
        <VenueModal
          venue={selectedVenue}
          attending={attending.includes(selectedVenue.id)}
          onAttend={() => handleAttend(selectedVenue)}
          onClose={() => { setSelectedVenue(null); setShowInviteFriends(false) }}
          showInviteFriends={showInviteFriends}
          onInviteFriends={handleInvite}
          onDismissInvite={() => setShowInviteFriends(false)}
        />
      )}

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  )
}

function VenueModal({ venue, attending, onAttend, onClose, showInviteFriends, onInviteFriends, onDismissInvite }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />

        {/* Hero */}
        <div style={{
          height: 140, background: `linear-gradient(135deg, var(--primary-light), var(--accent)33)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 64, margin: '0 0 16px',
        }}>{venue.emoji}</div>

        <div style={{ padding: '0 24px' }}>
          {/* Name + verified */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700 }}>{venue.name}</h2>
            {venue.verified && <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>✓ Verified</span>}
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{venue.expected}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Cost: {venue.costTier} – {venue.costLabel}</div>
            <div style={{ fontSize: 13, color: 'var(--text)' }}>{venue.description}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <span>📅</span><span>{venue.date}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <span>📍</span><span>{venue.placeName}, {venue.address}</span>
            </div>
          </div>

          {/* Attend button */}
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <button
              className={`btn btn-full ${attending ? 'btn-success' : 'btn-primary'}`}
              onClick={onAttend}>
              {attending ? 'Attending ✓' : 'Attend'} ▼
            </button>

            {/* Invite friends dropdown */}
            {showInviteFriends && (
              <div style={{
                position: 'absolute', bottom: 'calc(100% + 8px)', left: 0, right: 0,
                background: '#FFF9E6', border: '1.5px solid var(--accent)',
                borderRadius: 12, padding: '14px 16px',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 10,
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                  {attending ? 'You\'re attending!' : 'Attending ✓'}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" onClick={onInviteFriends}>
                    Invite Friends
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={onDismissInvite}>
                    Maybe later
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
