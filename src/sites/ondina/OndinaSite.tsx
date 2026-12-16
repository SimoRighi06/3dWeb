import { lazy, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { Stage } from '../../core/Stage'
import { useMotion } from '../../core/motion'
import { gsap, initScroll, destroyScroll, onProgress, scrollToTarget, ScrollTrigger } from '../../core/scroll'
import { useReveal } from '../../core/useReveal'
import { Poster } from './Poster'
import { site, stops } from './content'
import { cameraHeightAt } from './scene/journey'

const PoolScene = lazy(() => import('./scene/PoolScene'))

function Lines({ id, lines, as: Tag = 'h2' }: { id: string; lines: string[]; as?: 'h2' | 'p' }) {
  return (
    <Tag id={id} className="o-title" data-reveal="lines">
      {lines.map((l) => (
        <span className="line" key={l}>
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  )
}

function Section({
  id,
  align = 'left',
  tall = false,
  bare = false,
  children,
}: {
  id: string
  align?: 'left' | 'right' | 'center'
  tall?: boolean
  bare?: boolean
  children: ReactNode
}) {
  return (
    <section id={id} className={`o-section o-section--${align} ${tall ? 'is-tall' : ''}`} aria-labelledby={`${id}-title`}>
      <div className={bare ? 'o-panel o-panel--bare' : 'o-panel'}>{children}</div>
    </section>
  )
}

/** "Where am I" chip: stop name + camera height relative to the deck. */
function useDepth() {
  const [state, setState] = useState({ label: stops[0][1], metres: '+1,8 m' })
  useEffect(() => {
    let raf = 0
    const apply = (p: number) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const label = [...stops].reverse().find(([at]) => p >= at)?.[1] ?? stops[0][1]
        const h = cameraHeightAt(p)
        const metres = `${h >= 0 ? '+' : '−'}${Math.abs(h).toFixed(1).replace('.', ',')} m`
        document.documentElement.dataset.under = h < 0 ? 'true' : 'false'
        setState((prev) => (prev.label === label && prev.metres === metres ? prev : { label, metres }))
      })
    }
    apply(0)
    const off = onProgress(apply)
    return () => {
      off()
      cancelAnimationFrame(raf)
    }
  }, [])
  return state
}

function MotionToggle() {
  const { animate, setPref } = useMotion()
  return (
    <button
      type="button"
      className="o-chip"
      aria-pressed={!animate}
      onClick={() => setPref(animate ? 'off' : 'on')}
      title={animate ? 'Disattiva animazioni e 3D' : 'Attiva animazioni e 3D'}
    >
      <span className={`chip__dot ${animate ? 'is-on' : ''}`} aria-hidden="true" />
      <span className="o-chip__label">{animate ? 'Animazioni on' : 'Animazioni off'}</span>
    </button>
  )
}

function Marquee({ words }: { words: string[] }) {
  const row = [...words, ...words]
  return (
    <div className="o-marquee" aria-hidden="true">
      <div className="o-marquee__band o-marquee__band--lemon">
        <div className="o-marquee__track">
          {[...row, ...row].map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </div>
      </div>
      <div className="o-marquee__band o-marquee__band--pool">
        <div className="o-marquee__track o-marquee__track--rev">
          {[...row, ...row].map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </div>
      </div>
    </div>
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
    <form className="o-booking" onSubmit={onSubmit} aria-describedby="o-booking-status">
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
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'adulto' : 'adulti'}
            </option>
          ))}
        </select>
      </label>
      <button className="o-btn o-btn--lemon" type="submit">
        Verifica disponibilità
      </button>
      <p id="o-booking-status" className="o-booking__status" role="status" aria-live="polite">
        {status}
      </p>
    </form>
  )
}

