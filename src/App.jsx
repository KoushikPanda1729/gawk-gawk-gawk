import { useEffect, useRef, useState } from 'react'

// ───────── EDIT THESE (no name needed) ─────────
const FROM = '' // e.g. 'Your friend' — empty hides it
const VIBES = ['Gorgeous', 'Stunning', 'Magnetic', 'Bold', 'Unstoppable']
const WISHES = [
  { icon: '🌸', t: 'Shine like sunshine', d: 'May you walk into every room like sunshine, and leave it a little brighter than you found it.' },
  { icon: '🧸', t: 'Dream without limits', d: 'May this year say yes to every dream you have been quietly carrying in your heart.' },
  { icon: '🌷', t: 'Laugh from the heart', d: 'May your days be full of laughter that reaches your eyes, and people who feel like home.' },
  { icon: '💖', t: 'Be deeply loved', d: 'May love find you in every little moment, and may you always feel how precious you are.' },
  { icon: '😘', t: 'Never dim your light', d: 'May your courage never fade, your smile stay unforgettable, and your magic keep growing.' },
  { icon: '🍫', t: 'Savour everything', d: 'May every single day taste a little sweeter, like your favourite chocolate and the cake you are about to cut.' },
]
const LETTER = [
  'Gorgeous inside, stunning outside, and impossible to ignore. 😘',
  'Thank you for every smile, every memory, and for being exactly you.',
  'Stay right here by my side through every high and every low — be my friend, always. 🤝',
  'Happy Birthday, my favourite person. This year is yours. 💋',
]
// gallery (hero uses 2, 1, 3 — duplicates skipped here); full photos, no cropping
const PHOTOS = ['/img/1.jpg', '/img/4.jpg', '/img/8.jpg', '/img/5.jpg', '/img/7.jpg', '/img/3.jpg']
const FLOWERS = ['🌸', '🧸', '💖', '🌺', '🍫', '💋', '🌷', '❤️', '😘', '🌼', '💕', '🌹', '🪷', '🌻']
const SLIDES = ['/img/2.jpg', '/img/1.jpg', '/img/3.jpg']
// ──────────────────────────────────────────────

function useInView(threshold = 0.2) {
  const ref = useRef()
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [threshold])
  return [ref, on]
}

