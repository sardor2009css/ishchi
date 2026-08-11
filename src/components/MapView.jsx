import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function MapView({ points, center, zoom = 11, onSelect }) {
  const ref = useRef(null)
  const mapRef = useRef(null)
  const onSelectRef = useRef(onSelect)
  onSelectRef.current = onSelect

  useEffect(() => {
    if (!ref.current || mapRef.current) return
    const c = center || { lat: 41.2995, lng: 69.2401 }
    const map = L.map(ref.current, { zoomControl: false }).setView([c.lat, c.lng], zoom)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map)
    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
    }
    // mount-only
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) map.removeLayer(layer)
    })
    ;(points || []).forEach((p) => {
      const html = `<div class="map-pin ${p.kind === 'worker' ? 'worker' : 'job'}"><span><i>${p.icon || '📍'}</i></span></div>`
      const icon = L.divIcon({ className: '', html, iconSize: [36, 36], iconAnchor: [18, 36], popupAnchor: [0, -36] })
      const marker = L.marker([p.lat, p.lng], { icon }).addTo(map)
      const content = `<b>${p.title}</b><br/><span style="font-size:12px;color:#6B7280">${p.subtitle || ''}</span>`
      marker.bindPopup(content)
      marker.on('click', () => onSelectRef.current && onSelectRef.current(p))
    })
    if (points && points.length && map.getZoom() < 4) map.setZoom(11)
  }, [points])

  useEffect(() => {
    const map = mapRef.current
    if (map && center) map.setView([center.lat, center.lng], zoom)
  }, [center, zoom])

  return <div ref={ref} className="map-wrap" />
}
