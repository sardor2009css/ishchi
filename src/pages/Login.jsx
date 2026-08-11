import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { useToast } from '../components/ui.jsx'

function formatPhone(v) {
  let d = v.replace(/\D/g, '')
  if (d.startsWith('998')) d = d.slice(3)
  d = d.slice(0, 9)
  const p = d.match(/^(\d{0,2})(\d{0,3})(\d{0,4})$/)
  return p ? `+998 ${p[1]}${p[2] ? ' ' + p[2] : ''}${p[3] ? ' ' + p[3] : ''}`.trim() : '+998'
}

export default function Login() {
  const { db, loginAs } = useStore()
  const navigate = useNavigate()
  const toast = useToast()
  const [phone, setPhone] = useState('')
  const [step, setStep] = useState('phone')
  const [code, setCode] = useState('')
  const [demoCode, setDemoCode] = useState('')
  const [otp, setOtp] = useState(['', '', '', ''])
  const [err, setErr] = useState('')
  const otpRefs = useRef([])

  const sendCode = () => {
    if (phone.replace(/\D/g, '').length !== 12) {
      setErr("Telefon raqamni to'liq kiriting: +998 XX XXX XX XX")
      return
    }
    setErr('')
    const c = String(Math.floor(1000 + Math.random() * 9000))
    setDemoCode(c)
    setCode(c)
    setStep('otp')
  }

  const resend = () => sendCode()

  const finish = (profile) => {
    if (profile) {
      loginAs(profile.id)
      toast("Xush kelibsiz, " + profile.full_name + '!')
      navigate('/dashboard')
    } else {
      navigate(`/onboarding?phone=${encodeURIComponent(phone.replace(/\s/g, ''))}`)
    }
  }

  const verify = () => {
    const entered = otp.join('')
    if (entered !== code) {
      setErr('Kod noto\'g\'ri. Qaytadan tekshiring.')
      return
    }
    const profile = db.profiles.find((p) => p.phone.replace(/\s/g, '') === phone.replace(/\s/g, ''))
    finish(profile)
  }

  const telegramLogin = (username) => {
    const profile = db.profiles.find((p) => p.telegram_username === username)
    if (profile) {
      loginAs(profile.id)
      toast("Xush kelibsiz, " + profile.full_name + '!')
      navigate('/dashboard')
    } else {
      navigate(`/onboarding?telegram=${username}`)
    }
  }

  const quickLogin = (id, label) => {
    loginAs(id)
    toast(label + ' sifatida kirdingiz')
    navigate('/dashboard')
  }

  const setOtpDigit = (i, v) => {
    const val = v.replace(/\D/g, '')
    const next = [...otp]
    next[i] = val
    setOtp(next)
    if (val && i < 3) otpRefs.current[i + 1]?.focus()
  }

  return (
    <div style={{ maxWidth: 440, margin: '0 auto' }}>
      <div className="card" style={{ padding: 28 }}>
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <span style={{ fontSize: 44 }}>👋</span>
          <h1 style={{ fontSize: 24, margin: '10px 0 4px' }}>Xush kelibsiz!</h1>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>Kirish uchun telefon raqamingizni kiriting</p>
        </div>

        {step === 'phone' && (
          <div className="form">
            <div className="field phone-mask">
              <label>Telefon raqam</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                placeholder="+998 __ ___ __ __"
                inputMode="numeric"
                autoFocus
              />
              <span className="hint">Masalan: +998 90 123 45 67</span>
            </div>
            {err && <div className="alert alert-red">{err}</div>}
            <button className="btn btn-primary btn-lg btn-block" onClick={sendCode}>
              Kod olish 📩
            </button>

            <div className="divider" style={{ textAlign: 'center', fontSize: 12, color: 'var(--muted)' }}>yoki</div>

            <button className="btn btn-ghost btn-block" onClick={() => telegramLogin('demo_worker')}>
              <span style={{ fontSize: 18 }}>✈️</span> Telegram orqali kirish
            </button>

            <div className="alert alert-info" style={{ fontSize: 12.5 }}>
              Demo rejim: pastdagi tugmalar orqali tayyor hisoblarga kirishingiz mumkin.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => quickLogin('w1', 'Ishchi (Aziz)')}>👷 Ishchi</button>
              <button className="btn btn-ghost btn-sm" onClick={() => quickLogin('e1', 'Ish beruvchi (Komron)')}>🏢 Beruvchi</button>
              <button className="btn btn-ghost btn-sm" onClick={() => quickLogin('admin1', 'Admin')}>🛡️ Admin</button>
            </div>
          </div>
        )}

        {step === 'otp' && (
          <div className="form">
            <div className="alert alert-info" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <span>📩 <b>{phone}</b> raqamiga SMS kod yuborildi.</span>
              <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--primary)' }}>
                Demo kod: {demoCode}
              </span>
            </div>
            <div className="otp-box">
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => (otpRefs.current[i] = el)}
                  value={d}
                  maxLength={1}
                  inputMode="numeric"
                  onChange={(e) => setOtpDigit(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus()
                  }}
                />
              ))}
            </div>
            {err && <div className="alert alert-red">{err}</div>}
            <button className="btn btn-primary btn-lg btn-block" onClick={verify}>Tasdiqlash ✓</button>
            <button className="btn btn-ghost btn-block" onClick={resend}>Kodni qayta yuborish</button>
          </div>
        )}
      </div>
    </div>
  )
}
