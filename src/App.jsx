import { useCallback, useEffect, useRef, useState } from 'react'
import './App.css'

/* ─────────────────────────────  dados  ───────────────────────────── */

const PARTY_DATE = new Date('2026-08-18T19:00:00-04:00')
const PALETTE = ['#2F5FD7', '#E84B3C', '#F5B83D', '#F07F2E', '#2FA36B', '#7A4FD0', '#E86FA4']
const WHATS_URL =
  'https://wa.me/559581077772?text=' +
  encodeURIComponent('Olá! Confirmo minha presença no aniversário de 11 anos do Miguel! 🎉🎨')
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('Station Pizza Burger, Rua Alferes Paulo Saldanha, 1161')

const reducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ─────────────────────────────  confetes  ───────────────────────────── */

function fireConfetti(detail) {
  window.dispatchEvent(new CustomEvent('confetti', { detail }))
}

function ConfettiLayer() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let pieces = []
    let raf = 0
    let running = false

    const resize = () => {
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
    }
    resize()
    window.addEventListener('resize', resize)

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pieces = pieces.filter((p) => p.life < p.ttl && p.y < canvas.height + 60)
      for (const p of pieces) {
        p.life++
        p.wobble += 0.09
        p.vy += 0.16 * dpr
        p.vx *= 0.99
        p.vy *= 0.995
        p.x += p.vx + Math.cos(p.wobble) * 0.7 * dpr
        p.y += p.vy
        p.rot += p.vr
        const fade = p.life > p.ttl - 34 ? (p.ttl - p.life) / 34 : 1
        ctx.globalAlpha = Math.max(fade, 0)
        ctx.fillStyle = p.color
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        if (p.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(0, 0, p.w / 2, 0, 7)
          ctx.fill()
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, Math.max(2, Math.abs(Math.sin(p.wobble)) * p.h))
        }
        ctx.restore()
      }
      ctx.globalAlpha = 1
      if (pieces.length) {
        raf = requestAnimationFrame(tick)
      } else {
        running = false
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }

    const spawn = (x, y, count, spread = 1.7) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * spread
        const speed = 6 + Math.random() * 13
        pieces.push({
          x: x * dpr,
          y: y * dpr,
          vx: Math.cos(angle) * speed * dpr,
          vy: Math.sin(angle) * speed * dpr,
          w: (5 + Math.random() * 7) * dpr,
          h: (8 + Math.random() * 10) * dpr,
          color: PALETTE[(Math.random() * PALETTE.length) | 0],
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.3,
          shape: Math.random() < 0.3 ? 'circle' : 'rect',
          life: 0,
          ttl: 150 + Math.random() * 90,
          wobble: Math.random() * Math.PI * 2,
        })
      }
      if (!running) {
        running = true
        raf = requestAnimationFrame(tick)
      }
    }

    const onFire = (e) => {
      const d = e.detail || {}
      spawn(
        d.x ?? window.innerWidth / 2,
        d.y ?? window.innerHeight * 0.35,
        d.count ?? 130,
        d.spread
      )
    }
    window.addEventListener('confetti', onFire)

    let t1
    if (!reducedMotion()) {
      t1 = setTimeout(() => {
        spawn(window.innerWidth * 0.3, window.innerHeight * 0.45, 90, 2.2)
        spawn(window.innerWidth * 0.7, window.innerHeight * 0.45, 90, 2.2)
      }, 650)
    }

    return () => {
      window.removeEventListener('confetti', onFire)
      window.removeEventListener('resize', resize)
      clearTimeout(t1)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} className="confetti-canvas" aria-hidden="true" />
}

/* ─────────────────────────  som (pop sutil)  ───────────────────────── */

function pop() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    pop.ctx = pop.ctx || new Ctx()
    const ctx = pop.ctx
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(780, ctx.currentTime)
    o.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.16)
    g.gain.setValueAtTime(0.09, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)
    o.connect(g)
    g.connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.22)
  } catch {
    /* sem som, sem drama */
  }
}

