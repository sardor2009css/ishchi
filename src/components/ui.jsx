import { useEffect, useMemo, useRef, useState } from 'react'

export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('reveal-visible')
          obs.disconnect()
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}

export function Counter({ to, duration = 1400 }) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started.current) return
      started.current = true
      const t0 = performance.now()
      const tick = (t) => {
        const p = Math.min((t - t0) / duration, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        setVal(Math.round(to * eased))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
      obs.disconnect()
    }, { threshold: 0.3 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [to, duration])

  return <span ref={ref}>{val}</span>
}

export function Stars({ value, size = 14 }) {
  const v = Math.round((value || 0) * 2) / 2
  const full = Math.floor(v)
  const half = v - full >= 0.5
  const empty = 5 - full - (half ? 1 : 0)
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`Reyting: ${value}`}>
      {'★'.repeat(full)}{half ? '⯨' : ''}{'☆'.repeat(empty)}
    </span>
  )
}

export function VerifiedBadge({ verified, size = 18 }) {
  if (!verified) return null
  return (
    <span className="verified" title="Tasdiqlangan profil" style={{ width: size, height: size, fontSize: size * 0.62 }}>
      ✓
    </span>
  )
}

export function Empty({ icon = '📭', title = "Ma'lumot topilmadi", text = '' }) {
  return (
    <div className="empty">
      <div className="empty-ic">{icon}</div>
      <b>{title}</b>
      <p>{text}</p>
    </div>
  )
}

export function useToast() {
  return useMemo(() => {
    let timer = null
    const show = (msg) => {
      let el = document.getElementById('mb-toast')
      if (!el) {
        el = document.createElement('div')
        el.id = 'mb-toast'
        el.className = 'toast'
        document.body.appendChild(el)
      }
      el.textContent = msg
      el.classList.add('show')
      clearTimeout(timer)
      timer = setTimeout(() => el.classList.remove('show'), 2600)
    }
    return show
  }, [])
}
