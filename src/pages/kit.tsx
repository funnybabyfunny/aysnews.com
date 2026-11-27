/**
 * Shared primitives for the /data and /about pages (page-agent scope).
 * Reuses site tokens + Reveal primitives; nothing here touches shared components.
 */
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { EASE_OUT_EXPO } from '@/components/Reveal'

/* ---------- Count-up number (rAF → textContent, no re-render per frame) ---------- */
export function CountUp({
  value,
  decimals = 0,
  duration = 1.2,
  delay = 0,
  prefix = '',
  suffix = '',
  animate = true,
  className,
}: {
  value: number
  decimals?: number
  duration?: number
  delay?: number
  prefix?: string
  suffix?: string
  /** false → render final value immediately (e.g. after a tile switch). */
  animate?: boolean
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || !inView) return
    const fmt = (v: number) =>
      prefix + v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
    if (reduce || !animate) {
      el.textContent = fmt(value)
      return
    }
    let raf = 0
    const t0 = performance.now() + delay * 1000
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / (duration * 1000)))
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p)
      el.textContent = fmt(value * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
      else el.textContent = fmt(value)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, decimals, duration, delay, prefix, suffix, animate, reduce])

  return (
    <span ref={ref} className={className}>
      {prefix}
      {(0).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  )
}

/* ---------- Mono typewriter with blinking block cursor ---------- */
export function Typewriter({
  text,
  speed = 20,
  delay = 0,
  className,
  cursor = true,
}: {
  text: string
  /** ms per character */
  speed?: number
  /** seconds before typing starts (after entering view) */
  delay?: number
  className?: string
  cursor?: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setN(text.length)
      return
    }
    setN(0)
    let i = 0
    let interval: ReturnType<typeof setInterval> | undefined
    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        i += 1
        setN(i)
        if (i >= text.length && interval) clearInterval(interval)
      }, speed)
    }, delay * 1000)
    return () => {
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [inView, text, speed, delay, reduce])

  return (
    <span ref={ref} className={className} aria-label={text}>
      <span aria-hidden>{text.slice(0, n)}</span>
      {cursor && (
        <span
          aria-hidden
          className="animate-caret-blink ml-[2px] inline-block h-[1em] w-[0.55em] translate-y-[0.14em] bg-current"
        />
      )}
    </span>
  )
}

/* ---------- bureau-map.svg runtime parser (dot-matrix map base) ---------- */
export interface MapDot {
  x: number
  y: number
  r: number
}

/** Fetches + parses public/bureau-map.svg → circle array in the 1600×800 viewBox space. */
export function useDotMap(): MapDot[] | null {
  const [dots, setDots] = useState<MapDot[] | null>(null)
  useEffect(() => {
    let alive = true
    fetch('/bureau-map.svg')
      .then((r) => r.text())
      .then((txt) => {
        if (!alive) return
        const doc = new DOMParser().parseFromString(txt, 'image/svg+xml')
        const circles = Array.from(doc.querySelectorAll('circle')).map((c) => ({
          x: parseFloat(c.getAttribute('cx') || '0'),
          y: parseFloat(c.getAttribute('cy') || '0'),
          r: parseFloat(c.getAttribute('r') || '2.6'),
        }))
        setDots(circles)
      })
      .catch(() => alive && setDots([]))
    return () => {
      alive = false
    }
  }, [])
  return dots
}

/** Equirectangular helpers for the 1600×800 dot map. */
export const lonToX = (lon: number) => ((lon + 180) / 360) * 1600
export const latToY = (lat: number) => ((90 - lat) / 180) * 800
export const xToLon = (x: number) => (x / 1600) * 360 - 180
export const yToLat = (y: number) => 90 - (y / 800) * 180

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const show = useCallback((m: string) => {
    setMsg(m)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(null), 2400)
  }, [])
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )
  return { msg, show }
}

export function Toast({ msg }: { msg: string | null }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
          className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 border border-hairline bg-surface px-4 py-2.5 font-mono text-[12px] tracking-[0.02em] text-ink shadow-mega"
        >
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
