import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { fmtPrice, fmtDate, fmtShortPrice, categoryName, statusLabel } from '../utils.js'
import { Stars, VerifiedBadge } from '../components/ui.jsx'

export default function Dashboard() {
  const { currentUser, isWorker, isEmployer, isAdmin, logout, workers, db, toggleAvailability } = useStore()
  const navigate = useNavigate()

  if (!currentUser) {
    return (
      <div className="empty">
        <div className="empty-ic">🔐</div>
        <b>Kirish talab qilinadi</b>
        <p>Shaxsiy kabinetni ko'rish uchun tizimga kiring</p>
        <div style={{ marginTop: 16 }}>
          <button className="btn btn-primary" onClick={() => navigate('/login')}>Kirish</button>
        </div>
      </div>
    )
  }

  if (isAdmin) {
    return (
      <>
        <h1 style={{ fontSize: 24, marginBottom: 4 }}>Admin panel 🛡️</h1>
        <p className="dash-hello" style={{ marginBottom: 20 }}>Tizimni boshqarish</p>
        <div className="list-grid">
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>Statistika</h3>
            <div className="stat-grid">
              <div className="stat-card"><b>{workers.length + 340}</b><span>👷 Ishchilar</span></div>
              <div className="stat-card"><b>{db.profiles.filter((p) => p.role === 'employer').length + 150}</b><span>🏢 Ish beruvchilar</span></div>
              <div className="stat-card"><b>{db.jobs.length + 150}</b><span>📋 E'lonlar</span></div>
              <div className="stat-card"><b>{db.applications.length + 60}</b><span>🤝 Bitimlar</span></div>
              <div className="stat-card"><b>{db.reviews.length + 85}</b><span>⭐ Sharhlar</span></div>
            </div>
            <div style={{ marginTop: 14 }}>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin')}>To'liq boshqaruv →</button>
            </div>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>Tezkor amallar</h3>
            <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>
              Foydalanuvchilarni bloklash, e'lonlarni moderatsiya qilish va tizim statistikasi uchun
              to'liq admin panelga o'ting.
            </p>
          </div>
        </div>
      </>
    )
  }

  const myApps = db.applications.filter((a) => a.worker_id === currentUser.id)
  const myJobs = db.jobs.filter((j) => j.employer_id === currentUser.id)
  const myReviews = db.reviews.filter((r) => r.to_user_id === currentUser.id)
  const incomingApps = myJobs.length
    ? db.applications.filter((a) => myJobs.some((j) => j.id === a.job_id))
    : []
  const pendingIncoming = incomingApps.filter((a) => a.status === 'pending')

  const totalEarned = incomingApps.filter((a) => a.status === 'completed')
    .reduce((sum, a) => {
      const job = db.jobs.find((j) => j.id === a.job_id)
      return sum + (job?.price || 0)
    }, 0)

  const catName = isWorker ? currentUser.category_ids.map(categoryName).join(', ') : 'Ish beruvchi'

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ fontSize: 24 }}>Shaxsiy kabinet</h1>
        <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/') }}>Chiqish</button>
      </div>

      <div className="card profile-hero" style={{ marginBottom: 16 }}>
        <img src={currentUser.avatar_url} alt={currentUser.full_name} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 20, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {currentUser.full_name} <VerifiedBadge verified={currentUser.verified} />
          </h1>
          <div className="wc-cat">{catName}</div>
          <div className="wc-meta" style={{ marginTop: 4 }}>
            <span>📞 {currentUser.phone}</span>
            {currentUser.telegram_username && <span>✈️ @{currentUser.telegram_username}</span>}
          </div>
        </div>
        <Link to="/dashboard/profile" className="btn btn-outline btn-sm">✏️ Tahrirlash</Link>
      </div>

      {isWorker && (
        <div className="card" style={{ marginBottom: 16, border: '2px solid var(--accent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 30 }}>🔔</span>
            <div style={{ flex: 1, minWidth: 200 }}>
              <b>Kunlik eslatma</b>
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>
                {currentUser.is_available
                  ? 'Siz "Bo\'sh" — ish beruvchilar sizni topa oladi'
                  : 'Siz "Band" — bugun ishga chiqishga tayyor emassiz'}
              </p>
            </div>
            <div
              className={`toggle ${currentUser.is_available ? 'on' : ''}`}
              onClick={() => toggleAvailability(currentUser.id)}
              style={{ cursor: 'pointer' }}
            />
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '10px 0 0' }}>
            🤖 Bu xuddi Telegram botdagi "Bugun ishga tayyormisiz?" tugmasi kabi ishlaydi
          </p>
        </div>
      )}

      {isWorker && (
        <div className="list-grid" style={{ marginBottom: 16 }}>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>Mening arizalarim ({myApps.length})</h3>
            {myApps.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>Hali ariza yubormagansiz. <Link to="/jobs">E'lonlarni ko'ring</Link></p>}
            {myApps.map((a) => {
              const job = db.jobs.find((j) => j.id === a.job_id)
              if (!job) return null
              return (
                <Link to={`/jobs/${job.id}`} className="list-item" key={a.id}>
                  <div style={{ flex: 1 }}>
                    <b>{job.title}</b>
                    <small>{job.region} • {fmtDate(job.work_date)} • {fmtPrice(job.price)}</small>
                  </div>
                  <span className={`status-pill status-${a.status === 'pending' ? 'progress' : a.status === 'accepted' ? 'free' : a.status === 'completed' ? 'open' : 'closed'}`}>
                    {statusLabel[a.status]}
                  </span>
                </Link>
              )
            })}
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 10 }}>Reyting va sharhlar</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <span className="big-num">{currentUser.rating || '—'}</span>
              <Stars value={currentUser.rating} size={18} />
              <small style={{ color: 'var(--muted)' }}>({currentUser.reviews_count} sharh)</small>
            </div>
            {myReviews.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>Hali sharhlar yo'q</p>}
            {myReviews.map((r) => (
              <div key={r.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <b style={{ fontSize: 13 }}>{r.from_name}</b>
                  <Stars value={r.rating} size={11} />
                </div>
                <p style={{ fontSize: 12.5, margin: '2px 0 0', color: 'var(--muted)' }}>{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {isEmployer && (
        <>
          <div className="stat-grid" style={{ marginBottom: 16 }}>
            <div className="stat-card"><b>{myJobs.length}</b><span>📋 Mening e'lonlarim</span></div>
            <div className="stat-card"><b>{incomingApps.length}</b><span>🤝 Kelgan arizalar</span></div>
            <div className="stat-card"><b>{pendingIncoming.length}</b><span>⏳ Kutilayotgan</span></div>
            <div className="stat-card"><b>{fmtShortPrice(totalEarned)}</b><span>💰 Sarflangan</span></div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <button className="btn btn-accent btn-lg btn-block" onClick={() => navigate('/jobs/new')}>
              + Yangi e'lon joylash
            </button>
          </div>
        </>
      )}

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>
          {isWorker ? 'E\'lonlar (mos bo\'lishi mumkin)' : 'Mening e\'lonlarim'}
        </h3>
        {(isWorker ? db.jobs.filter((j) => j.status === 'open' && j.category_id) : myJobs).length === 0 && (
          <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>Ma'lumot yo'q</p>
        )}
        {(isWorker ? db.jobs.filter((j) => j.status === 'open').slice(0, 5) : myJobs).map((j) => {
          const appsCount = db.applications.filter((a) => a.job_id === j.id).length
          return (
            <Link to={`/jobs/${j.id}`} className="list-item" key={j.id}>
              <div style={{ flex: 1 }}>
                <b>{j.title}</b>
                <small>{categoryName(j.category_id)} • {fmtDate(j.work_date)} • {fmtPrice(j.price)}</small>
              </div>
              <span className="tag tag-blue">{appsCount} ariza</span>
              {isEmployer && (
                <span className={`status-pill status-${j.status}`}>{statusLabel[j.status]}</span>
              )}
            </Link>
          )
        })}
      </div>

      <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {isWorker && (
          <button className="btn btn-primary" onClick={() => navigate('/jobs/new')}>+ Ishga ariza yuborish mumkin bo'lgan e'lon topish</button>
        )}
        <Link to="/dashboard/applications" className="btn btn-outline">So'rovlar va arizalar</Link>
        <Link to="/dashboard/profile" className="btn btn-ghost">Profil sozlamalari</Link>
      </div>
    </>
  )
}
