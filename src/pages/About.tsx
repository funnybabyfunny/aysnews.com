/**
 * /about — The Agency (about.md). The trust page: kinetic mission hero,
 * newsroom band, standards accordions, bureau map, leadership, pinned
 * GSAP timeline, trust/contact and careers CTA. Day Edition; hero and
 * timeline bands go dark.
 */
import { useGSAP } from '@gsap/react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, Copy, Lock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { EASE_OUT_EXPO, Reveal, RuleDraw, Stagger, StaggerItem, WordSplit } from '@/components/Reveal'
import SectionHeader from '@/components/SectionHeader'
import { getLenis } from '@/components/SmoothScroll'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  BUREAU_LIST, CORRECTION_SAMPLE, LEADERSHIP, MISSION_STATS, NEWSROOM_STATS, STANDARDS, TIMELINE, TRUST_LINKS,
} from '@/lib/data'
import type { Leader, StandardItem } from '@/lib/data'
import { fetchAbout } from '@/lib/newsroom'
import type { RemoteAbout } from '@/lib/newsroom'
import { useSite } from '@/lib/site'
import { cn } from '@/lib/utils'
import { CountUp, Toast, Typewriter, latToY, lonToX, useDotMap, useToast } from './kit'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** Compile-time defaults; overridden by content/site/about.json when present. */
const DEFAULT_ABOUT: RemoteAbout = {
  headline: 'Awareness. Youth. Society.',
  standfirst:
    "AYS — Awareness, Youth, Society — is a worldwide news agency for the generation shaping what comes next: science, industry, politics and people. 240 journalists. Eleven bureaus. One standard: verified, or it doesn't run.",
  stats: MISSION_STATS,
  email: 'tips@aysnews.com',
  standards: STANDARDS,
}

/* ======================================================================
 * S0 · Mission hero (dark, kinetic)
 * ====================================================================== */
