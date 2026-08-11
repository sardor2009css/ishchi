import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { fmtPrice, fmtDate, fmtAgo, categoryName, statusLabel } from '../utils.js'
import { Empty, Stars } from '../components/ui.jsx'

export default function Applications() {
  const { currentUser, isWorker, isEmployer, db, workers, setAppStatus, addReview } = useStore()
  const navigate = useNavigate()

  if (!currentUser) {
    return (
      <div className="empty">
        <div className="empty-ic">🔐</div>
        <b>Kirish talab qilinadi</b>
        <div style={{ marginTop: 16 }}><button className="btn btn-primary" onClick={() => navigate('/login')}>Kirish</button></div>
      </div>
    )
  }

  const myJobs = isEmployer ? db.jobs.filter((j) => j.employer_id === currentUser.id) : []
  const myJobIds = myJobs.map((j) => j.id)

  const workerApps = isWorker
    ? db.applications.filter((a) => a.worker_id === currentUser.id)
    : []
  const employerApps = isEmployer
    ? db.applications.filter((a) => myJobIds.includes(a.job_id))
    : []

  const completeReview = (toId, toName, toAvatar, jobId, appId) => {
    addReview({
      from_user_id: currentUser.id,
      from_name: currentUser.full_name,
      from_avatar: currentUser.avatar_url,
      to_user_id: toId,
      job_id: jobId,
      rating: 5,
      comment: 'Ish bajarildi, hamkorlikdan mamnunman.',
    })
    setAppStatus(appId, 'completed')
  }

  const renderApp = (a) => {
    const job = db.jobs.find((j) => j.id === a.job_id)
    if (!job) return null
    const worker = workers.find((w) => w.id === a.worker_id)
    return (
      <div className="card" key={a.id} style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <Link to={`/jobs/${job.id}`}><b style={{ fontSize: 15 }}>{job.title}</b></Link>
            <div className="job-tags" style={{ marginTop: 6 }}>
              <span className="tag">{categoryName(job.category_id)}</span>
              <span className="tag">📍 {job.region}</span>
              <span className="tag">📅 {fmtDate(job.work_date)}</span>
              <span className="tag">💰 {fmtPrice(job.price)}</span>
            </div>
            <small style={{ color: 'var(--muted)', display: 'block', marginTop: 6 }}>{fmtAgo(a.created_at)}</small>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {worker && (
              <Link to={`/workers/${worker.id}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <img src={worker.avatar_url} alt={worker.full_name} style={{ width: 40, height: 40, borderRadius: 12, objectFit: 'cover' }} />
                <div>
                  <b style={{ fontSize: 13 }}>{worker.full_name}</b>
                  <Stars value={worker.rating} size={11} />
                </div>
              </Link>
            )}
            <span className={`status-pill status-${a.status === 'pending' ? 'progress' : a.status === 'accepted' ? 'free' : a.status === 'completed' ? 'open' : 'closed'}`}>
              {statusLabel[a.status]}
            </span>
          </div>
        </div>

        {isEmployer && a.status === 'pending' && (
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn btn-green btn-sm" onClick={() => { setAppStatus(a.id, 'accepted'); }}>
              ✓ Qabul qilish
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => { setAppStatus(a.id, 'rejected'); }}>
              ✕ Rad etish
            </button>
          </div>
        )}
        {isEmployer && a.status === 'accepted' && (
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-accent btn-sm" onClick={() => {
              completeReview(a.worker_id, worker?.full_name, worker?.avatar_url, job.id, a.id)
            }}>
              🏁 Ish tugadi — baholash
            </button>
          </div>
        )}
        {isWorker && a.status === 'accepted' && (
          <div style={{ marginTop: 12 }}>
            <a className="btn btn-primary btn-sm" href={'tel:' + job.employer_phone.replace(/[^+\d]/g, '')}>
              📞 Ish beruvchi bilan bog'lanish
            </a>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      <Link className="back-link" to="/dashboard">← Kabinet</Link>
      <h1 style={{ fontSize: 24, marginBottom: 18 }}>So'rovlar va arizalar</h1>

      {isWorker && (
        <>
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Yuborgan arizalarim ({workerApps.length})</h2>
          {workerApps.length === 0 && <Empty icon="📨" title="Arizalar yo'q" text={<Link to="/jobs">Ish e'lonlarini ko'rish</Link>} />}
          {workerApps.map(renderApp)}
        </>
      )}

      {isEmployer && (
        <>
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Kelgan arizalar ({employerApps.length})</h2>
          {employerApps.length === 0 && <Empty icon="📨" title="Arizalar yo'q" text={<Link to="/jobs/new">Yangi e'lon joylash</Link>} />}
          {employerApps.map(renderApp)}
        </>
      )}
    </>
  )
}
