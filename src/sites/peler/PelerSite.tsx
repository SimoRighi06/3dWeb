import { lazy, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { Stage } from '../../core/Stage'
import { useMotion } from '../../core/motion'
import { gsap, initScroll, destroyScroll, onProgress, scrollToTarget, ScrollTrigger } from '../../core/scroll'
import { useReveal } from '../../core/useReveal'
import { Poster } from './Poster'
import { site, timeLabels } from './content'
import { clockAt, paletteAt } from './timeOfDay'

const LakeScene = lazy(() => import('./scene/LakeScene'))

/** Masked headline lines – animated by useReveal / the hero intro. */
function Lines({ id, lines }: { id: string; lines: string[] }) {
  return (
    <h2 id={id} className="title" data-reveal="lines">
      {lines.map((l) => (
        <span className="line" key={l}>
          <span>{l}</span>
        </span>
      ))}
    </h2>
  )
}

function Section({ id, align = 'left', children }: { id: string; align?: 'left' | 'right'; children: ReactNode }) {
  return (
    <section id={id} className={`section section--${align}`} aria-labelledby={`${id}-title`}>
      <div className="panel">{children}</div>
    </section>
  )
}

/** Sky colours for the SVG poster + the little clock, driven by scroll. */
function useTimeOfDay() {
  const [clock, setClock] = useState({ time: '06:00', label: 'Alba' })
  useEffect(() => {
    const root = document.documentElement
    let raf = 0
    const apply = (p: number) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const c = paletteAt(p)
        root.style.setProperty('--c-zenith', c.zenith)
        root.style.setProperty('--c-horizon', c.horizon)
        root.style.setProperty('--c-sun', c.sun)
        root.style.setProperty('--c-water', c.water)
        root.style.setProperty('--c-mlow', c.mountainLow)
        root.style.setProperty('--c-mhigh', c.mountainHigh)
        root.dataset.night = c.night > 0.5 ? 'true' : 'false'
        const label = [...timeLabels].reverse().find(([at]) => p >= at)?.[1] ?? 'Alba'
        const time = clockAt(p)
        setClock((prev) => (prev.time === time && prev.label === label ? prev : { time, label }))
      })
    }
    apply(0)
    const off = onProgress(apply)
    return () => {
      off()
      cancelAnimationFrame(raf)
    }
  }, [])
  return clock
}

function MotionToggle() {
  const { animate, setPref } = useMotion()
  return (
    <button
      type="button"
      className="chip"
      aria-pressed={!animate}
      onClick={() => setPref(animate ? 'off' : 'on')}
      title={animate ? 'Disattiva animazioni e 3D' : 'Attiva animazioni e 3D'}
    >
      <span className={`chip__dot ${animate ? 'is-on' : ''}`} aria-hidden="true" />
      <span className="chip__label">{animate ? 'Animazioni on' : 'Animazioni off'}</span>
    </button>
  )
}

function BookingForm() {
  const [status, setStatus] = useState('')
  const today = new Date().toISOString().slice(0, 10)
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const from = data.get('arrivo')
    const to = data.get('partenza')
    if (from && to && String(to) <= String(from)) {
      setStatus('La partenza deve essere dopo l’arrivo.')
      return
    }
    setStatus('Demo: qui si apre il booking engine dell’hotel con le date già compilate.')
  }
  return (
    <form className="booking" onSubmit={onSubmit} aria-describedby="booking-status">
      <label>
        <span>Arrivo</span>
        <input type="date" name="arrivo" min={today} required />
      </label>
      <label>
        <span>Partenza</span>
        <input type="date" name="partenza" min={today} required />
      </label>
      <label>
        <span>Ospiti</span>
        <select name="ospiti" defaultValue="2">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'adulto' : 'adulti'}
            </option>
          ))}
        </select>
      </label>
      <button className="btn btn--solid" type="submit">
        Verifica disponibilità
      </button>
      <p id="booking-status" className="booking__status" role="status" aria-live="polite">
        {status}
      </p>
    </form>
  )
}

