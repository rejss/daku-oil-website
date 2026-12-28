import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, NavLink, Link, useLocation } from 'react-router-dom'
import { t, phones, locations } from './data'
import StationMap from './StationMap'
import './style.css'

const load = k => { try { return localStorage.getItem(k) } catch { return null } }
const save = (k, v) => { try { localStorage.setItem(k, v) } catch {} }
const directions = l => `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}&destination_place_id=${l.placeId}`

const About = ({ c }) => <>
  <section className="band"><div className="wrap">
    <div className="split about">
      <div><h2>{c.about}</h2>{c.aboutText.map(p => <p key={p}>{p}</p>)}
        <dl className="stats">{[locations.length, 24, 2].map((n, i) => <div key={c.stats[i]}><dt>{c.stats[i]}</dt><dd>{n}</dd></div>)}</dl></div>
      <img src="./pump.png" alt="Pompë karburanti Daku Oil / Daku Oil fuel pump" />
    </div>
    <h2>{c.values}</h2>
    <ul className="values">{c.valueItems.map(([n, d]) => <li key={n}><h3>{n}</h3><p>{d}</p></li>)}</ul>
  </div></section>
  <section className="quality"><div className="wrap split">
    <div><h2>{c.quality}</h2><p>{c.qualityIntro}</p>
      <figure><img src="./night.png" alt="Pikë karburanti Daku Oil natën / Daku Oil station at night" /><figcaption>{c.motto}</figcaption></figure></div>
    <div><ul className="fuels">{c.fuels.map(([tag, n, d]) => <li key={n}><span aria-hidden="true">{tag}</span><div><h3>{n}</h3><p>{d}</p></div></li>)}</ul>
      <p className="note">{c.qualityNote}</p></div>
  </div></section></>

// One icon per service, in the same order as c.items in data.js
const icons = [
  'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z',
  'M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M6 7h6v4H6zM14 12h2a2 2 0 0 1 2 2v3a1.500 1.500 0 0 0 3 0V8l-3-3',
  'M9 6h6a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3zM9 6V3h6v3M6 11h12M6 16h12',
  'M3 4h2l2.500 11h10l2.500-8H6M9 20h.010M17 20h.010',
  'M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h2a2.500 2.500 0 0 1 0 5h-2M8 3v3M12 3v3',
]

const Services = ({ c }) => <section className="wrap"><h2>{c.services}</h2>
  <ul className="services">{c.items.map(([n, d], i) => <li key={n}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[i]} /></svg><h3>{n}</h3><p>{d}</p></li>)}</ul><p className="services-note">{c.note}</p></section>

const Home = ({ c }) => <>
  <section className="hero"><div className="wrap"><h1>{c.hero}</h1><p>{c.sub}</p><Link className="btn" to="/locations">{c.find}</Link></div></section>
  <Services c={c} />
  <About c={c} /></>

function Locations({ c, consent }) {
  const [i, setI] = useState(null), [show, setShow] = useState(false)
  return <section className="wrap"><h1>{c.locations}</h1><div className="locator">
    <div><ol className="places">{locations.map((x, n) => <li key={x.name}>
      <button aria-pressed={n === i} onClick={() => { setI(n); setShow(true) }}><span>{n + 1}</span>{x.name}</button>
      <a href={directions(x)} target="_blank" rel="noreferrer">{c.directions}</a></li>)}</ol>
      {i !== null && <button className="lang" onClick={() => setI(null)}>{c.allStations}</button>}</div>
    <div className="map">{consent === 'yes' || show
      ? <StationMap locations={locations} selected={i} onSelect={setI} label={c.directions} href={directions} />
      : <button className="btn" onClick={() => setShow(true)}>{c.showMap}</button>}</div>
  </div></section>
}

const Contact = ({ c }) => <section className="wrap split"><div><h1>{c.contact}</h1>
  <h3>{c.address}</h3><p>Rruga Elez Isufi, Tiranë</p><h3>{c.phone}</h3>
  {phones.map(p => <p key={p}><a className="btn" href={'tel:+355' + p.replace(/\s/g, '').slice(1)}>{p}</a></p>)}
  <Link to="/locations">{c.find}</Link></div><img src="./station.png" alt="Pikë karburanti Daku Oil / Daku Oil station" /></section>

const Text = ({ title, body }) => <section className="wrap prose"><h1>{title}</h1><p>{body}</p></section>

function Top() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0) }, [pathname]); return null }

// Scroll animations: reveal items as they appear and count the stats up
function Anim() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return
    const count = el => {
      const end = +el.textContent, start = performance.now()
      const step = now => { const k = Math.max(0, Math.min((now - start) / 1400, 1)); el.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step) }
      requestAnimationFrame(step)
    }
    const io = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return
      io.unobserve(target); target.classList.add('in')
      if (target.matches('.stats dd')) count(target)
    }), { threshold: 0.25 })
    document.querySelectorAll('.services li, .values li, .fuels li, .stats dd, .about > img, .quality figure').forEach(el => {
      el.classList.add('rv')
      el.style.setProperty('--d', [...el.parentNode.children].indexOf(el) % 4 * 0.12 + 's')
      io.observe(el)
    })
    return () => io.disconnect()
  }, [pathname])
  return null
}

function App() {
  const [lang, setLang] = useState(load('lang') || 'sq')
  const [consent, setConsent] = useState(load('consent'))
  const c = t[lang]
  useEffect(() => { document.documentElement.lang = lang; save('lang', lang) }, [lang])
  const choose = v => { setConsent(v); save('consent', v) }
  return <HashRouter><Top /><Anim />
    <header><div className="wrap bar"><Link to="/"><img src="./logo.png" alt="Daku Oil" /></Link>
      <nav>{[['/', c.home], ['/services', c.services], ['/locations', c.locations], ['/contact', c.contact]].map(([to, n]) => <NavLink key={to} to={to} end>{n}</NavLink>)}</nav>
      <button className="lang" onClick={() => setLang(lang === 'sq' ? 'en' : 'sq')}>{lang === 'sq' ? 'English' : 'Shqip'}</button></div></header>
    <main><Routes>
      <Route path="/" element={<Home c={c} />} />
      <Route path="/services" element={<Services c={c} />} />
      <Route path="/locations" element={<Locations c={c} consent={consent} />} />
      <Route path="/contact" element={<Contact c={c} />} />
      <Route path="/privacy" element={<Text title={c.privacy} body={c.privacyText} />} />
      <Route path="/cookies" element={<Text title={c.cookies} body={c.cookiesText} />} />
      <Route path="*" element={<Home c={c} />} />
    </Routes></main>
    <footer><div className="wrap bar"><span>© {new Date().getFullYear()} Daku Oil</span><Link to="/privacy">{c.privacy}</Link><Link to="/cookies">{c.cookies}</Link>
      <button className="lang" onClick={() => choose(null)}>Cookie ⚙</button></div></footer>
    {!consent && <div className="banner" role="region" aria-label="Cookies"><span>{c.banner} <Link to="/cookies">Cookies</Link></span>
      <button className="btn" onClick={() => choose('yes')}>{c.yes}</button><button className="btn" onClick={() => choose('no')}>{c.no}</button></div>}
  </HashRouter>
}
createRoot(document.getElementById('root')).render(<App />)