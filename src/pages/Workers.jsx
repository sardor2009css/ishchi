import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { CATEGORIES, REGIONS } from '../data/constants.js'
import { fmtShortPrice, categoryName, categoryById } from '../utils.js'
import { Stars, VerifiedBadge, Empty } from '../components/ui.jsx'
import MapView from '../components/MapView.jsx'

export default function Workers() {
  const { workers } = useStore()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState('list')

  const q = params.get('q') || ''
  const cat = params.get('cat') ? Number(params.get('cat')) : 0
  const region = params.get('region') || ''
  const price = params.get('price') ? Number(params.get('price')) : 0
  const sort = params.get('sort') || 'rating'
  const onlyFree = params.get('free') === '1'

  const setParam = (k, v) => {
    const next = new URLSearchParams(params)
    if (v === '' || v === 0) next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    let list = [...workers]
    if (q) {
      const s = q.toLowerCase()
      list = list.filter((w) =>
        w.full_name.toLowerCase().includes(s) ||
        w.category_ids.some((cid) => categoryName(cid).toLowerCase().includes(s)) ||
        (w.about || '').toLowerCase().includes(s)
      )
    }
    if (cat) list = list.filter((w) => w.category_ids.includes(cat))
    if (region) list = list.filter((w) => w.region === region)
    if (price) list = list.filter((w) => (w.daily_rate || 0) <= price)
    if (onlyFree) list = list.filter((w) => w.is_available)
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating)
    else if (sort === 'price_asc') list.sort((a, b) => (a.daily_rate || 0) - (b.daily_rate || 0))
    else if (sort === 'price_desc') list.sort((a, b) => (b.daily_rate || 0) - (a.daily_rate || 0))
    else if (sort === 'new') list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    return list
  }, [workers, q, cat, region, price, sort, onlyFree])

  const mapPoints = filtered.map((w) => ({
    lat: w.lat, lng: w.lng,
    title: w.full_name,
    subtitle: `${categoryName(w.category_ids[0])} • ${fmtShortPrice(w.daily_rate)}/kun`,
    icon: categoryById(w.category_ids[0])?.icon || '👷',
    kind: 'worker', id: w.id,
  }))

  const catActive = CATEGORIES.find((c) => c.id === cat)

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h1 style={{ fontSize: 24 }}>
          {catActive ? catActive.icon + ' ' + catActive.name : 'Ishchilar'}
        </h1>
        <div className="seg">
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>☰ Ro'yxat</button>
          <button className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>🗺️ Xarita</button>
        </div>
      </div>

      <div className="filters">
        <div className="filter-field">
          <label>Qidirish</label>
          <input
            value={q}
            onChange={(e) => setParam('q', e.target.value)}
            placeholder="Nomi, kasb..."
          />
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
          <label>Narx (kunlik, so'm)</label>
          <input
            type="number"
            value={price || ''}
            onChange={(e) => setParam('price', Number(e.target.value))}
            placeholder="Max narx"
          />
        </div>
        <div className="filter-field">
          <label>Saralash</label>
          <select value={sort} onChange={(e) => setParam('sort', e.target.value)}>
            <option value="rating">Reyting bo'yicha</option>
            <option value="new">Yangi qo'shilgan</option>
            <option value="price_asc">Narx: arzondan</option>
            <option value="price_desc">Narx: qimmatdan</option>
          </select>
        </div>
        <label className="check-row" style={{ border: 'none', padding: '6px 0' }}>
          <input type="checkbox" checked={onlyFree} onChange={(e) => setParam('free', e.target.checked ? '1' : '')} />
          <span style={{ fontSize: 13.5 }}>Faqat bo'sh ishchilar</span>
        </label>
        <button className="btn btn-primary btn-sm" onClick={() => setParams('')}>Tozalash</button>
      </div>

      {filtered.length === 0 && <Empty icon="🔍" title="Hech kim topilmadi" text="Filtrlarni o'zgartirib ko'ring" />}

      {catActive && (
        <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 16, position: 'relative', height: 140 }}>
          <img src={catActive.image} alt={catActive.name} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,24,52,0.85) 30%, rgba(14,24,52,0.15))' }} />
          <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', padding: 18, color: '#fff' }}>
            <b style={{ fontSize: 22 }}>{catActive.name}</b>
            <small style={{ opacity: 0.85 }}>{filtered.length} ta ishchi mavjud</small>
          </div>
        </div>
      )}

      {view === 'list' ? (
        <div className="list-grid stagger">
          {filtered.map((w) => (
            <Link key={w.id} to={`/workers/${w.id}`} className="card worker-card">
              <img className="worker-photo" src={w.avatar_url} alt={w.full_name} />
              <div className="wc-body">
                <div className="wc-name">
                  {w.full_name} <VerifiedBadge verified={w.verified} />
                  <span className={`status-pill ${w.is_available ? 'status-free' : 'status-busy'}`}>
                    {w.is_available ? 'Bo\'sh' : 'Band'}
                  </span>
                </div>
                <div className="wc-cat">{w.category_ids.map(categoryName).join(', ')}</div>
                <div className="wc-meta">
                  <span>📍 {w.region}, {w.district}</span>
                  <span>🎓 {w.experience_years} yil</span>
                </div>
                <div className="wc-foot">
                  <span className="wc-price">{fmtShortPrice(w.daily_rate)}/kun</span>
                  <span className="rating-text">{w.rating} <Stars value={w.rating} /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <MapView
          points={mapPoints}
          center={region ? REGIONS[region] : null}
          onSelect={(p) => (window.location.href = `/workers/${p.id}`)}
        />
      )}
    </>
  )
}
