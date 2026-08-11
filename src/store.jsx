import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { SEED_WORKERS, SEED_JOBS, SEED_APPLICATIONS, SEED_REVIEWS, SEED_MESSAGES, EMPLOYERS } from './data/seed.js'
import { AVATARS } from './data/constants.js'

const DB_KEY = 'mb_db_v1'
const SESSION_KEY = 'mb_session_v1'

const buildSeed = () => ({
  profiles: [
    ...SEED_WORKERS,
    ...EMPLOYERS,
    {
      id: 'admin1', role: 'admin', full_name: 'Admin', phone: '+998 90 000 00 00',
      telegram_username: 'mb_admin', avatar_url: AVATARS.m6, created_at: new Date().toISOString(), verified: true,
    },
  ],
  workers: SEED_WORKERS,
  jobs: SEED_JOBS,
  applications: SEED_APPLICATIONS,
  reviews: SEED_REVIEWS,
  messages: SEED_MESSAGES,
})

const loadDB = () => {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return buildSeed()
}

const StoreContext = createContext(null)

const uid = (p) => (p || 'x') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

const nowISO = () => new Date().toISOString()

export function StoreProvider({ children }) {
  const [db, setDb] = useState(loadDB)
  const [currentId, setCurrentId] = useState(() => localStorage.getItem(SESSION_KEY) || null)

  useEffect(() => {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  }, [db])

  useEffect(() => {
    if (currentId) localStorage.setItem(SESSION_KEY, currentId)
    else localStorage.removeItem(SESSION_KEY)
  }, [currentId])

  const store = useMemo(() => {
    const currentUser = db.profiles.find((p) => p.id === currentId) || null

    const save = (fn) => setDb((prev) => fn(prev))

    const register = ({ full_name, phone, role, telegram_username, avatar_url }) => {
      const id = uid('u')
      const base = {
        id, role, full_name, phone,
        telegram_username: telegram_username || '',
        avatar_url: avatar_url || AVATARS.m1,
        created_at: nowISO(), verified: false,
      }
      save((prev) => {
        const profile = role === 'worker'
          ? { ...base, category_ids: [], experience_years: 0, daily_rate: 0, about: '', region: 'Toshkent shahri', district: 'Yunusobod', lat: 41.2995, lng: 69.2401, is_available: true, rating: 0, reviews_count: 0 }
          : base
        return { ...prev, profiles: [...prev.profiles, profile], workers: role === 'worker' ? [...prev.workers, profile] : prev.workers }
      })
      setCurrentId(id)
      return id
    }

    const updateProfile = (id, patch) => {
      save((prev) => {
        const profiles = prev.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p))
        const workers = prev.workers.map((w) => (w.id === id ? { ...w, ...patch } : w))
        return { ...prev, profiles, workers }
      })
    }

    const logout = () => setCurrentId(null)

    const addJob = (job) => {
      const id = uid('j')
      const full = { id, created_at: nowISO(), status: 'open', ...job }
      save((prev) => ({ ...prev, jobs: [full, ...prev.jobs] }))
      return id
    }

    const applyToJob = (jobId, workerId) => {
      const id = uid('a')
      const app = { id, job_id: jobId, worker_id: workerId, status: 'pending', created_at: nowISO() }
      save((prev) => ({ ...prev, applications: [app, ...prev.applications] }))
      return id
    }

    const setAppStatus = (appId, status) => {
      save((prev) => ({
        ...prev,
        applications: prev.applications.map((a) => (a.id === appId ? { ...a, status } : a)),
      }))
    }

    const setJobStatus = (jobId, status) => {
      save((prev) => ({
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, status } : j)),
      }))
    }

    const deleteJob = (jobId) => {
      save((prev) => ({ ...prev, jobs: prev.jobs.filter((j) => j.id !== jobId) }))
    }

    const addReview = ({ from_user_id, from_name, from_avatar, to_user_id, job_id, rating, comment }) => {
      const rev = { id: uid('r'), from_user_id, from_name, from_avatar, to_user_id, job_id, rating, comment, created_at: nowISO() }
      save((prev) => {
        const workers = prev.workers.map((w) => {
          if (w.id !== to_user_id) return w
          const total = w.rating * w.reviews_count + rating
          const reviews_count = w.reviews_count + 1
          return { ...w, reviews_count, rating: Math.round((total / reviews_count) * 10) / 10 }
        })
        return { ...prev, reviews: [rev, ...prev.reviews], workers }
      })
    }

    const toggleAvailability = (workerId) => {
      save((prev) => ({
        ...prev,
        workers: prev.workers.map((w) => (w.id === workerId ? { ...w, is_available: !w.is_available } : w)),
      }))
    }

    const sendMessage = (from_id, to_id, text) => {
      const msg = { id: uid('m'), from_id, to_id, text, created_at: nowISO() }
      save((prev) => ({ ...prev, messages: [...prev.messages, msg] }))
    }

    const setBlocked = (profileId, blocked) => {
      save((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === profileId ? { ...p, blocked } : p)),
      }))
    }

    const workers = db.workers.map((w) => ({ ...w, blocked: db.profiles.find((p) => p.id === w.id)?.blocked || false }))

    return {
      db,
      workers,
      currentUser,
      isWorker: currentUser?.role === 'worker',
      isEmployer: currentUser?.role === 'employer',
      isAdmin: currentUser?.role === 'admin',
      register,
      updateProfile,
      logout,
      addJob,
      applyToJob,
      setAppStatus,
      setJobStatus,
      deleteJob,
      addReview,
      toggleAvailability,
      sendMessage,
      setBlocked,
      loginAs: (id) => setCurrentId(id),
    }
  }, [db, currentId])

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export { nowISO, uid }