/* ─────────────────────────────  hooks  ───────────────────────────── */

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function useParallax() {
  useEffect(() => {
    if (reducedMotion()) return
    const els = Array.from(document.querySelectorAll('[data-speed]'))
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        const y = window.scrollY
        for (const el of els) {
          el.style.transform = `translate3d(0, ${(y * parseFloat(el.dataset.speed)).toFixed(1)}px, 0)`
        }
        raf = 0
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])
}

function useRipple() {
  return useCallback((e) => {
    const btn = e.currentTarget
    const rect = btn.getBoundingClientRect()
    const span = document.createElement('span')
    const size = Math.max(rect.width, rect.height) * 2.2
    span.className = 'ripple'
    span.style.width = span.style.height = `${size}px`
    span.style.left = `${e.clientX - rect.left - size / 2}px`
    span.style.top = `${e.clientY - rect.top - size / 2}px`
    btn.appendChild(span)
    setTimeout(() => span.remove(), 700)
  }, [])
}

function useCountdown(target) {
  const calc = () => {
    const diff = Math.max(0, target.getTime() - Date.now())
    return {
      done: diff === 0,
      days: Math.floor(diff / 86400000),
      hours: Math.floor(diff / 3600000) % 24,
      minutes: Math.floor(diff / 60000) % 60,
      seconds: Math.floor(diff / 1000) % 60,
    }
  }
  const [t, setT] = useState(calc)
  useEffect(() => {
    const id = setInterval(() => setT(calc), 1000)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return t
}

/* ─────────────────────────────  doodles  ───────────────────────────── */

const Sparkle = (props) => (
  <svg viewBox="0 0 24 24" fill="none" {...props}>
    <path
      d="M12 2C13 8 16 11 22 12C16 13 13 16 12 22C11 16 8 13 2 12C8 11 11 8 12 2Z"
      fill="currentColor"
    />
  </svg>
)

const Squiggle = (props) => (
  <svg viewBox="0 0 120 20" fill="none" {...props}>
    <path
      className="draw"
      pathLength="1"
      d="M4 12 C 14 2, 24 2, 32 11 S 50 20, 60 11 S 78 2, 88 11 S 108 18, 116 8"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
)

const Spiral = (props) => (
  <svg viewBox="0 0 24 24" fill="none" {...props}>
    <path
      className="draw"
      pathLength="1"
      d="M12.5 11.5a1.6 1.6 0 1 0-2 1.8 3.6 3.6 0 1 0 3.9-4.2 6 6 0 1 0-5.6 7.6 8.6 8.6 0 1 0 9-10.4"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
)

const Heart = (props) => (
  <svg viewBox="0 0 24 24" fill="none" {...props}>
    <path
      d="M12 20C5 14 3 9 6.5 6.2C9 4.3 11.4 5.6 12 7.5C12.6 5.6 15 4.3 17.5 6.2C21 9 19 14 12 20Z"
      fill="currentColor"
    />
  </svg>
)

const Pencil = (props) => (
  <svg viewBox="0 0 24 24" fill="none" {...props}>
    <path
      d="M4 20l2.2-6L16.8 3.4a2.2 2.2 0 0 1 3.1 3.1L9.3 17.1 4 20Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    <path d="M14.8 5.4l3.1 3.1M6.2 14l3.1 3.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)

const Brush = (props) => (
  <svg viewBox="0 0 24 24" fill="none" {...props}>
    <path
      d="M21 3c-4.4 1.3-8.8 4.8-11.4 8.4l3 3C16.2 11.8 19.7 7.4 21 3Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path
      d="M8.4 13.2c-2.2.4-3.3 1.8-3.6 4.1-.1 1.3-1 2-2 2.4 1.6 1.2 5 1.4 6.6-.7.9-1.2 1-2.8.6-3.9l-1.6-1.9Z"
      fill="currentColor"
    />
  </svg>
)

const CurvedArrow = (props) => (
  <svg viewBox="0 0 40 40" fill="none" {...props}>
    <path
      className="draw"
      pathLength="1"
      d="M6 5c14 2 22 12 23 27M29 32l-6-5m6 5 4-7"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const Splat = (props) => (
  <svg viewBox="0 0 100 100" fill="currentColor" {...props}>
    <path d="M50 8c8 0 11 7 17 9s14-2 18 5-2 12 0 19 8 9 5 17-11 5-16 10-4 14-13 15-11-6-19-7-15 5-21-2 1-13-2-20S8 42 11 34s12-5 17-11 3-13 12-14c4-.5 6-1 10-1Z" />
    <circle cx="88" cy="26" r="4" />
    <circle cx="12" cy="70" r="3.4" />
    <circle cx="80" cy="84" r="3" />
  </svg>
)

const Drip = (props) => (
  <svg viewBox="0 0 100 34" preserveAspectRatio="none" fill="currentColor" {...props}>
    <path d="M0 0h100v7c-4 0-5 8-9 8s-3-8-9-8-5 16-11 16-4-16-12-16-6 10-12 10-4-10-12-10-5 13-10 13-4-13-13-13-5 6-12 6V0Z" />
  </svg>
)

const Pizza = (props) => (
  <svg viewBox="0 0 24 24" fill="none" {...props}>
    <path
      d="M12 21 3.6 6.2C8.8 3.3 15.2 3.3 20.4 6.2L12 21Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M5 7.6c4.4-2.2 9.6-2.2 14 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="10" cy="11" r="1.4" fill="currentColor" />
    <circle cx="14.4" cy="12.6" r="1.3" fill="currentColor" />
    <circle cx="11.6" cy="15.8" r="1.2" fill="currentColor" />
  </svg>
)

/* ─────────────────────────  peças de layout  ───────────────────────── */

function FloatingDoodles() {
  return (
    <div className="floaters" aria-hidden="true">
      <span className="px" data-speed="-0.06" style={{ top: '12%', left: '5%' }}>
        <Sparkle className="doodle f-y float s16" />
      </span>
      <span className="px" data-speed="-0.11" style={{ top: '20%', right: '7%' }}>
        <Spiral className="doodle f-p float-r s26" />
      </span>
      <span className="px" data-speed="-0.05" style={{ top: '45%', left: '3%' }}>
        <Brush className="doodle f-b float s28 spin-slow" />
      </span>
      <span className="px" data-speed="-0.09" style={{ top: '58%', right: '4%' }}>
        <Pencil className="doodle f-g float-r s24" />
      </span>
      <span className="px" data-speed="-0.13" style={{ top: '72%', left: '7%' }}>
        <Heart className="doodle f-r float s16" />
      </span>
      <span className="px" data-speed="-0.07" style={{ top: '86%', right: '9%' }}>
        <Sparkle className="doodle f-o float s20" />
      </span>
    </div>
  )
}

function Hero({ onRipple }) {
  return (
    <header className="hero">
      <div className="hero-bg" aria-hidden="true">
        <div className="blob blob-1 px" data-speed="0.08" />
        <div className="blob blob-2 px" data-speed="0.12" />
        <div className="blob blob-3 px" data-speed="0.05" />
        <Splat className="splat splat-1 px" data-speed="0.1" />
        <Splat className="splat splat-2 px" data-speed="0.16" />
      </div>

      <div className="hero-inner">
        <span className="tape-pill pop-in" style={{ '--d': '.15s' }}>
          🎨 18 de agosto · 19h
        </span>

        <p className="hand invite-line pop-in" style={{ '--d': '.3s' }}>
          Você foi convidado!
          <Squiggle className="invite-squiggle in" />
        </p>

        <h1 className="hero-title pop-in" style={{ '--d': '.45s' }}>
          <span className="t-eyebrow">aniversário de</span>
          <span className="t-name">
            Miguel
            <Sparkle className="t-spark t-spark-1" aria-hidden="true" />
            <Sparkle className="t-spark t-spark-2" aria-hidden="true" />
          </span>
          <span className="t-age">
            <span className="num-splat">
              <Splat className="num-splat-bg" aria-hidden="true" />
              <b>11</b>
            </span>
            <em>anos</em>
          </span>
        </h1>

        <figure className="polaroid pop-in" style={{ '--d': '.65s' }}>
          <Splat className="polaroid-splat ps-1" aria-hidden="true" />
          <Splat className="polaroid-splat ps-2" aria-hidden="true" />
          <span className="tape tape-l" aria-hidden="true" />
          <span className="tape tape-r" aria-hidden="true" />
          <div className="photo-wrap">
            <img src="/miguel-hero.jpg" alt="Miguel sorrindo e fazendo joinha" fetchPriority="high" />
          </div>
          <figcaption className="hand">o artista em pessoa ✏️</figcaption>
          <span className="arrow-note hand" aria-hidden="true">
            é ele!
            <CurvedArrow className="arrow-svg in" />
          </span>
        </figure>

        <a
          className="btn btn-hero pop-in"
          style={{ '--d': '.85s' }}
          href="#confirmar"
          onPointerDown={onRipple}
        >
          <span className="btn-emoji" aria-hidden="true">🎉</span>
          Confirmar Presença
        </a>

        <div className="scroll-hint pop-in" style={{ '--d': '1.1s' }} aria-hidden="true">
          <span className="hand">desliza pra ver mais</span>
          <svg viewBox="0 0 24 24" fill="none" className="chevrons">
            <path d="M5 7l7 6 7-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 13l7 6 7-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </header>
  )
}

function Marquee() {
  const items = ['miguel faz 11', '🎨 muita arte', '🍕 pizza', '✏️ desenhos', '🎉 diversão', '✨ 18 de agosto']
  const row = items.map((it, i) => (
    <span className="mq-item" key={i}>
      {it}
      <Sparkle className="mq-star" aria-hidden="true" />
    </span>
  ))
  return (
    <div className="marquee" aria-hidden="true">
      <div className="mq-track">
        <div className="mq-row">{row}</div>
        <div className="mq-row">{row}</div>
      </div>
    </div>
  )
}

function Countdown() {
  const t = useCountdown(PARTY_DATE)
  const cards = [
    { label: 'dias', value: t.days, cls: 'cc-blue' },
    { label: 'horas', value: t.hours, cls: 'cc-red' },
    { label: 'min', value: t.minutes, cls: 'cc-yellow' },
    { label: 'seg', value: t.seconds, cls: 'cc-purple' },
  ]
  return (
    <section className="section countdown" id="contagem">
      <p className="hand sec-kicker reveal">falta pouquinho…</p>
      <h2 className="sec-title reveal">
        Contagem <span className="paint-underline">regressiva</span>
      </h2>

      {t.done ? (
        <p className="count-done reveal">É hoje! 🎉 Nos vemos às 19h!</p>
      ) : (
        <div className="count-grid">
          {cards.map((c, i) => (
            <div className={`count-card reveal ${c.cls}`} style={{ '--d': `${i * 90}ms` }} key={c.label}>
              <Drip className="drip" aria-hidden="true" />
              <div className="count-num" key={c.value}>
                {String(c.value).padStart(2, '0')}
              </div>
              <div className="count-label">{c.label}</div>
            </div>
          ))}
        </div>
      )}

      <p className="count-date reveal">
        <span className="hand">marca aí 👉</span> terça-feira, 18 de agosto · 19h
      </p>
    </section>
  )
}

function About() {
  return (
    <section className="section about">
      <Splat className="about-splat px" data-speed="-0.05" aria-hidden="true" />
      <div className="about-card reveal">
        <Pencil className="about-pencil" aria-hidden="true" />
        <p className="hand about-kicker">Prepare sua criatividade!</p>
        <p className="about-text">
          Vamos celebrar os <b>11 anos do Miguel</b> com muita pizza, desenhos, diversão e
          momentos <span className="paint-underline">inesquecíveis</span>.
        </p>
        <div className="sticker-row">
          <span className="sticker st-1 reveal" style={{ '--d': '.1s' }}>
            <Pizza className="st-ic" /> muita pizza
          </span>
          <span className="sticker st-2 reveal" style={{ '--d': '.22s' }}>
            <Brush className="st-ic" /> muita arte
          </span>
          <span className="sticker st-3 reveal" style={{ '--d': '.34s' }}>
            <Sparkle className="st-ic" /> muita risada
          </span>
        </div>
      </div>
    </section>
  )
}

function Info({ onRipple }) {
  return (
    <section className="section info">
      <p className="hand sec-kicker reveal">anota tudo ✍️</p>
      <h2 className="sec-title reveal">
        As <span className="paint-underline pu-blue">informações</span>
      </h2>

      <div className="info-grid">
        <article className="info-card ic-blue ic-wide reveal">
          <span className="ic-emoji" aria-hidden="true">📍</span>
          <h3 className="hand">Local</h3>
          <p className="ic-main">Station Pizza Burger</p>
          <p className="ic-sub">Rua Alferes Paulo Saldanha, 1161</p>
          <a
            className="btn btn-map"
            href={MAPS_URL}
            target="_blank"
            rel="noreferrer"
            onPointerDown={onRipple}
          >
            <svg viewBox="0 0 24 24" fill="none" className="map-ic" aria-hidden="true">
              <path
                d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle cx="12" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.8" />
            </svg>
            Como chegar
          </a>
        </article>

        <article className="info-card ic-yellow reveal" style={{ '--d': '.1s' }}>
          <span className="ic-emoji" aria-hidden="true">🕖</span>
          <h3 className="hand">Horário</h3>
          <p className="ic-main">19:00</p>
          <p className="ic-sub">chega cedo!</p>
        </article>

        <article className="info-card ic-purple reveal" style={{ '--d': '.2s' }}>
          <span className="ic-emoji" aria-hidden="true">🎨</span>
          <h3 className="hand">Tema</h3>
          <p className="ic-main">Artes</p>
          <p className="ic-sub">tinta, lápis &amp; imaginação</p>
        </article>

        <article className="info-card ic-green ic-wide reveal" style={{ '--d': '.3s' }}>
          <span className="ic-emoji" aria-hidden="true">👦</span>
          <h3 className="hand">Idade</h3>
          <p className="ic-main">
            11 anos <span className="ic-note hand">— o artista tá ficando grande!</span>
          </p>
        </article>
      </div>
    </section>
  )
}

function Rsvp({ onRipple }) {
  const onClick = (e) => {
    onRipple(e)
    pop()
    const r = e.currentTarget.getBoundingClientRect()
    fireConfetti({ x: r.left + r.width / 2, y: r.top, count: 170, spread: 2.6 })
  }
  return (
    <section className="rsvp" id="confirmar">
      <Splat className="rsvp-splat rs-1" aria-hidden="true" />
      <Splat className="rsvp-splat rs-2" aria-hidden="true" />
      <Splat className="rsvp-splat rs-3" aria-hidden="true" />
      <div className="rsvp-card reveal">
        <p className="hand rsvp-kicker">e aí, bora?</p>
        <h2 className="rsvp-title">Confirma sua presença!</h2>
        <p className="rsvp-sub">
          É rapidinho — abre direto no WhatsApp com a mensagem prontinha. 💬
        </p>
        <a
          className="btn btn-rsvp"
          href={WHATS_URL}
          target="_blank"
          rel="noreferrer"
          onPointerDown={onClick}
        >
          <span className="btn-emoji" aria-hidden="true">🎉</span>
          Confirmar Presença
        </a>
        <p className="rsvp-tip hand">toque no botão e é só enviar 😉</p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <Heart className="footer-heart" aria-hidden="true" />
      <p className="footer-msg">
        Esperamos você para tornar esse dia ainda mais especial! <span aria-hidden="true">❤️</span>
      </p>
      <p className="footer-sign hand">— com carinho, família do Miguel 🎨</p>
    </footer>
  )
}

/* ─────────────────────────────  app  ───────────────────────────── */

export default function App() {
  useReveal()
  useParallax()
  const ripple = useRipple()

  return (
    <div className="page">
      <ConfettiLayer />
      <FloatingDoodles />
      <Hero onRipple={ripple} />
      <Marquee />
      <Countdown />
      <About />
      <Info onRipple={ripple} />
      <Rsvp onRipple={ripple} />
      <Footer />
    </div>
  )
}
