import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { CATEGORIES, REGIONS } from '../data/constants.js'
import { fmtShortPrice, categoryName, categoryById, fmtDate, fmtAgo, statusLabel } from '../utils.js'
import { Empty } from '../components/ui.jsx'
import MapView from '../components/MapView.jsx'

export default function Jobs() {
  const { db } = useStore()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState('list')

  const q = params.get('q') || ''
  const cat = params.get('cat') ? Number(params.get('cat')) : 0
  const region = params.get('region') || ''
  const status = params.get('status') || 'open'
  const sort = params.get('sort') || 'new'

  const setParam = (k, v) => {
    const next = new URLSearchParams(params)
    if (v === '' || v === 0) next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    let list = [...db.jobs]
    if (q) {
      const s = q.toLowerCase()
      list = list.filter((j) =>
        j.title.toLowerCase().includes(s) ||
        (j.description || '').toLowerCase().includes(s) ||
        categoryName(j.category_id).toLowerCase().includes(s)
      )
    }
    if (cat) list = list.filter((j) => j.category_id === cat)
    if (region) list = list.filter((j) => j.region === region)
    if (status) list = list.filter((j) => j.status === status)
    if (sort === 'new') list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    else if (sort === 'price_asc') list.sort((a, b) => (a.price || 0) - (b.price || 0))
    else if (sort === 'price_desc') list.sort((a, b) => (b.price || 0) - (a.price || 0))
    else if (sort === 'date') list.sort((a, b) => new Date(a.work_date) - new Date(b.work_date))
    return list
  }, [db.jobs, q, cat, region, status, sort])

  const mapPoints = filtered.map((j) => ({
    lat: j.lat, lng: j.lng,
    title: j.title,
    subtitle: `${categoryName(j.category_id)} • ${fmtShortPrice(j.price)}`,
    icon: categoryById(j.category_id)?.icon || '📋',
    kind: 'job', id: j.id,
  }))

  const catActive = CATEGORIES.find((c) => c.id === cat)

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h1 style={{ fontSize: 24 }}>{catActive ? catActive.icon + ' ' + catActive.name : "Ish e'lonlari"}</h1>
        <div className="seg">
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>☰ Ro'yxat</button>
          <button className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>🗺️ Xarita</button>
        </div>
      </div>

      <div className="filters">
        <div className="filter-field">
          <label>Qidirish</label>
          <input value={q} onChange={(e) => setParam('q', e.target.value)} placeholder="Ish nomi..." />
        </div>
        <div className="filter-field">
          <label>Kasb</label>
          <select value={cat} onChange={(e) => setParam('cat', Number(e.target.value))}>
            <option value={0}>Barchasi</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
        </div>
        <div className="filter-field">
          <label>Viloyat</label>
          <select value={region} onChange={(e) => setParam('region', e.target.value)}>
            <option value="">Barchasi</option>
            {Object.keys(REGIONS).map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div className="filter-field">
          <label>Status</label>
          <select value={status} onChange={(e) => setParam('status', e.target.value)}>
            <option value="open">Ochiq</option>
            <option value="in_progress">Jarayonda</option>
            <option value="closed">Yopilgan</option>
          </select>
        </div>
        <div className="filter-field">
          <label>Saralash</label>
          <select value={sort} onChange={(e) => setParam('sort', e.target.value)}>
            <option value="new">Yangi e'lonlar</option>
            <option value="date">Ish sanasi</option>
            <option value="price_asc">Narx: arzondan</option>
            <option value="price_desc">Narx: qimmatdan</option>
          </select>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setParams('')}>Tozalash</button>
      </div>

      {filtered.length === 0 && <Empty icon="📋" title="E'lon topilmadi" text="Filtrlarni o'zgartirib ko'ring" />}

      {catActive && (
        <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 16, position: 'relative', height: 140 }}>
          <img src={catActive.image} alt={catActive.name} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,24,52,0.85) 30%, rgba(14,24,52,0.15))' }} />
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', padding: 18, color: '#fff' }}>
            <b style={{ fontSize: 22 }}>{catActive.name}</b>
            <small style={{ opacity: 0.85 }}>{filtered.length} ta e'lon mavjud</small>
          </div>
        </div>
      )}

      {view === 'list' ? (
        <div className="list-grid stagger">
          {filtered.map((j) => (
            <Link key={j.id} to={`/jobs/${j.id}`} className="card job-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{j.title}</h3>
                <span className={`status-pill status-${j.status}`}>{statusLabel[j.status]}</span>
              </div>
              <div className="job-tags">
                <span className="tag tag-blue">{categoryName(j.category_id)}</span>
                <span className="tag">📍 {j.region}</span>
                <span className="tag">👥 {j.workers_needed} kishi</span>
                <span className="tag">📅 {fmtDate(j.work_date)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="wc-price">{fmtShortPrice(j.price)}</span>
                <small style={{ color: 'var(--muted)' }}>{fmtAgo(j.created_at)}</small>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <MapView
          points={mapPoints}
          center={region ? REGIONS[region] : null}
          onSelect={(p) => (window.location.href = `/jobs/${p.id}`)}
        />
      )}
    </>
  )
}
