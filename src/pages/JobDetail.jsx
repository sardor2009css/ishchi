import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { categoryById, fmtDate, fmtPrice, fmtAgo, phoneHref, tgHref } from '../utils.js'
import { Empty, useToast, Stars, VerifiedBadge } from '../components/ui.jsx'
import MapView from '../components/MapView.jsx'

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { db, workers, currentUser, applyToJob, setJobStatus, setAppStatus, addReview } = useStore()
  const [applyState, setApplyState] = useState('idle') // idle | applied | open-review
  const [rate, setRate] = useState(5)
  const [comment, setComment] = useState('')

  const job = db.jobs.find((j) => j.id === id)
  if (!job) {
    return (
      <>
        <Link className="back-link" to="/jobs">← Orqaga</Link>
        <Empty icon="📋" title="E'lon topilmadi" />
      </>
    )
  }

  const cat = categoryById(job.category_id)
  const apps = db.applications.filter((a) => a.job_id === job.id)
  const myApp = currentUser ? apps.find((a) => a.worker_id === currentUser.id) : null

  const handleApply = () => {
    if (!currentUser) { toast('Avval kirishingiz kerak'); navigate('/login'); return }
    if (currentUser.role !== 'worker') { toast('Ariza faqat ishchi hisobidan yuboriladi'); return }
    if (job.status !== 'open') { toast("E'lon yopilgan"); return }
    applyToJob(job.id, currentUser.id)
    setApplyState('applied')
    toast("Ariza yuborildi! Ish beruvchiga xabar boradi 📩")
  }

  const toggleStatus = () => {
    const next = job.status === 'open' ? 'in_progress' : job.status === 'in_progress' ? 'closed' : 'open'
    setJobStatus(job.id, next)
    toast('Status yangilandi')
  }

  const submitReview = (toId) => {
    addReview({
      from_user_id: currentUser.id,
      from_name: currentUser.full_name,
      from_avatar: currentUser.avatar_url,
      to_user_id: toId,
      job_id: job.id,
      rating: rate,
      comment,
    })
    setApplyState('idle')
    setRate(5)
    setComment('')
    toast("Sharh qoldirdingiz, rahmat! ⭐")
  }

  const showApplicants = currentUser?.role === 'employer' && job.employer_id === currentUser.id

  return (
    <>
      <Link className="back-link" to="/jobs">← Barcha e'lonlar</Link>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
              <span className="tag tag-blue" style={{ fontSize: 13 }}>{cat?.icon} {cat?.name}</span>
              <span className={`status-pill status-${job.status}`}>
                {job.status === 'open' ? 'Ochiq' : job.status === 'in_progress' ? 'Jarayonda' : 'Yopilgan'}
              </span>
            </div>
            <h1 style={{ fontSize: 24, marginBottom: 10 }}>{job.title}</h1>
            <p style={{ color: 'var(--muted)', margin: 0 }}>{job.description}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="big-num" style={{ fontSize: 26 }}>{fmtPrice(job.price)}</div>
            <small style={{ color: 'var(--muted)' }}>1 kishi uchun narx</small>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 18 }}>
          <span className="tag" style={{ fontSize: 13 }}>📍 {job.region}, {job.district}</span>
          <span className="tag" style={{ fontSize: 13 }}>👥 {job.workers_needed} kishi kerak</span>
          <span className="tag" style={{ fontSize: 13 }}>📅 {fmtDate(job.work_date)}</span>
          <span className="tag" style={{ fontSize: 13 }}>⏱ {fmtAgo(job.created_at)}</span>
        </div>

        {myApp && (
          <div className="alert alert-info" style={{ marginTop: 14 }}>
            Ariza holatingiz: <b>{myApp.status === 'pending' ? 'Kutilmoqda' : myApp.status === 'accepted' ? 'Qabul qilindi ✓' : myApp.status === 'completed' ? 'Bajarildi' : 'Rad etildi'}</b>
          </div>
        )}

        {!showApplicants && job.status === 'open' && (
          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={handleApply} disabled={applyState === 'applied' || !!myApp}>
              {applyState === 'applied' || myApp ? '✓ Ariza yuborilgan' : "Ariza yuborish"}
            </button>
            <a className="btn btn-outline btn-lg" href={phoneHref(job.employer_phone)}>📞 Qo'ng'iroq</a>
            <button
              className="btn btn-ghost btn-lg"
              onClick={() => {
                if (!currentUser) { toast('Avval kiring'); navigate('/login'); return }
                navigate('/chat?to=' + job.employer_id)
              }}
            >
              💬 Xabar
            </button>
          </div>
        )}

        {currentUser?.role === 'worker' && applyState === 'applied' && (
          <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
            <button className="btn btn-accent" onClick={() => setApplyState('open-review')}>Ish tugadi — baho berish</button>
          </div>
        )}

        {applyState === 'open-review' && (
          <div className="card" style={{ marginTop: 16, border: '2px solid var(--accent)' }}>
            <h3 style={{ marginBottom: 10 }}>Ish beruvchiga baho bering</h3>
            <div style={{ display: 'flex', gap: 4, fontSize: 30, marginBottom: 12 }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} style={{ fontSize: 30, color: s <= rate ? 'var(--accent)' : 'var(--border)' }} onClick={() => setRate(s)}>★</button>
              ))}
            </div>
            <textarea
              className="field"
              placeholder="Sharhingizni yozing..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={{ minHeight: 70, border: '1.5px solid var(--border)', borderRadius: 12, padding: 12, marginBottom: 12, width: '100%' }}
            />
            <button className="btn btn-primary" onClick={() => submitReview(job.employer_id)}>
              Yuborish
            </button>
          </div>
        )}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 17, marginBottom: 14 }}>Ish beruvchi</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={job.employer_avatar} alt={job.employer_name} className="avatar-lg" style={{ width: 60, height: 60, borderRadius: 16 }} />
          <div style={{ flex: 1 }}>
            <b style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {job.employer_name} <VerifiedBadge verified={job.employer_verified} />
            </b>
            <small style={{ color: 'var(--muted)' }}>📍 {job.region}</small>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <a className="btn btn-primary btn-sm" href={phoneHref(job.employer_phone)}>📞</a>
            <a className="btn btn-accent btn-sm" href={tgHref('mardikorbozor')}>✈️</a>
          </div>
        </div>
      </div>

      {showApplicants && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 17, marginBottom: 14 }}>Arizalar ({apps.length})</h2>
          {apps.length === 0 && <p style={{ color: 'var(--muted)' }}>Hali ariza yo'q</p>}
          {apps.map((a) => {
            const w = workers.find((x) => x.id === a.worker_id)
            if (!w) return null
            return (
              <div key={a.id} className="admin-row">
                <Link to={`/workers/${w.id}`} style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                  <img src={w.avatar_url} alt={w.full_name} />
                  <div style={{ minWidth: 0 }}>
                    <b style={{ fontSize: 14 }}>{w.full_name}</b>
                    <small style={{ color: 'var(--muted)', display: 'block' }}>
                      {w.category_ids.length} ta kasb • {fmtPrice(w.daily_rate)}
                    </small>
                    <Stars value={w.rating} size={12} />
                  </div>
                </Link>
                {a.status === 'pending' && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-green btn-sm" onClick={() => { setAppStatus(a.id, 'accepted'); toast('Qabul qilindi') }}>✓</button>
                    <button className="btn btn-danger btn-sm" onClick={() => { setAppStatus(a.id, 'rejected'); toast('Rad etildi') }}>✕</button>
                  </div>
                )}
                {a.status === 'accepted' && (
                  <button className="btn btn-accent btn-sm" onClick={() => { setAppStatus(a.id, 'completed'); toast('Ish bajarildi deb belgilandi') }}>
                    Ish tugadi
                  </button>
                )}
                {a.status !== 'pending' && a.status !== 'accepted' && (
                  <span className="status-pill status-closed">{a.status === 'completed' ? 'Bajarildi' : 'Rad etildi'}</span>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 17, marginBottom: 14 }}>Xaritada manzil</h2>
        <MapView
          points={[{ lat: job.lat, lng: job.lng, title: job.title, subtitle: job.region, icon: cat?.icon, kind: 'job' }]}
          center={{ lat: job.lat, lng: job.lng }}
          zoom={12}
        />
      </div>

      {showApplicants && (
        <button className="btn btn-ghost btn-block" onClick={toggleStatus}>
          {job.status === 'open' ? 'E\'lonni yopish' : job.status === 'in_progress' ? 'Tugatilgan deb belgilash' : 'Qayta ochish'}
        </button>
      )}
    </>
  )
}
