import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { CATEGORIES, REGIONS, DISTRICTS } from '../data/constants.js'
import { useToast } from '../components/ui.jsx'

export default function NewJob() {
  const { currentUser, addJob, workers } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [notified, setNotified] = useState(null)

  const [form, setForm] = useState({
    category_id: 1,
    title: '',
    description: '',
    region: 'Toshkent shahri',
    district: DISTRICTS[0],
    price: 150000,
    workers_needed: 1,
    work_date: new Date(Date.now() + 864e5).toISOString().slice(0, 10),
  })
  const [err, setErr] = useState('')

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = () => {
    if (!currentUser) { toast('Avval kirishingiz kerak'); navigate('/login'); return }
    if (!form.title.trim()) { setErr('Ish nomini kiriting'); return }
    if (!form.description.trim()) { setErr('Ish tavsifini kiriting'); return }
    if (!form.price) { setErr('Narxni kiriting'); return }
    setErr('')

    const coords = REGIONS[form.region] || REGIONS['Toshkent shahri']
    const jobId = addJob({
      employer_id: currentUser.id,
      employer_name: currentUser.full_name,
      employer_phone: currentUser.phone,
      employer_avatar: currentUser.avatar_url,
      employer_verified: currentUser.verified,
      ...form,
      lat: coords.lat,
      lng: coords.lng,
      price: Number(form.price),
      workers_needed: Number(form.workers_needed),
    })

    const matches = workers.filter((w) => w.category_ids.includes(form.category_id) && w.region === form.region && w.is_available)
    setNotified({ jobId, count: matches.length })
    toast("E'lon joylandi! ✅")
  }

  if (notified) {
    return (
      <div style={{ maxWidth: 520, margin: '40px auto', textAlign: 'center' }}>
        <div style={{ fontSize: 60, marginBottom: 12 }}>🎉</div>
        <h1 style={{ fontSize: 24, marginBottom: 10 }}>E'lon joylandi!</h1>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>
          Sizning e'loningizga mos <b>{notified.count} ta bo'sh ishchi</b>ga Telegram bot orqali
          avtomatik bildirishnoma yuborildi. 🚀
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate(`/jobs/${notified.jobId}`)}>E'lonni ko'rish</button>
          <button className="btn btn-ghost" onClick={() => { setNotified(null); setForm({ ...form, title: '', description: '' }) }}>Yana e'lon joylash</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>Yangi ish e'loni</h1>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>
        E'lonni to'ldiring — mos ishchilarga avtomatik xabar boradi
      </p>

      <div className="card form">
        <div className="field">
          <label>Kasb turi</label>
          <select value={form.category_id} onChange={(e) => set('category_id', Number(e.target.value))}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
        </div>

        <div className="field">
          <label>Ish nomi</label>
          <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Masalan: Devor g'ishtlab qurish" />
        </div>

        <div className="field">
          <label>Ish tavsifi</label>
          <textarea
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Qanday ish, qancha muddat, nimalar kerak..."
          />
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

        <div className="row2">
          <div className="field">
            <label>Narx (1 kishi uchun, so'm)</label>
            <input type="number" value={form.price} onChange={(e) => set('price', Number(e.target.value))} />
            <span className="hint">0 bo'lsa — kelishiladi</span>
          </div>
          <div className="field">
            <label>Necha kishi kerak</label>
            <select value={form.workers_needed} onChange={(e) => set('workers_needed', Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n} kishi</option>)}
            </select>
          </div>
        </div>

        <div className="field">
          <label>Ish sanasi</label>
          <input type="date" value={form.work_date} onChange={(e) => set('work_date', e.target.value)} min={new Date().toISOString().slice(0, 10)} />
        </div>

        {err && <div className="alert alert-red">{err}</div>}

        <button className="btn btn-accent btn-lg btn-block" onClick={submit}>
          📢 E'lonni joylash
        </button>
        <p style={{ fontSize: 12.5, color: 'var(--muted)', textAlign: 'center', margin: 0 }}>
          Joylaganingizda mos ishchilarga Telegram bot orqali bildirishnoma yuboriladi
        </p>
      </div>
    </div>
  )
}
