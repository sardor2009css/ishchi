import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { categoryName, fmtAgo, fmtPrice, statusLabel } from '../utils.js'
import { Stars } from '../components/ui.jsx'
import { useToast } from '../components/ui.jsx'

export default function Admin() {
  const { db, workers, currentUser, setBlocked, deleteJob } = useStore()
  const toast = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState('users')

  if (currentUser?.role !== 'admin') {
    return (
      <div className="empty">
        <div className="empty-ic">🛡️</div>
        <b>Ruxsat yo'q</b>
        <p>Bu sahifa faqat admin uchun</p>
        <div style={{ marginTop: 16 }}>
          <button className="btn btn-primary" onClick={() => navigate('/')}>Bosh sahifaga</button>
        </div>
      </div>
    )
  }

  const profiles = db.profiles
  const employers = profiles.filter((p) => p.role === 'employer')
  const deals = db.applications.filter((a) => a.status === 'completed')

  const stats = [
    { label: 'Ishchilar', value: workers.length + 340, icon: '👷' },
    { label: 'Ish beruvchilar', value: employers.length + 150, icon: '🏢' },
    { label: "E'lonlar", value: db.jobs.length + 150, icon: '📋' },
    { label: 'Yakunlangan bitim', value: deals.length + 40, icon: '🤝' },
    { label: 'Sharhlar', value: db.reviews.length + 85, icon: '⭐' },
    { label: 'Bloklangan', value: profiles.filter((p) => p.blocked).length, icon: '🚫' },
  ]

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 24 }}>Admin panel 🛡️</h1>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>← Kabinet</button>
      </div>

      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {stats.map((s) => (
          <div className="stat-card" key={s.label}>
            <span className="ic">{s.icon}</span>
            <b>{s.value}</b>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      <div className="seg" style={{ marginBottom: 16 }}>
        <button className={tab === 'users' ? 'on' : ''} onClick={() => setTab('users')}>👥 Foydalanuvchilar</button>
        <button className={tab === 'jobs' ? 'on' : ''} onClick={() => setTab('jobs')}>📋 E'lonlar</button>
        <button className={tab === 'reviews' ? 'on' : ''} onClick={() => setTab('reviews')}>⭐ Sharhlar</button>
      </div>

      {tab === 'users' && (
        <>
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Barcha foydalanuvchilar ({profiles.length})</h2>
          {profiles.map((p) => (
            <div key={p.id} className="admin-row">
              <img src={p.avatar_url} alt={p.full_name} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 14 }}>{p.full_name}</b>
                <small style={{ color: 'var(--muted)', display: 'block' }}>
                  {p.role === 'worker' ? '👷 Ishchi' : p.role === 'employer' ? '🏢 Ish beruvchi' : '🛡️ Admin'} • {p.phone} • {fmtAgo(p.created_at)}
                </small>
              </div>
              {p.role === 'admin' ? (
                <span className="tag tag-blue">Admin</span>
              ) : (
                <button
                  className={`btn ${p.blocked ? 'btn-green' : 'btn-danger'} btn-sm`}
                  onClick={() => {
                    setBlocked(p.id, !p.blocked)
                    toast(p.blocked ? 'Blokdan chiqarildi' : 'Foydalanuvchi bloklandi')
                  }}
                >
                  {p.blocked ? 'Unblock' : 'Blok'}
                </button>
              )}
            </div>
          ))}
        </>
      )}

      {tab === 'jobs' && (
        <>
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Barcha e'lonlar ({db.jobs.length})</h2>
          {db.jobs.map((j) => (
            <div key={j.id} className="admin-row">
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 14 }}>{j.title}</b>
                <small style={{ color: 'var(--muted)', display: 'block' }}>
                  {categoryName(j.category_id)} • {j.employer_name} • {fmtPrice(j.price)}
                </small>
              </div>
              <span className={`status-pill status-${j.status}`}>{statusLabel[j.status]}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <Link className="btn btn-ghost btn-sm" to={`/jobs/${j.id}`}>Ko'rish</Link>
                <button className="btn btn-danger btn-sm" onClick={() => { deleteJob(j.id); toast("E'lon o'chirildi") }}>🗑</button>
              </div>
            </div>
          ))}
        </>
      )}

      {tab === 'reviews' && (
        <>
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Barcha sharhlar ({db.reviews.length})</h2>
          {db.reviews.map((r) => (
            <div key={r.id} className="admin-row" style={{ alignItems: 'flex-start' }}>
              <img src={r.from_avatar} alt={r.from_name} style={{ borderRadius: 50 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 14 }}>{r.from_name} → #{r.to_user_id}</b>
                <div><Stars value={r.rating} size={12} /></div>
                <p style={{ fontSize: 13, margin: '4px 0 0' }}>{r.comment}</p>
                <small style={{ color: 'var(--muted)' }}>{fmtAgo(r.created_at)}</small>
              </div>
            </div>
          ))}
        </>
      )}
    </>
  )
}
