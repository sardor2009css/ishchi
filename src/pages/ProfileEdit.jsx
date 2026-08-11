import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { CATEGORIES, REGIONS, DISTRICTS, AVATARS } from '../data/constants.js'
import { useToast } from '../components/ui.jsx'

export default function ProfileEdit() {
  const { currentUser, isWorker, updateProfile } = useStore()
  const navigate = useNavigate()
  const toast = useToast()

  const [form, setForm] = useState(currentUser ? {
    full_name: currentUser.full_name,
    phone: currentUser.phone,
    telegram_username: currentUser.telegram_username || '',
    avatar_url: currentUser.avatar_url,
    category_ids: currentUser.category_ids || [],
    experience_years: currentUser.experience_years || 0,
    daily_rate: currentUser.daily_rate || 0,
    about: currentUser.about || '',
    region: currentUser.region || 'Toshkent shahri',
    district: currentUser.district || DISTRICTS[0],
  } : null)
  const [err, setErr] = useState('')

  if (!currentUser) {
    return (
      <div className="empty">
        <div className="empty-ic">🔐</div>
        <b>Kirish talab qilinadi</b>
        <div style={{ marginTop: 16 }}><button className="btn btn-primary" onClick={() => navigate('/login')}>Kirish</button></div>
      </div>
    )
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const toggleCat = (id) => setForm((f) => ({
    ...f,
    category_ids: f.category_ids.includes(id) ? f.category_ids.filter((x) => x !== id) : [...f.category_ids, id],
  }))

  const save = () => {
    if (!form.full_name.trim()) { setErr('Ism-familiyani kiriting'); return }
    if (form.phone.replace(/\D/g, '').length !== 12) { setErr("Telefon raqamni to'liq kiriting"); return }
    setErr('')
    const coords = REGIONS[form.region] || REGIONS['Toshkent shahri']
    updateProfile(currentUser.id, {
      ...form,
      lat: coords.lat,
      lng: coords.lng,
    })
    toast("Profil saqlandi ✅")
    navigate('/dashboard')
  }

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <Link className="back-link" to="/dashboard">← Kabinet</Link>
      <h1 style={{ fontSize: 24, marginBottom: 18 }}>Profilni tahrirlash</h1>

      <div className="card form">
        <div className="field">
          <label>Rasm</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {Object.values(AVATARS).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => set('avatar_url', a)}
                style={{
                  width: 52, height: 52, borderRadius: 15, overflow: 'hidden', padding: 0,
                  outline: form.avatar_url === a ? '3px solid var(--primary)' : '2px solid var(--border)',
                }}
              >
                <img src={a} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Ism, familiya</label>
          <input value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
        </div>

        <div className="field">
          <label>Telefon raqam</label>
          <input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </div>

        <div className="field">
          <label>Telegram username</label>
          <input value={form.telegram_username} onChange={(e) => set('telegram_username', e.target.value.replace('@', ''))} placeholder="username" />
        </div>

        {isWorker && (
          <>
            <div className="field">
              <label>Kasb turlari</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {CATEGORIES.map((c) => (
                  <label key={c.id} className={`check-row ${form.category_ids.includes(c.id) ? 'on' : ''}`}>
                    <input type="checkbox" checked={form.category_ids.includes(c.id)} onChange={() => toggleCat(c.id)} />
                    <span>{c.icon} {c.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="row2">
              <div className="field">
                <label>Tajriba (yil)</label>
                <select value={form.experience_years} onChange={(e) => set('experience_years', Number(e.target.value))}>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((y) => <option key={y}>{y}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Kunlik narx (so'm)</label>
                <input type="number" value={form.daily_rate} onChange={(e) => set('daily_rate', Number(e.target.value))} />
              </div>
            </div>

            <div className="row2">
              <div className="field">
                <label>Viloyat</label>
                <select value={form.region} onChange={(e) => set('region', e.target.value)}>
                  {Object.keys(REGIONS).map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Tuman</label>
                <select value={form.district} onChange={(e) => set('district', e.target.value)}>
                  {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div className="field">
              <label>O'zingiz haqingizda</label>
              <textarea value={form.about} onChange={(e) => set('about', e.target.value)} />
            </div>
          </>
        )}

        {err && <div className="alert alert-red">{err}</div>}

        <button className="btn btn-primary btn-lg btn-block" onClick={save}>Saqlash</button>
      </div>
    </div>
  )
}
