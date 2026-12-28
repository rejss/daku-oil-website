import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function StationMap({ locations, selected, onSelect, label, href }) {
  const box = useRef(null), map = useRef(null), markers = useRef([])

  useEffect(() => {
    const m = map.current = L.map(box.current, { scrollWheelZoom: false })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin',
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m)
    markers.current = locations.map((l, n) => L.marker([l.lat, l.lng], {
      title: l.name, alt: l.name,
      icon: L.divIcon({ className: 'pin', html: `<span>${n + 1}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] })
    }).addTo(m).on('click', () => onSelect(n)))
    m.fitBounds(locations.map(l => [l.lat, l.lng]), { padding: [30, 30] })
    return () => m.remove()
  }, [])

  useEffect(() => {
    const m = map.current
    markers.current.forEach((mk, n) => {
      mk.getElement()?.classList.toggle('on', n === selected)
      mk.setZIndexOffset(n === selected ? 1000 : 0)
      const l = locations[n]
      mk.unbindPopup().bindPopup(`<strong>${l.name}</strong><br><a href="${href(l)}" target="_blank" rel="noreferrer">${label}</a>`, { offset: [0, -8] })
    })
    if (selected === null) { m.closePopup(); m.fitBounds(locations.map(l => [l.lat, l.lng]), { padding: [30, 30] }) }
    else { m.setView([locations[selected].lat, locations[selected].lng], 16, { animate: false }); markers.current[selected].openPopup() }
  }, [selected, label])

  return <div ref={box} className="leaflet" />
}
