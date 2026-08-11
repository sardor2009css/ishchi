import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { categoryById, fmtDate, fmtPrice, fmtAgo, phoneHref, tgHref, categoryName } from '../utils.js'
import { Stars, VerifiedBadge, Empty, useToast } from '../components/ui.jsx'
import MapView from '../components/MapView.jsx'

export default function WorkerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { workers, db, currentUser, applyToJob } = useStore()
  const [sent, setSent] = useState(false)

  const worker = workers.find((w) => w.id === id)

  if (!worker) {
    return (
      <>
        <Link className="back-link" to="/workers">← Orqaga</Link>
        <Empty icon="👷" title="Ishchi topilmadi" />
      </>
    )
  }

  const reviews = db.reviews.filter((r) => r.to_user_id === worker.id)
  const relevantJobs = db.jobs.filter(
    (j) => j.status === 'open' && worker.category_ids.includes(j.category_id)
  )

  const sendRequest = (jobId) => {
    if (!currentUser) {
      toast('Avval kirishingiz kerak')
      navigate('/login')
      return
    }
    if (currentUser.role !== 'worker') {
      toast('Bu amal faqat ishchi uchun')
      return
    }
    applyToJob(jobId, currentUser.id)
    setSent(true)
    toast("So'rov yuborildi! Ish beruvchiga xabar bordi 📩")
  }

  return (
    <>
      <Link className="back-link" to="/workers">← Barcha ishchilar</Link>

      <div className="card profile-hero anim-pop" style={{ marginBottom: 16 }}>
        <img className="anim-float" style={{ borderRadius: 24 }} src={worker.avatar_url} alt={worker.full_name} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {worker.full_name} <VerifiedBadge verified={worker.verified} />
          </h1>
          <div className="wc-cat" style={{ fontSize: 14 }}>{worker.category_ids.map(categoryName).join(', ')}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <Stars value={worker.rating} size={16} />
            <b>{worker.rating}</b>
            <span style={{ color: 'var(--muted)', fontSize: 13 }}>({worker.reviews_count} sharh)</span>
          </div>
          <div style={{ marginTop: 8 }}>
            <span className={`status-pill ${worker.is_available ? 'status-free' : 'status-busy'}`}>
              {worker.is_available ? '● Bugun bo\'sh, ishga tayyor' : '● Hozir band'}
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div className="big-num">{fmtPrice(worker.daily_rate)}</div>
          <small style={{ color: 'var(--muted)' }}>kunlik narx</small>
        </div>
      </div>

      <div className="list-grid">
        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 14 }}>Ma'lumotlar</h2>
          <div className="info-list">
            <div className="info-item">
              <div className="ic">🔨</div>
              <div><b>Kasbi</b><span>{worker.category_ids.map(categoryName).join(', ')}</span></div>
            </div>
            <div className="info-item">
              <div className="ic">🎓</div>
              <div><b>Tajriba</b><span>{worker.experience_years} yil</span></div>
            </div>
            <div className="info-item">
              <div className="ic">📍</div>
              <div><b>Manzil</b><span>{worker.region}, {worker.district}</span></div>
            </div>
            <div className="info-item">
              <div className="ic">💰</div>
              <div><b>Kunlik narx</b><span>{fmtPrice(worker.daily_rate)}</span></div>
            </div>
            <div className="info-item">
              <div className="ic">📅</div>
              <div><b>Qo'shilgan</b><span>{fmtAgo(worker.created_at)}</span></div>
            </div>
            {worker.about && (
              <div className="info-item">
                <div className="ic">💬</div>
                <div><b>O'zi haqida</b><span>{worker.about}</span></div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 14 }}>Tavsiya etilgan e'lonlar</h2>
          {relevantJobs.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>Hozircha mos e'lon yo'q</p>}
          {relevantJobs.map((j) => (
            <div key={j.id} className="list-item" style={{ cursor: 'default', flexDirection: 'column', alignItems: 'stretch' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <b style={{ fontSize: 14 }}>{j.title}</b>
                <span className="wc-price">{fmtPrice(j.price)}</span>
              </div>
              <div className="job-tags" style={{ marginTop: 4 }}>
                <span className="tag">📍 {j.region}</span>
                <span className="tag">📅 {fmtDate(j.work_date)}</span>
              </div>
              {sent ? (
                <span className="status-pill status-free" style={{ alignSelf: 'flex-start' }}>✓ So'rov yuborildi</span>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={() => sendRequest(j.id)}>
                  So'rov yuborish
                </button>
              )}
            </div>
          ))}
          <Link to={`/jobs?cat=${worker.category_ids[0]}`} className="link-more">Barcha e'lonlar →</Link>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 17, marginBottom: 14 }}>Xaritada joylashuvi</h2>
        <MapView
          points={[{ lat: worker.lat, lng: worker.lng, title: worker.full_name, subtitle: worker.district, icon: categoryById(worker.category_ids[0])?.icon, kind: 'worker' }]}
          center={{ lat: worker.lat, lng: worker.lng }}
          zoom={12}
        />
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h2 style={{ fontSize: 17, marginBottom: 14 }}>Sharhlar ({reviews.length})</h2>
        {reviews.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>Hali sharhlar yo'q</p>}
        {reviews.map((r) => (
          <div key={r.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <b style={{ fontSize: 14 }}>{r.from_name}</b>
              <Stars value={r.rating} />
            </div>
            <p style={{ fontSize: 13.5, margin: 0 }}>{r.comment}</p>
            <small style={{ color: 'var(--muted)' }}>{fmtAgo(r.created_at)}</small>
          </div>
        ))}
      </div>

      <div className="contact-bar">
        <a className="btn btn-primary" href={phoneHref(worker.phone)}>📞 Qo'ng'iroq</a>
        <a className="btn btn-accent" href={tgHref(worker.telegram_username)}>✈️ Telegram</a>
        <button
          className="btn btn-outline"
          onClick={() => {
            if (!currentUser) { toast('Avval kiring'); navigate('/login'); return }
            navigate('/chat?to=' + worker.id)
          }}
        >
          💬 Xabar
        </button>
      </div>
    </>
  )
}