export function OndinaSite() {
  const { animate } = useMotion()
  const main = useRef<HTMLElement>(null)
  const hero = useRef<HTMLDivElement>(null)
  const depth = useDepth()

  useEffect(() => {
    document.documentElement.dataset.motion = animate ? 'on' : 'off'
    initScroll({ smooth: animate })
    return () => destroyScroll()
  }, [animate])

  useReveal(main, animate)

  useLayoutEffect(() => {
    if (!animate || !hero.current) return
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('.o-hero__mask > span', { yPercent: 115, rotate: 6, duration: 1.4, stagger: 0.06, delay: 0.1 })
        .from('.o-hero [data-intro]', { autoAlpha: 0, y: 20, duration: 1, stagger: 0.08 }, '-=1.1')
      // the giant word lifts away as you walk into the hall
      gsap.to('.o-hero__word', {
        yPercent: -40,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true },
      })
    }, hero)
    return () => ctx.revert()
  }, [animate])

  useEffect(() => {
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
      <Stage Scene={PoolScene} poster={<Poster />} />

      <header className="o-header">
        <a className="o-brand" href="#top" onClick={go('top')}>
          {site.name}
        </a>
        <nav aria-label="Principale" className="o-nav">
          {site.nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="o-header__actions">
          <MotionToggle />
          <a className="o-btn o-btn--ink o-btn--sm" href="#prenota" onClick={go('prenota')}>
            Prenota
          </a>
        </div>
      </header>

      <div className="o-depth" aria-hidden="true">
        <span className="o-depth__m">{depth.metres}</span>
        <span className="o-depth__label">{depth.label}</span>
      </div>

      <main id="contenuto" ref={main}>
        <div id="top" className="o-hero" ref={hero}>
          <p className="o-kicker o-kicker--light" data-intro>
            {site.hero.kicker}
          </p>
          <h1 className="o-hero__word" aria-label={`${site.name}, ${site.tagline}`}>
            {site.hero.title.split('').map((ch, i) => (
              <span className="o-hero__mask" key={i} aria-hidden="true">
                <span>{ch}</span>
              </span>
            ))}
          </h1>
          <div className="o-hero__foot">
            <p className="o-lead" data-intro>
              {site.hero.text}
            </p>
            <div className="o-hero__cta" data-intro>
              <a className="o-btn o-btn--lemon" href="#prenota" onClick={go('prenota')}>
                Verifica disponibilità
              </a>
              <a className="o-btn o-btn--ghost" href="#tuffo" onClick={go('tuffo')}>
                Vai al tuffo
              </a>
            </div>
          </div>
          <p className="o-scroll" data-intro aria-hidden="true">
            <span>{site.hero.hint}</span>
          </p>
        </div>

        <Section id="hall">
          <p className="o-kicker" data-reveal>
            {site.hall.kicker}
          </p>
          <Lines id="hall-title" lines={site.hall.title} />
          <p data-reveal>{site.hall.text}</p>
          <dl className="o-facts" data-reveal>
            {site.hall.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.value}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Marquee words={site.marquee} />

        <Section id="piscina" align="right">
          <p className="o-kicker" data-reveal>
            {site.pool.kicker}
          </p>
          <Lines id="piscina-title" lines={site.pool.title} />
          <p data-reveal>{site.pool.text}</p>
          <ul className="o-list">
            {site.pool.list.map((it) => (
              <li key={it.name} data-reveal>
                <strong>{it.name}</strong>
                <span>{it.text}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="tuffo" tall bare>
          <p className="o-kicker o-kicker--sticker" data-reveal>
            {site.dive.kicker}
          </p>
          <Lines id="tuffo-title" lines={site.dive.title} />
          <p className="o-dive__text" data-reveal>
            {site.dive.text}
          </p>
        </Section>

        <Section id="fondo" align="right">
          <p className="o-kicker" data-reveal>
            {site.floor.kicker}
          </p>
          <Lines id="fondo-title" lines={site.floor.title} />
          <p data-reveal>{site.floor.text}</p>
          <ul className="o-menu">
            {site.floor.items.map((it) => (
              <li key={it.name} data-reveal>
                <span>{it.name}</span>
                <span className="o-menu__dots" aria-hidden="true" />
                <span className="o-menu__price">{it.price}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="prenota" align="center">
          <p className="o-kicker" data-reveal>
            {site.booking.kicker}
          </p>
          <Lines id="prenota-title" lines={site.booking.title} />
          <p data-reveal>{site.booking.text}</p>
          <BookingForm />
        </Section>
      </main>

      <footer className="o-footer">
        <p className="o-footer__name">{site.name}</p>
        <p>{site.footer.address}</p>
        <p className="o-footer__note">
          {site.footer.note} <a href="/">Vedi anche la demo Pelèr Lake Suites</a>
        </p>
      </footer>

      <a className="o-btn o-btn--lemon o-sticky-cta" href="#prenota" onClick={go('prenota')}>
        Prenota ora
      </a>
    </>
  )
}
