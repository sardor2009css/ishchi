import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { CATEGORIES, REGIONS, DISTRICTS, AVATARS } from '../data/constants.js'
import { useToast } from '../components/ui.jsx'

export default function Onboarding() {
  const { register } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [params] = useSearchParams()
  const initialPhone = params.get('phone') || ''
  const initialTelegram = params.get('telegram') || ''

  const [step, setStep] = useState(initialPhone || initialTelegram ? 2 : 1)
  const [role, setRole] = useState('worker')
  const [form, setForm] = useState({
    full_name: '',
    phone: initialPhone || '+998',
    telegram_username: initialTelegram || '',
    avatar_url: AVATARS.m1,
    category_ids: [],
    experience_years: 1,
    daily_rate: 150000,
    about: '',
    region: 'Toshkent shahri',
    district: DISTRICTS[0],
  })
  const [err, setErr] = useState('')

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const toggleCat = (id) => setForm((f) => ({
    ...f,
    category_ids: f.category_ids.includes(id) ? f.category_ids.filter((x) => x !== id) : [...f.category_ids, id],
  }))

  const avatarOptions = useMemo(() => [
    AVATARS.m1, AVATARS.m2, AVATARS.m3, AVATARS.m4,
    AVATARS.w1, AVATARS.w2, AVATARS.w3, AVATARS.w4,
  ], [])

  const submit = () => {
    if (!form.full_name.trim()) { setErr('Ism-familiyani kiriting'); return }
    if (form.phone.replace(/\D/g, '').length !== 12) { setErr("Telefon raqamni to'liq kiriting"); return }
    if (role === 'worker' && form.category_ids.length === 0) { setErr('Kamida bitta kasbni tanlang'); return }
    setErr('')
    const coords = REGIONS[form.region] || REGIONS['Toshkent shahri']
    register({
      full_name: form.full_name.trim(),
      phone: form.phone,
      role,
      telegram_username: form.telegram_username,
      avatar_url: form.avatar_url,
      ...(role === 'worker' ? {
        category_ids: form.category_ids,
        experience_years: form.experience_years,
        daily_rate: form.daily_rate,
        about: form.about,
        region: form.region,
        district: form.district,
        lat: coords.lat,
        lng: coords.lng,
      } : {}),
    })
    toast(role === 'worker' ? 'Profilingiz yaratildi! 🎉' : 'Hisob yaratildi! 🎉')
    navigate('/dashboard')
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <h1 style={{ fontSize: 26, textAlign: 'center', marginBottom: 6 }}>Ro'yxatdan o'tish</h1>
      <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>
        {step === 1 ? 'Siz kimsiz?' : 'Profil ma\'lumotlarini to\'ldiring'}
      </p>

      {step === 1 ? (
        <div className="role-pick">
          <div className={`role-card ${role === 'worker' ? 'on' : ''}`} onClick={() => setRole('worker')}>
            <div className="role-icon">👷</div>
            <b>Men ishchiman</b>
            <p>Xizmatlarimni taklif qilaman, buyurtma qabul qilaman</p>
          </div>
          <div className={`role-card ${role === 'employer' ? 'on' : ''}`} onClick={() => setRole('employer')}>
            <div className="role-icon">🏢</div>
            <b>Men ish beruvchiman</b>
            <p>Ish e'lonlari joylayman, ishchilar topaman</p>
          </div>
        </div>
      ) : (
        <div className="card form">
          <div className="field">
            <label>Rasm tanlang</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {avatarOptions.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => set('avatar_url', a)}
                  style={{
                    width: 54, height: 54, borderRadius: 16, overflow: 'hidden', padding: 0,
                    outline: form.avatar_url === a ? '3px solid var(--primary)' : '2px solid var(--border)',
                  }}
                >
                  <img src={a} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>Ism, familiya</label>
            <input value={form.full_name} onChange={(e) => set('full_name', e.target.value)} placeholder="Misol: Aziz Karimov" />
          </div>

          <div className="field phone-mask">
            <label>Telefon raqam</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => set('phone', formatPhone(e.target.value))}
              placeholder="+998 __ ___ __ __"
            />
          </div>

          <div className="field">
            <label>Telegram username (ixtiyoriy)</label>
            <input
              value={form.telegram_username}
              onChange={(e) => set('telegram_username', e.target.value.replace('@', ''))}
              placeholder="username"
            />
            <span className="hint">@ belgisisiz yozing — ish beruvchilar t.me orqali bog'lanadi</span>
          </div>

          {role === 'worker' && (
            <>
              <div className="field">
                <label>Kasb turingiz (bir nechta tanlash mumkin)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {CATEGORIES.map((c) => (
                    <label key={c.id} className={`check-row ${form.category_ids.includes(c.id) ? 'on' : ''}`}>
                      <input
                        type="checkbox"
                        checked={form.category_ids.includes(c.id)}
                        onChange={() => toggleCat(c.id)}
                      />
                      <span>{c.icon} {c.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="row2">
                <div className="field">
                  <label>Tajriba (yil)</label>
                  <select value={form.experience_years} onChange={(e) => set('experience_years', Number(e.target.value))}>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((y) => (
                      <option key={y} value={y}>{y} yil</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Kunlik narx (so'm)</label>
                  <input
                    type="number"
                    value={form.daily_rate}
                    onChange={(e) => set('daily_rate', Number(e.target.value))}
                  />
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
                <textarea
                  value={form.about}
                  onChange={(e) => set('about', e.target.value)}
                  placeholder="Tajribangiz, qanday ishlarni bajarishingiz haqida qisqacha..."
                />
              </div>
            </>
          )}

          {err && <div className="alert alert-red">{err}</div>}
          <button className="btn btn-primary btn-lg btn-block" onClick={submit}>
            {step === 1 ? 'Davom etish' : 'Tayyor 🎉'}
          </button>
        </div>
      )}

      {step === 1 && (
        <div style={{ marginTop: 16 }}>
          <button className="btn btn-primary btn-lg btn-block" onClick={() => setStep(2)}>Davom etish</button>
        </div>
      )}
      {step === 2 && (
        <button
          className="btn btn-ghost btn-block"
          onClick={() => setStep(1)}
          style={{ marginTop: 12 }}
        >← Rolni o'zgartirish</button>
      )}
    </div>
  )
}

function formatPhone(v) {
  let d = v.replace(/\D/g, '')
  if (d.startsWith('998')) d = d.slice(3)
  d = d.slice(0, 9)
  const p = d.match(/^(\d{0,2})(\d{0,3})(\d{0,4})$/)
  return p ? `+998 ${p[1]}${p[2] ? ' ' + p[2] : ''}${p[3] ? ' ' + p[3] : ''}`.trim() : '+998'
}