export function PelerSite() {
  const { animate } = useMotion()
  const main = useRef<HTMLElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const clock = useTimeOfDay()

  // Lenis + ScrollTrigger lifecycle follows the motion preference
  useEffect(() => {
    initScroll({ smooth: animate })
    return () => destroyScroll()
  }, [animate])

  useReveal(main, animate)

  // hero intro
  useLayoutEffect(() => {
    if (!animate || !hero.current) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.hero .line > span', { yPercent: 110, duration: 1.4, stagger: 0.1, delay: 0.15 })
        .from('.hero [data-intro]', { autoAlpha: 0, y: 20, duration: 1, stagger: 0.08 }, '-=1')
    }, hero)
    return () => ctx.revert()
  }, [animate])

  useEffect(() => {
    // fonts change line heights → recompute trigger positions once loaded
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToTarget(`#${id}`)
    history.replaceState(null, '', `#${id}`)
  }

  return (
    <>
      <a className="skip" href="#contenuto">
        Vai al contenuto
      </a>
      <Stage Scene={LakeScene} poster={<Poster />} />

      <header className="header">
        <a className="brand" href="#top" onClick={go('top')}>
          <span className="brand__name">{site.name}</span>
          <span className="brand__tag">{site.tagline}</span>
        </a>
        <nav aria-label="Principale" className="nav">
          {site.nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="header__actions">
          <MotionToggle />
          <a className="btn btn--solid btn--sm" href="#prenota" onClick={go('prenota')}>
            Prenota
          </a>
        </div>
      </header>

      <div className="clock" aria-hidden="true">
        <span className="clock__time">{clock.time}</span>
        <span className="clock__label">{clock.label}</span>
      </div>

      <main id="contenuto" ref={main}>
        <div id="top" className="hero" ref={hero}>
          <p className="kicker" data-intro>
            {site.hero.kicker}
          </p>
          <h1 className="title title--hero">
            {site.hero.title.map((l) => (
              <span className="line" key={l}>
                <span>{l}</span>
              </span>
            ))}
          </h1>
          <p className="lead" data-intro>
            {site.hero.text}
          </p>
          <div className="hero__cta" data-intro>
            <a className="btn btn--solid" href="#prenota" onClick={go('prenota')}>
              {site.hero.cta}
            </a>
            <a className="btn btn--ghost" href="#suite" onClick={go('suite')}>
              Scopri le suite
            </a>
          </div>
          <p className="scroll-hint" data-intro aria-hidden="true">
            Scorri: la giornata sul lago passa con te
          </p>
        </div>

        <Section id="lago">
          <p className="kicker" data-reveal>{site.lake.kicker}</p>
          <Lines id="lago-title" lines={site.lake.title} />
          {site.lake.text.map((t) => (
            <p key={t} data-reveal>
              {t}
            </p>
          ))}
          <dl className="facts" data-reveal>
            {site.lake.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.value}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="suite" align="right">
          <p className="kicker" data-reveal>{site.suites.kicker}</p>
          <Lines id="suite-title" lines={site.suites.title} />
          <ul className="cards">
            {site.suites.items.map((s) => (
              <li key={s.name} className="card" data-reveal>
                <div className="card__head">
                  <h3>{s.name}</h3>
                  <span className="price">{s.price}</span>
                </div>
                <p>{s.text}</p>
                <p className="meta">
                  {s.size} · {s.guests} ospiti
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="ristorante">
          <p className="kicker" data-reveal>{site.restaurant.kicker}</p>
          <Lines id="ristorante-title" lines={site.restaurant.title} />
          <p data-reveal>{site.restaurant.text}</p>
          <ul className="menu" data-reveal>
            {site.restaurant.menu.map((m) => (
              <li key={m.dish}>
                <span>{m.dish}</span>
                <span className="menu__dots" aria-hidden="true" />
                <span>{m.price}</span>
              </li>
            ))}
          </ul>
          <a className="btn btn--ghost" href="#prenota" onClick={go('prenota')} data-reveal>
            {site.restaurant.cta}
          </a>
        </Section>

        <Section id="esperienze" align="right">
          <p className="kicker" data-reveal>{site.experiences.kicker}</p>
          <Lines id="esperienze-title" lines={site.experiences.title} />
          <ul className="list">
            {site.experiences.items.map((x) => (
              <li key={x.name} data-reveal>
                <h3>{x.name}</h3>
                <p>{x.text}</p>
                <span className="meta">{x.time}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="prenota">
          <p className="kicker" data-reveal>{site.booking.kicker}</p>
          <Lines id="prenota-title" lines={site.booking.title} />
          <p data-reveal>{site.booking.text}</p>
          <BookingForm />
          <address className="contact" data-reveal>
            {site.booking.address}
            <br />
            <a href={`tel:${site.booking.phone.replace(/\s/g, '')}`}>{site.booking.phone}</a> ·{' '}
            <a href={`mailto:${site.booking.email}`}>{site.booking.email}</a>
          </address>
        </Section>
      </main>

      <footer className="footer">
        <p>
          © {new Date().getFullYear()} {site.name} {site.tagline}. {site.footer}
        </p>
      </footer>

      <a className="mobile-book btn btn--solid" href="#prenota" onClick={go('prenota')}>
        Prenota ora
      </a>
    </>
  )
}
