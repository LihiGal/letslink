import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import BottomNav from './components/BottomNav'
import Login from './pages/Login'
import ModeSelect from './pages/ModeSelect'
import Home from './pages/Home'
import Groups from './pages/Groups'
import CreateGroup from './pages/CreateGroup'
import JoinGroup from './pages/JoinGroup'
import GroupDetail from './pages/GroupDetail'
import Explore from './pages/Explore'
import Chat from './pages/Chat'
import Rewards from './pages/Rewards'
import { GROUPS } from './data/hardcoded'

export default function App() {
  const [user, setUser]     = useState(null)   // null = not logged in
  const [mode, setMode]     = useState(null)   // null = not chosen yet, 'solo' | 'group'
  const [groups, setGroups] = useState(GROUPS)

  // ── Not logged in → show Login ──────────────────────
  if (!user) {
    return (
      <div className="app-shell">
        <Login onLogin={(name) => setUser(name)} />
      </div>
    )
  }

  // ── Logged in but no mode chosen → show ModeSelect ──
  if (!mode) {
    return (
      <div className="app-shell">
        <ModeSelect userName={user} onSelect={(m) => setMode(m)} />
      </div>
    )
  }

  // ── Full app ─────────────────────────────────────────
  const handleCreateGroup = (g)    => setGroups(prev => [...prev, g])
  const handleJoinGroup   = (g)    => setGroups(prev => prev.find(x => x.id === g.id) ? prev : [...prev, g])
  const handleUpdateGroup = (id,u) => setGroups(prev => prev.map(g => g.id === id ? { ...g, ...u } : g))

  return (
    <div className="app-shell">
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Routes>
          <Route path="/" element={
            <Home
              groups={groups}
              userName={user}
              mode={mode}
              onSwitchMode={setMode}
              onLogout={() => { setUser(null); setMode(null) }}
            />
          }/>
          <Route path="/groups"       element={<Groups groups={groups} />} />
          <Route path="/create-group" element={<CreateGroup onCreateGroup={handleCreateGroup} />} />
          <Route path="/join-group"   element={<JoinGroup  onJoinGroup={handleJoinGroup} />} />
          <Route path="/group/:id"    element={<GroupDetail groups={groups} onUpdateGroup={handleUpdateGroup} />} />
          <Route path="/explore"      element={<Explore />} />
          <Route path="/chat"         element={<Chat />} />
          <Route path="/rewards"      element={<Rewards />} />
        </Routes>
      </div>
      <BottomNav mode={mode} />
    </div>
  )
}
