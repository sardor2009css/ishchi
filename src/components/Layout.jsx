import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '../store.jsx'

function BottomNav() {
  const { currentUser, isWorker, db } = useStore()
  const navigate = useNavigate()

  const items = [
    { to: '/', icon: '🏠', label: 'Bosh' },
    isWorker
      ? { to: '/workers', icon: '👷', label: 'Ishchilar' }
      : { to: '/jobs', icon: '📋', label: "E'lonlar" },
  ]

  if (currentUser) {
    items.push({ to: '/dashboard', icon: '👤', label: 'Kabinet' })
  }

  const unread = db.messages.filter((m) => m.to_id === currentUser?.id).length

  return (
    <nav className="bottom-nav">
      {items.map((it) => (
        <NavLink key={it.to} to={it.to} end={it.to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>
          <span className="bn-item">
            <span className="bn-ic">{it.icon}</span>
          </span>
          <span>{it.label}</span>
        </NavLink>
      ))}
      <Link to="/chat" className="bn-item">
        <span className="bn-ic" style={{ fontSize: 21, display: 'inline-block', marginTop: 4 }}>
          💬
        </span>
        {unread > 0 && <span className="bn-badge">{unread}</span>}
      </Link>
      {isWorker || !currentUser ? (
        <button className="bn-item cta-nav" onClick={() => navigate(currentUser ? '/jobs/new' : '/login')}>
          <span className="bn-ic">➕</span>
          <span>{currentUser ? 'Ish qo\'shish' : 'Kirish'}</span>
        </button>
      ) : (
        <button className="bn-item cta-nav" onClick={() => navigate('/jobs/new')}>
          <span className="bn-ic">➕</span>
          <span>E'lon</span>
        </button>
      )}
    </nav>
  )
}

export default function Layout({ children }) {
  const { currentUser, db, isAdmin } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const unread = db.messages.filter((m) => m.to_id === currentUser?.id).length

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="logo">
            <span className="logo-badge">MB</span>
            Mardikor Bozor
          </Link>
          <div className="top-actions">
            {currentUser ? (
              <>
                <Link to="/chat" className="icon-btn" aria-label="Chatlar">
                  💬
                  {unread > 0 && <span className="badge-dot">{unread}</span>}
                </Link>
                {isAdmin ? (
                  <Link to="/admin" className="icon-btn" aria-label="Admin">🛡️</Link>
                ) : (
                  <button className="avatar-btn" onClick={() => navigate('/dashboard')} aria-label="Kabinet">
                    <img src={currentUser.avatar_url} alt={currentUser.full_name} />
                  </button>
                )}
              </>
            ) : (
              <Link to="/login" className="auth-btn">Kirish</Link>
            )}
          </div>
        </div>
      </header>

      <main className="main">
        <div key={location.pathname} className="page-enter">{children}</div>
      </main>

      <footer className="footer">
        <div className="footer-cols">
          <div>
            <div className="logo">
              <span className="logo-badge">MB</span>
              Mardikor Bozor
            </div>
            <p>
              Ishchi va ish beruvchini bir joyda birlashtiruvchi zamonaviy platforma.
              O'zbekiston bo'ylab kunlik va vaqtinchalik ish toping.
            </p>
          </div>
          <div>
            <h4>Bo'limlar</h4>
            <Link to="/workers">Ishchilar</Link>
            <Link to="/jobs">Ish e'lonlari</Link>
            <Link to="/jobs/new">E'lon joylash</Link>
            <Link to="/dashboard">Shaxsiy kabinet</Link>
          </div>
          <div>
            <h4>Bog'lanish</h4>
            <a href="tel:+998901234567">+998 90 123 45 67</a>
            <a href="https://t.me/mardikorbozor">Telegram bot</a>
            <a href="https://t.me/mardikorbozor">Telegram kanal</a>
          </div>
        </div>
      </footer>

      <BottomNav />
    </div>
  )
}