function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const [ref, on] = useInView()
  return (
    <Tag ref={ref} className={`reveal ${on ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}

// flowers that drift with scroll + shed petals as you scroll
const SIDE = Array.from({ length: 16 }, (_, i) => ({
  e: FLOWERS[i % FLOWERS.length], left: i % 2 ? 100 - (2 + (i * 7) % 11) : 2 + (i * 7) % 11,
  base: (i * 0.137) % 1, speed: 0.25 + ((i * 13) % 10) / 20, size: 22 + ((i * 11) % 18),
}))

function ScrollBloom() {
  const layer = useRef()
  const [drops, setDrops] = useState([])
  useEffect(() => {
    const els = [...layer.current.querySelectorAll('[data-i]')]
    let last = scrollY, acc = 0, id = 0
    const onScroll = () => {
      const y = scrollY, H = innerHeight + 200
      els.forEach((el, i) => {
        const f = SIDE[i], t = (((f.base * H - y * f.speed) % H) + H) % H - 100
        el.style.transform = `translate3d(0, ${t}px, 0) rotate(${y * f.speed * 0.2}deg)`
      })
      acc += Math.abs(y - last); last = y
      if (acc > 120) {
        acc = 0
        const n = 1 + (Math.random() > 0.6 ? 1 : 0), mine = id
        const fresh = Array.from({ length: n }, (_, k) => ({ id: id++, e: FLOWERS[Math.floor(Math.random() * FLOWERS.length)], x: Math.random() * 100, s: 16 + Math.random() * 18, dur: 3.6 + Math.random() * 2, sway: (Math.random() - 0.5) * 120 }))
        setDrops((d) => [...d.slice(-26), ...fresh])
        setTimeout(() => setDrops((d) => d.filter((x) => !fresh.includes(x))), 6000)
      }
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    // always-on breeze: a petal blows across every ~1.8s
    const breeze = setInterval(() => {
      const mine = id++
      const d = { id: mine, e: FLOWERS[Math.floor(Math.random() * FLOWERS.length)], x: Math.random() * 100, s: 16 + Math.random() * 18, dur: 7 + Math.random() * 5, sway: 60 + Math.random() * 240 }
      setDrops((p) => [...p.slice(-14), d])
      setTimeout(() => setDrops((p) => p.filter((x) => x.id !== mine)), d.dur * 1000 + 200)
    }, 1800)
    return () => { removeEventListener('scroll', onScroll); clearInterval(breeze) }
  }, [])
  return (
    <div className="bloom" ref={layer} aria-hidden>
      {SIDE.map((f, i) => <span key={i} data-i={i} style={{ left: `${f.left}%`, fontSize: f.size }}>{f.e}</span>)}
      {drops.map((d) => <i key={d.id} style={{ left: `${d.x}%`, fontSize: d.s, '--sw': `${d.sway}px`, animationDuration: `${d.dur}s` }}>{d.e}</i>)}
    </div>
  )
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [opening, setOpening] = useState(false)
  const [petals, setPetals] = useState([])
  const [origin, setOrigin] = useState({ x: 0, y: 0 })
  const [slide, setSlide] = useState(0)
  const [lit, setLit] = useState(true)
  const [open, setOpen] = useState(null)
  const audio = useRef()

  const pid = useRef(0)
  const spawn = (n, x, y) => {
    setOrigin({ x, y })
    const fresh = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5
      const d = 80 + Math.random() * Math.min(innerWidth, 800) * 0.55
      return { id: pid.current++, e: FLOWERS[(i * 7 + Math.floor(Math.random() * 3)) % FLOWERS.length], dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.8 - 50, r: (Math.random() - 0.5) * 900, s: 16 + Math.random() * 26, delay: Math.random() * 0.4 }
    })
    setPetals((p) => [...p, ...fresh])
    clearTimeout(window.__pt); window.__pt = setTimeout(() => setPetals([]), 7000)
  }
  const blow = (e) => {
    if (lit) { const r = e.currentTarget.getBoundingClientRect(); spawn(30, r.left + r.width / 2, r.top + 40) }
    setLit(!lit)
  }
  const unwrap = () => {
    if (opening) return
    setOpening(true)
    audio.current?.play().catch(() => {})
    const cx = innerWidth / 2, cy = innerHeight * 0.45
    spawn(26, cx, cy)
    setTimeout(() => spawn(16, cx, cy), 700)
    setTimeout(() => setOpened(true), 1400)
  }

  useEffect(() => {
    document.body.style.overflow = opened ? '' : 'hidden'
  }, [opened])

  useEffect(() => {
    if (!opened) return
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 4500)
    return () => clearInterval(t)
  }, [opened])

  return (
    <>
      <audio ref={audio} loop preload="auto">
        <source src="/birthday.m4a" type="audio/mp4" />
        <source src="/birthday.ogg" type="audio/ogg" />
      </audio>

      {opened && <ScrollBloom />}

      {/* Gift gate */}
      <div className={`gate ${opened ? 'gone' : ''}`}>
        <button className={`gift ${opening ? 'opening' : ''}`} onClick={unwrap} aria-label="Open your surprise">
          <span className="g-eyebrow">a little surprise</span>
          <span className="sp s1">💖</span><span className="sp s2">✦</span><span className="sp s3">🧸</span><span className="sp s4">💋</span>
          <span className="halo" />
          <svg className="box" viewBox="0 0 160 160" aria-hidden>
            <defs>
              <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9a8" /><stop offset="1" stopColor="#d9a441" /></linearGradient>
              <linearGradient id="rib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7c9c" /><stop offset="1" stopColor="#d6385f" /></linearGradient>
            </defs>
            <rect x="26" y="74" width="108" height="72" rx="8" fill="url(#gold)" />
            <rect x="72" y="74" width="16" height="72" fill="url(#rib)" />
            <g className="lid">
              <rect x="18" y="52" width="124" height="28" rx="8" fill="url(#gold)" />
              <rect x="72" y="52" width="16" height="28" fill="url(#rib)" />
              <path d="M80 52 C52 14 22 34 62 52 Z" fill="url(#rib)" />
              <path d="M80 52 C108 14 138 34 98 52 Z" fill="url(#rib)" />
              <circle cx="80" cy="50" r="8" fill="#ff5c85" />
            </g>
          </svg>
          <span className="script g-title">For You</span>
          <span className="g-btn">Tap to open</span>
        </button>
      </div>

      {petals.length > 0 && (
        <div className="flowers" aria-hidden style={{ '--ox': `${origin.x}px`, '--oy': `${origin.y}px` }}>
          {petals.map((f) => (
            <span key={f.id} style={{ '--dx': `${f.dx}px`, '--dy': `${f.dy}px`, '--r': `${f.r}deg`, fontSize: f.s, animationDelay: `${f.delay}s` }}>{f.e}</span>
          ))}
        </div>
      )}

      {/* Hero */}
      <header className={`hero ${opened ? 'in' : ''}`}>
        <div className="bg">
          {SLIDES.map((s, i) => <img key={s} src={s} alt="" className={i === slide ? 'on' : ''} />)}
        </div>

        <div className="hero-grid">
          <div className="portrait">
            <div className="ring" />
            <div className="arch">
              {SLIDES.map((s, i) => <img key={s} src={s} alt="Birthday girl" className={i === slide ? 'on' : ''} />)}
            </div>
            <span className="stk k1">🧸</span><span className="stk k2">💋</span><span className="stk k3">💖</span><span className="stk k4">🍫</span>
            <div className="dots">
              {SLIDES.map((s, i) => <button key={s} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} aria-label={`Photo ${i + 1}`} />)}
            </div>
          </div>

          <div className="hero-txt">
            <p className="eyebrow">today is all about you</p>
            <h1 className="script">Happy<br />Birthday</h1>
            <div className="rule"><i /><span>✦</span><i /></div>
            <p className="sub">to a gorgeous, stunning lady</p>
            <p className="line">Another year of you — and the world is brighter for it.</p>
            <p className="vibes">{VIBES.map((v) => <span key={v}>{v}</span>)}</p>
            <a href="#wishes" className="cta">Open your wishes ↓</a>
          </div>
        </div>
      </header>

      {/* Wishes */}
      <section id="wishes" className="sec">
        <Reveal as="h2" className="kicker">Wishes just for you</Reveal>
        <Reveal className="garland">🧸 💖 🌸 🍫 🌷 💋 🌼 💖 🧸</Reveal>
        <div className="wish-list">
          {WISHES.map((w, i) => (
            <Reveal key={w.t} delay={i * 140} className={`wish w${i % 4}`}>
              <b className="fl">{w.icon}</b>
              <h3>{w.t}</h3>
              <p>{w.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Gallery */}
      <section className="sec">
        <Reveal as="h2" className="kicker">Moments of you</Reveal>
        <Reveal className="garland">💖 🧸 💋 🧸 💖</Reveal>
        <div className="masonry">
          {PHOTOS.map((p, i) => (
            <Reveal key={p} delay={(i % 2) * 120} className="tile">
              <button onClick={() => setOpen(p)}><img src={p} alt="" loading="lazy" /></button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Friendship */}
      <section className="sec friends">
        <Reveal as="h2" className="kicker">Best friends 🧸💖</Reveal>
        <Reveal>
          <svg className="rings" viewBox="0 0 120 60" aria-hidden>
            <circle cx="46" cy="30" r="22" /><circle cx="74" cy="30" r="22" />
          </svg>
        </Reveal>
        <Reveal className="duo">
          <div className="photo">
            <img src="/img/6.jpg" alt="Two friends" loading="lazy" onClick={() => setOpen('/img/6.jpg')} />
            <span className="lbl l-c">Jaw Circle</span>
            <span className="lbl l-j">Jaw Line</span>
            <span className="shake" aria-label="friendship">🤝</span>
          </div>
          <span className="tag t-a">👯‍♀️ partners in crime</span>
          <span className="tag t-b">💞 friends forever</span>
        </Reveal>
        <Reveal className="divider"><i /><span>🧸 🫶 💖</span><i /></Reveal>
        <Reveal as="p" className="fr-text">Friends like you are rare.<br />Thank you for being my person — today and always.</Reveal>
      </section>

      {/* Cake */}
      <section className="sec cake-sec">
        <Reveal as="h2" className="kicker">Make a wish</Reveal>
        <Reveal className="garland">🍫 🧸 💖 🧸 🍫</Reveal>
        <Reveal>
          <button className="cake" onClick={blow} aria-label="Blow the candles">
            <svg viewBox="0 0 280 260" aria-hidden>
              <defs>
                <linearGradient id="pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb3c9" /><stop offset="1" stopColor="#f2799f" /></linearGradient>
                <linearGradient id="pc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe0b8" /><stop offset="1" stopColor="#f6b27a" /></linearGradient>
              </defs>
              <ellipse cx="140" cy="236" rx="128" ry="14" fill="#fff" opacity=".92" />
              {/* bottom tier */}
              <rect x="34" y="150" width="212" height="84" rx="14" fill="url(#pk)" />
              <path d="M34 164 q0-14 14-14 h184 q14 0 14 14 v6 q-12 14-22 0 q-10 20-22 0 q-10 18-22 0 q-10 20-22 0 q-10 18-22 0 q-10 20-22 0 q-10 18-22 0 q-10 20-22 0 q-10 14-22 0z" fill="#fff" />
              {/* top tier */}
              <rect x="74" y="92" width="132" height="62" rx="12" fill="url(#pc)" />
              <path d="M74 104 q0-12 12-12 h108 q12 0 12 12 v4 q-9 12-18 0 q-9 16-18 0 q-9 14-18 0 q-9 16-18 0 q-9 14-18 0 q-9 12-18 0z" fill="#fff" />
              {/* sprinkles */}
              {[[60,190,'#fff4b3',20],[96,208,'#b3e5ff',-30],[140,196,'#fff',50],[180,212,'#e6d4ff',10],[212,192,'#fff4b3',-40],[118,126,'#ff8fb1',30],[160,134,'#b3e5ff',-20],[186,122,'#fff',60]].map(([x, y, f, r], i) => (
                <rect key={i} x={x} y={y} width="12" height="4" rx="2" fill={f} transform={`rotate(${r} ${x} ${y})`} />
              ))}
              {/* tiny flowers on the cake */}
              {[[52,152],[228,152],[84,92],[196,92]].map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y})`}>
                  {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos(a * Math.PI / 180) * 6} cy={Math.sin(a * Math.PI / 180) * 6} r="5" fill="#fff" />)}
                  <circle r="3.5" fill="#f7d58b" />
                </g>
              ))}
              {/* candles */}
              {[104, 140, 176].map((x, i) => (
                <g key={x}>
                  <rect x={x - 4} y="58" width="8" height="36" rx="3" fill="#fff" />
                  <path d={`M${x - 4} 66 l8 -4 M${x - 4} 76 l8 -4 M${x - 4} 86 l8 -4`} stroke="#ff8fb1" strokeWidth="3" />
                  <ellipse className={`flame ${lit ? '' : 'off'}`} style={{ animationDelay: `${i * .08}s` }} cx={x} cy="46" rx="6" ry="11" fill="url(#fl)" />
                  <g className={`smoke ${lit ? '' : 'on'}`}><circle cx={x} cy="50" r="3" /><circle cx={x + 3} cy="38" r="4" /><circle cx={x - 2} cy="24" r="5" /></g>
                </g>
              ))}
              <radialGradient id="fl"><stop offset=".2" stopColor="#fff6c8" /><stop offset="1" stopColor="#ffb300" /></radialGradient>
            </svg>
          </button>
          {lit
            ? <p className="wishline">close your eyes, make a wish… <br />then tap to blow the candles 🕯️</p>
            : <p className="wishline done"><span className="pf">Wish sent to the universe ✨</span><br />tap again to relight</p>}
        </Reveal>
      </section>

      {/* Letter */}
      <section className="sec letter">
        <Reveal className="paper">
          <span className="tape tl" /><span className="tape tr" />
          <p className="script dear">Dear You,</p>
          {LETTER.map((l, i) => <p key={l} className="ln" style={{ transitionDelay: `${400 + i * 350}ms` }}>{l}</p>)}
          <p className="script from ln" style={{ transitionDelay: `${400 + LETTER.length * 350}ms` }}>
            {FROM ? `— ${FROM}` : 'Yours, always 💌'}
          </p>
          <span className="kiss k-a">💋</span>
          <span className="kiss k-b">💋</span>
          <span className="kiss k-c">😘</span>
          <span className="seal">🤝</span>
        </Reveal>
        <Reveal className="forever" delay={200}>
          <span>🧸</span><b className="script">Friends Always</b><span>💖</span>
        </Reveal>
      </section>

      {open && (
        <div className="lightbox" onClick={() => setOpen(null)}>
          <img src={open} alt="" />
          <span>✕</span>
        </div>
      )}

    </>
  )
}
