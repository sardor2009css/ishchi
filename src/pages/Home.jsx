import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { CATEGORIES, HERO_IMG, CTA_IMG } from '../data/constants.js'
import { fmtShortPrice, fmtAgo, categoryName, statusLabel } from '../utils.js'
import { Stars, VerifiedBadge, Reveal, Counter } from '../components/ui.jsx'

export default function Home() {
  const { workers, db } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  const recentWorkers = [...workers].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 4)
  const recentJobs = [...db.jobs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 4)

  const search = (e) => {
    e.preventDefault()
    navigate(`/workers?q=${encodeURIComponent(q)}`)
  }

  const goJobs = (catId) => navigate(`/jobs?cat=${catId}`)
  const goWorkers = (catId) => navigate(`/workers?cat=${catId}`)

  return (
    <>
      <section className="hero">
        <img className="hero-bg" src={HERO_IMG} alt="Qurilish ishchilari" />
        <div className="hero-content anim-hero-content">
          <h1>Kerakli ishchini yoki ishni tez toping</h1>
          <p>
            Mardikor Bozor — quruvchidan oshpazgacha, kunlik ishchilardan usta
            hamkorlargacha. Ishonchli, tez va bepul.
          </p>
          <div className="hero-stats">
            <div><b><Counter to={workers.length + 340} />+</b><span>Ro'yxatdan o'tgan ishchi</span></div>
            <div><b><Counter to={db.jobs.length + 150} />+</b><span>Ish e'loni</span></div>
            <div><b><Counter to={4.8} duration={900} /></b><span>O'rtacha reyting</span></div>
          </div>
        </div>
      </section>

      <form className="search-box anim-pop" onSubmit={search}>
        <span style={{ fontSize: 18 }}>🔍</span>
        <input
          placeholder="Kasb yoki ish turini yozing..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button className="btn btn-accent btn-sm anim-pulse-glow">Qidirish</button>
      </form>

      <Reveal>
        <div className="section-title">
          <h2>Mashhur kasblar</h2>
          <Link className="link-more" to="/workers">Barchasi →</Link>
        </div>
        <div className="cat-grid stagger">
          {CATEGORIES.map((c) => (
            <div key={c.id} className="cat-card" onClick={() => goWorkers(c.id)}>
              <img className="cat-img" src={c.image} alt={c.name} loading="lazy" />
              <div className="cat-info">
                <b>{c.name}</b>
                <small>{c.count} ishchi</small>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={60}>
        <div className="section-title">
          <h2>Qanday ishlaydi?</h2>
        </div>
        <div className="steps stagger">
          <div className="card step-card">
            <div className="step-num">1</div>
            <h3>Profil yarating</h3>
            <p>Telefon raqam orqali tez ro'yxatdan o'ting, kasbingiz va narxingizni kiriting.</p>
          </div>
          <div className="card step-card">
            <div className="step-num">2</div>
            <h3>Toping yoki topiling</h3>
            <p>Ish e'lonlari bo'ylab qidiring yoki ish beruvchilar sizni topsin.</p>
          </div>
          <div className="card step-card">
            <div className="step-num">3</div>
            <h3>Ishni bajaring</h3>
            <p>Telefon va Telegram orqali kelishib oling, ishni bajaring va reyting oling.</p>
          </div>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="section-title">
          <h2>Oxirgi ishchilar</h2>
          <Link className="link-more" to="/workers">Hammasi →</Link>
        </div>
        <div className="list-grid stagger">
          {recentWorkers.map((w) => (
            <Link key={w.id} to={`/workers/${w.id}`} className="card worker-card">
              <img className="worker-photo" src={w.avatar_url} alt={w.full_name} />
              <div className="wc-body">
                <div className="wc-name">
                  {w.full_name} <VerifiedBadge verified={w.verified} />
                  <span className={`status-pill ${w.is_available ? 'status-free' : 'status-busy'}`}>
                    {w.is_available ? "Bo'sh" : 'Band'}
                  </span>
                </div>
                <div className="wc-cat">{w.category_ids.map(categoryName).join(', ')}</div>
                <div className="wc-meta">
                  <span>{w.region}</span>
                  <span>{w.experience_years} yil tajriba</span>
                </div>
                <div className="wc-foot">
                  <span className="wc-price">{fmtShortPrice(w.daily_rate)}/kun</span>
                  <span className="rating-text">{w.rating} <Stars value={w.rating} /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="section-title">
          <h2>So'nggi e'lonlar</h2>
          <Link className="link-more" to="/jobs">Hammasi →</Link>
        </div>
        <div className="list-grid stagger">
          {recentJobs.map((j) => (
            <Link key={j.id} to={`/jobs/${j.id}`} className="card job-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{j.title}</h3>
                <span className={`status-pill status-${j.status}`}>{statusLabel[j.status]}</span>
              </div>
              <div className="job-tags">
                <span className="tag tag-blue">{categoryName(j.category_id)}</span>
                <span className="tag">📍 {j.region}</span>
                <span className="tag">👥 {j.workers_needed} kishi</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="wc-price">{fmtShortPrice(j.price)}</span>
                <small style={{ color: 'var(--muted)' }}>{fmtAgo(j.created_at)}</small>
              </div>
            </Link>
          ))}
        </div>
      </Reveal>

      <Reveal delay={100}>
        <div className="card anim-float" style={{ position: 'relative', overflow: 'hidden', marginTop: 28, padding: 0, display: 'flex', flexDirection: 'column' }}>
          <img src={CTA_IMG} alt="Hamkorlik" style={{ height: 180, objectFit: 'cover', width: '100%' }} />
          <div style={{ padding: 20 }}>
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>Ishchisizmi? E'lon joylang!</h2>
            <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
              Bir necha daqiqada e'lon joylang — mos ishchilarga Telegram orqali avtomatik xabar boradi.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-accent anim-pulse-glow" onClick={() => navigate('/jobs/new')}>+ E'lon joylash</button>
              <button className="btn btn-outline" onClick={() => goJobs()}>E'lonlarni ko'rish</button>
            </div>
          </div>
        </div>
      </Reveal>
    </>
  )
}
