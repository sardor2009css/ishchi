const img = (id, w = 600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`

export const HERO_IMG = img('1541888946425-d81bb19240f5', 1400)
export const CTA_IMG = img('1521791136064-7986c2920216', 1400)

export const CATEGORIES = [
  { id: 1, name: 'Quruvchi', icon: '🧱', color: '#FFE0D0', count: 128, image: img('1504307651254-35680f356dfd', 400) },
  { id: 2, name: 'Elektrik', icon: '⚡', color: '#FFF3C4', count: 64, image: img('1621905251918-48416bd8575a', 400) },
  { id: 3, name: 'Santexnik', icon: '🔧', color: '#D3F0FF', count: 52, image: img('1607472586893-edb57bdc0e39', 400) },
  { id: 4, name: "Bo'yoqchi", icon: '🎨', color: '#FFE1EF', count: 47, image: img('1562259949-e8e7689d7828', 400) },
  { id: 5, name: 'Haydovchi', icon: '🚚', color: '#E2E7FF', count: 89, image: img('1503376780353-7e6692767b70', 400) },
  { id: 6, name: 'Yuk tashuvchi', icon: '📦', color: '#E5F6E3', count: 73, image: img('1600880292203-757bb62b4baf', 400) },
  { id: 7, name: "Bog'bon", icon: '🌱', color: '#DFF5E6', count: 35, image: img('1416879595882-3373a0480b5b', 400) },
  { id: 8, name: 'Tozalovchi', icon: '🧹', color: '#E6EDF5', count: 41, image: img('1581578731548-c64695cc6952', 400) },
  { id: 9, name: 'Payvandchi', icon: '🔥', color: '#FFE5D6', count: 28, image: img('1504328345606-18bbc8c9d7d1', 400) },
  { id: 10, name: 'Oshpaz', icon: '👨‍🍳', color: '#FFF1D6', count: 33, image: img('1577219491135-ce391730fb2c', 400) },
  { id: 11, name: 'Yordamchi', icon: '💪', color: '#FFE8E8', count: 156, image: img('1581092160562-40aa08e78837', 400) },
  { id: 12, name: 'Uy xizmati', icon: '🏠', color: '#E8F0FF', count: 61, image: img('1556911220-bff31c812dba', 400) },
]

export const REGIONS = {
  'Toshkent shahri': { lat: 41.2995, lng: 69.2401 },
  'Toshkent viloyati': { lat: 41.15, lng: 69.35 },
  'Samarqand': { lat: 39.6542, lng: 66.9597 },
  'Buxoro': { lat: 39.767, lng: 64.4213 },
  'Andijon': { lat: 40.782, lng: 72.344 },
  "Farg'ona": { lat: 40.383, lng: 71.786 },
  'Namangan': { lat: 41.0, lng: 71.67 },
  'Qarshi': { lat: 38.86, lng: 65.8 },
  'Nukus': { lat: 42.4628, lng: 59.61 },
  'Urganch': { lat: 41.55, lng: 60.63 },
  'Jizzax': { lat: 40.1, lng: 67.84 },
  'Guliston': { lat: 40.49, lng: 68.77 },
  'Termiz': { lat: 37.22, lng: 67.28 },
  'Navoiy': { lat: 40.11, lng: 65.36 },
}

export const DISTRICTS = [
  'Yunusobod', 'Chilonzor', "Mirzo Ulug'bek", 'Shayxontohur',
  'Yakkasaroy', 'Mirobod', 'Sergeli', 'Olmazor',
]

export const WORKER_IMG = {
  builder: img('1504307651254-35680f356dfd'),
  electrician: img('1621905251918-48416bd8575a'),
  plumber: img('1607472586893-edb57bdc0e39'),
  painter: img('1562259949-e8e7689d7828'),
  driver: img('1503376780353-7e6692767b70'),
  loader: img('1600880292203-757bb62b4baf'),
  gardener: img('1416879595882-3373a0480b5b'),
  cleaner: img('1581578731548-c64695cc6952'),
  welder: img('1504328345606-18bbc8c9d7d1'),
  chef: img('1577219491135-ce391730fb2c'),
}

export const AVATARS = {
  m1: img('1507003211169-0a1dd7228f2d', 200),
  m2: img('1500648767791-00dcc994a43e', 200),
  m3: img('1506794778202-cad84cf45f1d', 200),
  m4: img('1472099645785-5658abf4ff4e', 200),
  m5: img('1519085360753-af0119f7cbe7', 200),
  m6: img('1560250097-0b93528c311a', 200),
  m7: img('1570295999919-56ceb5ecca61', 200),
  w1: img('1494790108377-be9c29b29330', 200),
  w2: img('1438761681033-6461ffad8d80', 200),
  w3: img('1544005313-94ddf0286df2', 200),
  w4: img('1508214751196-bcfd4ca60f91', 200),
}

export const d = (n) => new Date(Date.now() - n * 864e5).toISOString()
export const F = (n) => new Date(Date.now() + n * 864e5).toISOString()
