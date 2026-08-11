import { CATEGORIES, REGIONS } from './data/constants.js'

export const fmtPrice = (n) => {
  if (!n) return "Kelishiladi"
  return new Intl.NumberFormat('uz-UZ').format(n) + " so'm"
}

export const fmtShortPrice = (n) => {
  if (!n) return "Kelishiladi"
  if (n >= 1000000) return (n / 1000000).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' mln'
  if (n >= 1000) return (n / 1000).toLocaleString('ru-RU', { maximumFractionDigits: 0 }) + ' ming'
  return String(n)
}

export const categoryName = (id) => CATEGORIES.find((c) => c.id === id)?.name || 'Ish'
export const categoryById = (id) => CATEGORIES.find((c) => c.id === id)
export const categoriesOf = (ids) => (ids || []).map(categoryName).join(', ')

export const cityCoords = (region) => REGIONS[region] || { lat: 41.2995, lng: 69.2401 }

export const fmtDate = (iso) => {
  if (!iso) return ''
  const date = new Date(iso)
  const today = new Date()
  const tomorrow = new Date(); tomorrow.setDate(today.getDate() + 1)
  const fmt = new Intl.DateTimeFormat('uz-UZ', { day: 'numeric', month: 'long' }).format(date)
  if (date.toDateString() === today.toDateString()) return 'Bugun'
  if (date.toDateString() === tomorrow.toDateString()) return 'Ertaga'
  return fmt
}

export const fmtAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'hozirgina'
  if (mins < 60) return mins + ' daqiqa oldin'
  const hours = Math.floor(mins / 60)
  if (hours < 24) return hours + ' soat oldin'
  const days = Math.floor(hours / 24)
  if (days < 30) return days + ' kun oldin'
  return new Date(iso).toLocaleDateString('uz-UZ')
}

export const statusLabel = {
  open: 'Ochiq',
  in_progress: 'Jarayonda',
  closed: 'Yopilgan',
  pending: 'Kutilmoqda',
  accepted: 'Qabul qilindi',
  rejected: 'Rad etildi',
  completed: 'Bajarildi',
}

export const phoneHref = (phone) => 'tel:' + phone.replace(/[^+\d]/g, '')
export const tgHref = (username) => 'https://t.me/' + username.replace('@', '')

export const initials = (name) =>
  (name || '').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
