import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { fmtAgo } from '../utils.js'

export default function Chat() {
  const { currentUser, db, workers, sendMessage } = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const to = params.get('to')
  const [text, setText] = useState('')
  const endRef = useRef(null)

  const peers = useMemo(() => {
    if (!currentUser) return []
    const ids = new Set()
    db.messages.forEach((m) => {
      if (m.from_id === currentUser.id) ids.add(m.to_id)
      if (m.to_id === currentUser.id) ids.add(m.from_id)
    })
    const all = [...workers, ...db.profiles.filter((p) => p.role !== 'worker')]
    return [...ids].map((id) => all.find((p) => p.id === id)).filter(Boolean)
  }, [db.messages, currentUser, workers, db.profiles])

  const peer = to ? [...workers, ...db.profiles.filter((p) => p.role !== 'worker')].find((p) => p.id === to) : null

  const convo = useMemo(() => {
    if (!currentUser || !to) return []
    return db.messages
      .filter((m) =>
        (m.from_id === currentUser.id && m.to_id === to) ||
        (m.to_id === currentUser.id && m.from_id === to)
      )
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  }, [db.messages, currentUser, to])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [convo.length, to])

  if (!currentUser) {
    return (
      <div className="empty">
        <div className="empty-ic">💬</div>
        <b>Kirish talab qilinadi</b>
        <div style={{ marginTop: 16 }}><button className="btn btn-primary" onClick={() => navigate('/login')}>Kirish</button></div>
      </div>
    )
  }

  const send = () => {
    if (!text.trim() || !to) return
    sendMessage(currentUser.id, to, text.trim())
    setText('')
  }

  const time = (iso) => new Date(iso).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })

  if (to && peer) {
    return (
      <div className="chat-wrap">
        <Link className="back-link" to="/chat">← Suhbatlar</Link>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12 }}>
          <img src={peer.avatar_url} alt={peer.full_name} style={{ width: 42, height: 42, borderRadius: 13, objectFit: 'cover' }} />
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 15 }}>{peer.full_name}</b>
            <small style={{ color: 'var(--muted)', display: 'block' }}>
              {peer.role === 'worker' ? '👷 Ishchi' : '🏢 Ish beruvchi'}
            </small>
          </div>
          <a className="btn btn-primary btn-sm" href={'tel:' + peer.phone?.replace(/[^+\d]/g, '')}>📞</a>
        </div>
        <div className="chat-list" style={{ marginTop: 12 }}>
          {convo.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--muted)', padding: 30 }}>Suhbat boshlang 👇</p>
          )}
          {convo.map((m) => (
            <div key={m.id} className={`msg ${m.from_id === currentUser.id ? 'me' : 'them'}`}>
              {m.text}
              <small>{time(m.created_at)}</small>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="chat-input">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Xabar yozing..."
          />
          <button className="btn btn-primary" onClick={send}>➤</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 style={{ fontSize: 24, marginBottom: 18 }}>Suhbatlar 💬</h1>
      {peers.length === 0 && (
        <div className="empty">
          <div className="empty-ic">💬</div>
          <b>Hali suhbatlar yo'q</b>
          <p>Ishchilar yoki e'lonlar sahifasidan "Xabar" tugmasi orqali suhbat boshlang</p>
        </div>
      )}
      {peers.map((p) => {
        const last = [...db.messages].reverse().find(
          (m) => (m.from_id === currentUser.id && m.to_id === p.id) || (m.to_id === currentUser.id && m.from_id === p.id)
        )
        return (
          <Link key={p.id} to={`/chat?to=${p.id}`} className="list-item">
            <img src={p.avatar_url} alt={p.full_name} />
            <div className="li-body">
              <b>{p.full_name}</b>
              <small>{last ? last.text : 'Suhbatni boshlang'}</small>
            </div>
            {last && <small style={{ color: 'var(--muted)' }}>{fmtAgo(last.created_at)}</small>}
          </Link>
        )
      })}
    </div>
  )
}