function MissionHero({ content }: { content: RemoteAbout }) {
  const reduce = useReducedMotion()
  const site = useSite()
  const scrollToNewsroom = () => {
    const el = document.getElementById('newsroom')
    if (!el) return
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(el, { offset: -48 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative overflow-hidden bg-ink text-paper" aria-label="AYS mission">
      {/* texture-neural-dark.png at 12% */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{ backgroundImage: 'url(/texture-neural-dark.png)', backgroundSize: 'cover', backgroundPosition: 'center' }}
        aria-hidden
      />
      {/* synapse gradient wash, slow pan 12s alternate */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, rgba(0,56,255,0.15) 0%, rgba(122,92,255,0.06) 35%, transparent 60%)',
          backgroundSize: '200% 200%',
        }}
        animate={reduce ? undefined : { backgroundPosition: ['0% 0%', '30% 30%'] }}
        transition={{ duration: 12, repeat: Infinity, repeatType: 'mirror', ease: 'linear' }}
        aria-hidden
      />
      <div className="relative mx-auto flex min-h-[80dvh] max-w-ays flex-col items-center justify-center px-4 py-20 text-center md:px-6">
        {/* monogram block (large) — scale 0.8→1 */}
        <motion.div
          className="flex flex-col items-stretch"
          aria-label={site.shortName}
          initial={reduce ? false : { scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
        >
          <span className="flex h-12 w-12 items-center justify-center bg-paper font-display text-[26px] font-extrabold leading-none text-ink md:h-14 md:w-14 md:text-[30px]">
            {site.initial}
          </span>
          <span className="mt-1 h-0.5 w-full bg-paper" aria-hidden />
        </motion.div>
        {/* headline word-split (rises in mask, 70ms stagger) */}
        <WordSplit
          as="h1"
          text={content.headline}
          delay={0.35}
          stagger={0.07}
          duration={0.8}
          className="mt-8 max-w-[16ch] font-display text-[36px] font-extrabold leading-[1.04] tracking-[-0.02em] text-paper md:text-[56px]"
        />
        {/* standfirst */}
        <Reveal delay={0.6} y={12} duration={0.5} className="mt-6 max-w-[640px]">
          <p className="font-serif text-[17px] leading-[1.5] text-paper/70 md:text-[19px]">
            {content.standfirst}
          </p>
        </Reveal>
        {/* mono stat strip — typewriter, delay 900ms */}
        <Typewriter
          text={content.stats}
          speed={15}
          delay={0.9}
          className="mt-8 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-cyan md:text-[12px]"
        />
        {/* scroll cue */}
        <button
          onClick={scrollToNewsroom}
          className="group absolute bottom-8 flex flex-col items-center gap-2"
          aria-label="Scroll to the newsroom"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/45 transition-colors duration-150 group-hover:text-paper/80">
            Scroll
          </span>
          <span className="h-10 w-px overflow-hidden bg-paper/15">
            <motion.span
              className="block h-full w-full origin-top bg-cyan"
              animate={reduce ? undefined : { scaleY: [0, 1, 1, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          </span>
        </button>
      </div>
    </section>
  )
}

/* ======================================================================
 * S1 · Newsroom band + count-up stats
 * ====================================================================== */
function NewsroomBand() {
  const reduce = useReducedMotion()
  return (
    <section id="newsroom" aria-label="The AYS newsroom">
      <motion.div
        initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
        whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
        viewport={{ once: true, margin: '0px 0px -20% 0px' }}
        transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
        className="relative h-[40vh] md:h-[60vh]"
      >
        <img
          src="/about-newsroom.jpg"
          alt="The AYS newsroom at London HQ — journalists at shared desks beneath a wall of world clocks"
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <motion.div
          initial={reduce ? false : { opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.5, ease: EASE_OUT_EXPO }}
          className="absolute bottom-4 left-4 bg-surface/90 px-3.5 py-2 font-mono text-[11.5px] text-ink backdrop-blur-sm md:bottom-6 md:left-6"
        >
          The AYS newsroom, London HQ — 06:12 GMT.
        </motion.div>
      </motion.div>
      <div className="mx-auto max-w-ays px-4 py-14 md:px-6">
        <Stagger stagger={0.15} className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {NEWSROOM_STATS.map((s, i) => (
            <StaggerItem key={s.label} y={16}>
              <RuleDraw className="h-0.5 w-full bg-ink" duration={0.5} delay={i * 0.15} />
              <div className="tabular mt-4 font-display text-[40px] font-extrabold leading-none tracking-[-0.02em]">
                <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} duration={1.2} delay={i * 0.15} />
              </div>
              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">{s.label}</div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ======================================================================
 * S2 · Editorial standards (accordions)
 * ====================================================================== */
function StandardsSection({ standards }: { standards: StandardItem[] }) {
  return (
    <section className="border-t border-hairline" aria-label="Our standards">
      <div className="mx-auto max-w-[880px] px-4 py-16 md:px-6">
        <SectionHeader title="Our Standards" />
        <Stagger stagger={0.06} className="mt-8">
          <Accordion type="single" collapsible defaultValue={standards[0]?.id} className="w-full">
            {standards.map((s) => (
              <StaggerItem key={s.id} y={12}>
                <AccordionItem value={s.id} className="border-hairline">
                  <AccordionTrigger className="py-5 font-display text-[17px] font-bold tracking-[-0.005em] transition-colors hover:text-blue hover:no-underline">
                    {s.title}
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="max-w-[68ch] text-[15px] leading-[1.6] text-ink-2">{s.body}</p>
                    {s.aiSample && (
                      <div className="mt-4 inline-flex flex-wrap items-center gap-2 border border-hairline bg-surface px-2.5 py-1.5">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-blue">
                          Disclosed AI use
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-3">
                          Transcription · Translation · Sample tag
                        </span>
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </StaggerItem>
            ))}
          </Accordion>
        </Stagger>
      </div>
    </section>
  )
}

/* ======================================================================
 * S3 · Bureaus — dot map with pulsing bureau dots + cross-highlight list
 * ====================================================================== */
function BureausSection() {
  const dots = useDotMap()
  const wrapRef = useRef<HTMLDivElement>(null)
  const inView = useInView(wrapRef, { once: true, margin: '0px 0px -15% 0px' })
  const [swept, setSwept] = useState(false)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    if (!inView) return
    const t = setTimeout(() => setSwept(true), 1800)
    return () => clearTimeout(t)
  }, [inView])

  const activeBureau = active !== null ? BUREAU_LIST[active] : null

  return (
    <section className="border-y border-hairline" aria-label="AYS bureaus">
      <div className="mx-auto max-w-ays px-4 py-16 md:px-6">
        <SectionHeader title="Eleven Bureaus, One Wire" />
        <div ref={wrapRef} className="relative mt-8">
          {dots === null ? (
            <div className="flex aspect-[2/1] items-center justify-center border border-hairline bg-surface">
              <span className="animate-pulse font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">
                Loading map data…
              </span>
            </div>
          ) : (
            <>
              <svg viewBox="0 0 1600 800" className="block h-auto w-full" role="img" aria-label="World map with AYS bureau locations">
                {/* base dots — longitude sweep fade-in (0.4ms/dot ≈ 800ms left→right) */}
                {dots.map((d, i) => (
                  <circle
                    key={i}
                    cx={d.x}
                    cy={d.y}
                    r={d.r}
                    fill="var(--ink)"
                    className="transition-opacity duration-300"
                    style={{ opacity: inView ? 0.26 : 0, transitionDelay: swept ? '0ms' : `${(d.x / 1600) * 800}ms` }}
                  />
                ))}
                {/* bureau dots — pop in stagger 80ms (delay 400ms), pulse 2.4s stagger 200ms */}
                {BUREAU_LIST.map((b, i) => {
                  const bx = lonToX(b.lon)
                  const by = latToY(b.lat)
                  const isActive = active === i
                  return (
                    <g
                      key={b.city}
                      className="cursor-pointer"
                      onPointerEnter={() => setActive(i)}
                      onPointerLeave={() => setActive(null)}
                    >
                      <circle cx={bx} cy={by} r={24} fill="transparent" />
                      {b.hq && <circle cx={bx} cy={by} r={17} fill="none" stroke="var(--blue)" strokeWidth={1.5} opacity={0.55} />}
                      <circle
                        cx={bx}
                        cy={by}
                        r={8}
                        fill="none"
                        stroke="var(--blue)"
                        strokeWidth={1.5}
                        style={{
                          transformBox: 'fill-box',
                          transformOrigin: 'center',
                          animation: `ays-live-ring ${isActive ? 0.9 : 2.4}s ease-out infinite`,
                          animationDelay: `${i * 0.2}s`,
                        }}
                      />
                      <motion.circle
                        cx={bx}
                        cy={by}
                        r={isActive ? 7 : 5.5}
                        fill="var(--blue)"
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                        transition={{ duration: 0.4, delay: 0.4 + i * 0.08, ease: EASE_OUT_EXPO }}
                      />
                    </g>
                  )
                })}
              </svg>
              {/* dot tooltip — city + bureau chief (mono) */}
              {activeBureau && (
                <div
                  className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap border border-hairline bg-surface px-2.5 py-1.5 font-mono text-[11px] text-ink shadow-mega"
                  style={{ left: `${(lonToX(activeBureau.lon) / 1600) * 100}%`, top: `${(latToY(activeBureau.lat) / 800) * 100}%` }}
                >
                  <span className="font-semibold">{activeBureau.city}</span>
                  <span className="text-ink-3"> · Bureau chief · {activeBureau.chief}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* bureau list — hover cross-highlights the map dot */}
        <Stagger stagger={0.08} className="mt-8 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {BUREAU_LIST.map((b, i) => (
            <StaggerItem key={b.city} y={12}>
              <button
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={cn(
                  'group flex w-full items-baseline justify-between gap-3 border-t py-3 text-left transition-colors duration-150',
                  active === i ? 'border-blue' : 'border-hairline',
                )}
              >
                <span>
                  <span
                    className={cn(
                      'font-display text-[15px] font-bold leading-tight transition-colors duration-150',
                      active === i ? 'text-blue' : 'group-hover:text-blue',
                    )}
                  >
                    {b.city}
                  </span>
                  {b.hq && (
                    <span className="ml-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-blue">HQ</span>
                  )}
                  <span className="mt-0.5 block font-mono text-[11px] text-ink-3">{b.focus}</span>
                </span>
                <span className="shrink-0 font-mono text-[10.5px] text-ink-3">{b.chief}</span>
              </button>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ======================================================================
 * S4 · Leadership — cards + bio modal
 * ====================================================================== */
function LeadershipSection() {
  const [selected, setSelected] = useState<Leader | null>(null)
  const reduce = useReducedMotion()

  return (
    <section aria-label="Leadership">
      <div className="mx-auto max-w-ays px-4 py-16 md:px-6">
        <SectionHeader title="Leadership" />
        <Stagger stagger={0.08} className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {LEADERSHIP.map((l) => (
            <StaggerItem key={l.slug} y={20}>
              <button
                onClick={() => setSelected(l)}
                className="group block w-full text-left transition-all duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-mega"
              >
                <motion.span
                  className="block overflow-hidden"
                  initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
                  whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
                  viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                  transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                >
                  <img
                    src={l.portrait}
                    alt={l.name}
                    loading="lazy"
                    className="aspect-square w-full object-cover grayscale-[20%] transition-[filter] duration-300 group-hover:grayscale-0"
                  />
                </motion.span>
                <span className="mt-4 block font-display text-[17px] font-bold leading-tight transition-colors duration-150 group-hover:text-blue">
                  {l.name}
                </span>
                <span className="mt-1 block font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-3">{l.title}</span>
                <span className="mt-2 block text-[13.5px] leading-[1.5] text-ink-2">{l.mandate}</span>
              </button>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg border-hairline bg-surface text-ink">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <img src={selected.portrait} alt="" className="h-16 w-16 shrink-0 object-cover" />
                  <div className="text-left">
                    <DialogTitle className="font-display text-[20px] font-bold leading-tight">{selected.name}</DialogTitle>
                    <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">{selected.title}</div>
                  </div>
                </div>
                <DialogDescription className="sr-only">Biography of {selected.name}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                {selected.bio.map((p, i) => (
                  <p key={i} className="text-[14.5px] leading-[1.6] text-ink-2">
                    {p}
                  </p>
                ))}
              </div>
              <div className="pt-1">
                <Link
                  to={`/authors/${selected.slug}`}
                  onClick={() => setSelected(null)}
                  className="group inline-flex items-center gap-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-blue"
                >
                  Articles by {selected.name}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}

/* ======================================================================
 * S5 · Timeline — GSAP-pinned 200vh (disabled < 768px / reduced motion)
 * ====================================================================== */
const TL_BANDS = [0.1, 0.28, 0.46, 0.64, 0.82]
const TL_DATE_COLOR = 'rgba(242,243,245,0.55)'

function TimelineSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const dateRefs = useRef<(HTMLSpanElement | null)[]>([])
  const fillRef = useRef<HTMLDivElement>(null)
  const imgWrapRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const lastActive = useRef(-1)

  useGSAP(
    () => {
      const section = sectionRef.current!
      const lenis = getLenis()
      const onScroll = () => ScrollTrigger.update()
      lenis?.on('scroll', onScroll)

      const setCard = (i: number, local: number) => {
        const card = cardRefs.current[i]
        if (!card) return
        const e = 1 - Math.pow(1 - local, 3)
        gsap.set(card, { opacity: 0.25 + 0.75 * e, x: 24 * (1 - e) })
        if (i === 0 && imgWrapRef.current) {
          gsap.set(imgWrapRef.current, { clipPath: `inset(0 ${(1 - e) * 100}% 0 0)` })
        }
      }

      const mm = gsap.matchMedia()
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        TIMELINE.forEach((_, i) => setCard(i, 0))
        gsap.set(fillRef.current, { scaleY: 0 })
        const st = ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=200%',
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress
            gsap.set(fillRef.current, { scaleY: p })
            // If the milestone column is taller than the viewport, scrub it
            // upward so every card passes through view (0 when it fits).
            const wrap = wrapRef.current
            const inner = innerRef.current
            if (wrap && inner) {
              const ov = Math.max(0, inner.offsetHeight - wrap.clientHeight)
              gsap.set(inner, { y: ov * (0.5 - p) })
            }
            TL_BANDS.forEach((b, i) => setCard(i, Math.min(1, Math.max(0, (p - b) / 0.14))))
            const activeIdx = TL_BANDS.reduce((acc, b) => (p >= b ? acc + 1 : acc), -1)
            if (activeIdx > lastActive.current) {
              for (let k = lastActive.current + 1; k <= activeIdx; k++) {
                const dEl = dateRefs.current[k]
                if (dEl) gsap.fromTo(dEl, { color: 'var(--blue)' }, { color: TL_DATE_COLOR, duration: 0.8, ease: 'power2.out' })
              }
              lastActive.current = activeIdx
            }
          },
        })
        return () => st.kill()
      })
      // Mobile / reduced-motion: simple vertical list, everything visible
      mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
        TIMELINE.forEach((_, i) => setCard(i, 1))
        gsap.set(fillRef.current, { scaleY: 1 })
        gsap.set(innerRef.current, { y: 0 })
      })

      return () => {
        mm.revert()
        lenis?.off('scroll', onScroll)
      }
    },
    { scope: sectionRef },
  )

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-ink text-paper md:h-[100dvh]" aria-label="The agency so far">
      <div className="mx-auto grid max-w-ays grid-cols-1 gap-10 px-4 py-20 md:h-full md:grid-cols-12 md:px-6 md:py-0">
        {/* left column */}
        <div className="md:col-span-5 md:self-center">
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-cyan">The agency so far</div>
          <h2 className="mt-4 font-display text-[28px] font-extrabold leading-[1.06] tracking-[-0.02em] md:text-[36px]">
            Built for speed. Held to standard.
          </h2>
          <p className="mt-4 max-w-[46ch] font-serif text-[16px] leading-[1.5] text-paper/65">
            Two and a half years on the wire — the milestones that made the agency.
          </p>
        </div>
        {/* right column + progress line (inner column scrubs up if taller than the stage) */}
        <div ref={wrapRef} className="relative flex flex-col justify-center md:col-span-7 md:h-full md:overflow-hidden">
          <div className="absolute bottom-0 left-0 top-0 w-0.5 bg-paper/10">
            <div ref={fillRef} className="h-full w-full origin-top bg-blue" />
          </div>
          <div ref={innerRef} className="space-y-8 py-2 pl-8">
            {TIMELINE.map((m, i) => (
              <div
                key={m.date}
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
                className="relative border-l border-paper/15 pl-6"
              >
                <span
                  ref={(el) => {
                    dateRefs.current[i] = el
                  }}
                  className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em]"
                  style={{ color: TL_DATE_COLOR }}
                >
                  {m.date}
                </span>
                <h3 className="mt-2 font-display text-[19px] font-bold leading-[1.2] md:text-[21px]">{m.title}</h3>
                <p className="mt-2 max-w-[56ch] text-[14px] leading-[1.55] text-paper/65">{m.body}</p>
                {m.image && (
                  <div ref={imgWrapRef} className="mt-4 max-w-[520px] overflow-hidden">
                    <img
                      src={m.image}
                      alt="AYS's founding newsroom, February 2023"
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ======================================================================
 * S6 · Trust & contact
 * ====================================================================== */
function TrustSection({ onCopyTips, email }: { onCopyTips: (m: string) => void; email: string }) {
  const reduce = useReducedMotion()
  const copyTips = async () => {
    try {
      await navigator.clipboard.writeText(email)
      onCopyTips('tips@ copied')
    } catch {
      onCopyTips(email)
    }
  }

  const verdicts: [string, string][] = [
    ['TRUE', 'border-up text-up'],
    ['MISLEADING', 'border-ink-3 text-ink-3'],
    ['FALSE', 'border-red text-red'],
  ]

  return (
    <section aria-label="Trust and contact">
      <div className="mx-auto max-w-ays px-4 py-16 md:px-6">
        <Stagger stagger={0.08} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* AYS Verify */}
          <StaggerItem y={20}>
            <div className="flex h-full flex-col border border-hairline bg-surface p-5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-blue">AYS Verify</span>
              <p className="mt-3 text-[14.5px] leading-[1.6] text-ink-2">
                The fact-check desk verifies viral claims about AI systems — benchmarks, demos and synthetic media — and
                publishes every check with its evidence.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {verdicts.map(([v, cls], i) => (
                  <motion.span
                    key={v}
                    initial={reduce ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                    transition={{ duration: 0.4, delay: i * 0.1, ease: EASE_OUT_EXPO }}
                    style={{ transformOrigin: 'left' }}
                    className={cn('border-2 px-2.5 py-0.5 font-display text-[13px] font-extrabold uppercase tracking-[0.08em]', cls)}
                  >
                    {v}
                  </motion.span>
                ))}
              </div>
              <Link
                to={TRUST_LINKS.verifyTo}
                className="group mt-auto inline-flex items-center gap-1.5 pt-5 font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-blue"
              >
                See the latest checks
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </StaggerItem>

          {/* Corrections */}
          <StaggerItem y={20}>
            <div className="flex h-full flex-col border border-hairline bg-surface p-5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">Corrections</span>
              <p className="mt-3 font-serif text-[18px] italic leading-[1.45]">“We log every error, permanently.”</p>
              <div className="mt-4 border-t border-hairline pt-3">
                <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-3">{CORRECTION_SAMPLE.date}</div>
                <p className="mt-1 text-[12.5px] leading-[1.5] text-ink-2">{CORRECTION_SAMPLE.text}</p>
              </div>
              <Link
                to={TRUST_LINKS.correctionsTo}
                className="group mt-auto inline-flex items-center gap-1.5 pt-5 font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-blue"
              >
                Corrections log
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </StaggerItem>

          {/* Contact */}
          <StaggerItem y={20}>
            <div className="flex h-full flex-col border border-hairline bg-surface p-5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-3">
                Contact the newsroom
              </span>
              <p className="mt-3 text-[14.5px] leading-[1.6] text-ink-2">
                Tips, documents and story leads are read by editors, not algorithms.
              </p>
              <button
                onClick={copyTips}
                className="group mt-4 inline-flex w-fit items-center gap-2 border border-hairline px-3 py-2 font-mono text-[12.5px] text-ink transition-colors duration-150 hover:border-blue hover:text-blue"
              >
                {email}
                <Copy className="h-3.5 w-3.5 text-ink-3 transition-colors duration-150 group-hover:text-blue" />
              </button>
              <div className="mt-3 flex items-center gap-2 font-mono text-[11px] text-ink-3">
                <Lock className="h-3 w-3" />
                Secure tips: PGP available
              </div>
              <div className="mt-auto flex gap-5 pt-5">
                <Link to="/topics/press" className="font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-blue">
                  Press
                </Link>
                <Link to="/topics/syndication" className="font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-blue">
                  Syndication
                </Link>
              </div>
            </div>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  )
}

/* ======================================================================
 * S7 · Careers CTA
 * ====================================================================== */
function CareersCta() {
  return (
    <section className="border-t border-hairline bg-surface" aria-label="Careers at AYS">
      <div className="mx-auto max-w-ays px-4 py-12 text-center md:px-6">
        <WordSplit
          as="h2"
          text="Report the future with us."
          stagger={0.05}
          duration={0.6}
          className="font-display text-[24px] font-bold leading-[1.16] tracking-[-0.01em] md:text-[28px]"
        />
        <Reveal delay={0.2} y={8} duration={0.4}>
          <p className="mx-auto mt-3 max-w-[52ch] text-[15px] leading-[1.55] text-ink-2">
            AYS hires correspondents, data journalists and producers on every continent.
          </p>
        </Reveal>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -12% 0px' }}
          transition={{ duration: 0.3, delay: 0.4, ease: EASE_OUT_EXPO }}
        >
          <Link
            to={TRUST_LINKS.careersTo}
            className="group mt-6 inline-flex items-center gap-2 bg-blue px-5 py-2.5 font-mono text-[12.5px] font-semibold uppercase tracking-[0.1em] text-white transition-colors duration-150 hover:bg-blue-hover"
          >
            See open roles
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

/* ======================================================================
 * Page — /about
 * ====================================================================== */
export default function About() {
  const { msg, show } = useToast()
  const [about, setAbout] = useState<RemoteAbout>(DEFAULT_ABOUT)
  useEffect(() => {
    let alive = true
    fetchAbout().then((a) => {
      if (alive && a) setAbout({ ...DEFAULT_ABOUT, ...a })
    })
    return () => {
      alive = false
    }
  }, [])
  return (
    <>
      <MissionHero content={about} />
      <NewsroomBand />
      <StandardsSection standards={about.standards} />
      <BureausSection />
      <LeadershipSection />
      <TimelineSection />
      <TrustSection onCopyTips={show} email={about.email} />
      <CareersCta />
      <Toast msg={msg} />
    </>
  )
}
