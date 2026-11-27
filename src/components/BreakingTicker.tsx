import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { fetchBreaking } from '@/lib/newsroom'
import type { RemoteBreaking } from '@/lib/newsroom'
import { LiveDot } from './LiveBadge'
import { EASE_OUT_EXPO } from './Reveal'

const DISMISS_KEY = 'ays-breaking-dismissed'
const POLL_MS = 60_000

/** S0 · Alert Red breaking band above TopBar — driven by the newsroom API. */
export default function BreakingTicker() {
  const [state, setState] = useState<RemoteBreaking | null>(null)
  const [dismissedHeadline, setDismissedHeadline] = useState(() => sessionStorage.getItem(DISMISS_KEY))
  const [open, setOpen] = useState(false)

  // poll the backend; fall back to the demo banner when the API is absent
  useEffect(() => {
    let alive = true
    const load = () => fetchBreaking().then((b) => alive && setState(b))
    load()
    const t = setInterval(() => !document.hidden && load(), POLL_MS)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [])

  const visible = Boolean(state?.active && state.headline && state.headline !== dismissedHeadline)

  useEffect(() => {
    const t = setTimeout(() => setOpen(true), 300)
    return () => clearTimeout(t)
  }, [])

  // V2 §5.10 · while visible, root carries data-breaking="true" → Synapse Node,
  // masthead status and footer status flip to red.
  useEffect(() => {
    const root = document.documentElement
    if (visible) root.setAttribute('data-breaking', 'true')
    else root.removeAttribute('data-breaking')
    return () => root.removeAttribute('data-breaking')
  }, [visible])

  const close = () => {
    const headline = state?.headline ?? ''
    sessionStorage.setItem(DISMISS_KEY, headline)
    setDismissedHeadline(headline)
  }

  return (
    <AnimatePresence initial={false}>
      {visible && state && (
        <motion.div
          key="breaking"
          role="alert"
          className="overflow-hidden bg-red text-white"
          initial={{ height: 0 }}
          animate={{ height: open ? 44 : 0 }}
          exit={{ height: 0, transition: { duration: 0.4, ease: EASE_OUT_EXPO } }}
          transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
        >
          <div className="marquee-paused flex h-11 items-center gap-4 pl-4 sm:pl-6">
            <span className="flex shrink-0 items-center gap-2 bg-white/15 px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
              <LiveDot ring={false} className="[&>span]:bg-white" />
              Breaking
            </span>
            <div className="relative flex-1 overflow-hidden">
              <div
                className="animate-marquee flex w-max items-center whitespace-nowrap font-mono text-[12.5px] font-medium uppercase tracking-[0.06em]"
                style={{ ['--marquee-duration' as string]: '30s' }}
              >
                {[0, 1].map((n) => (
                  <span key={n} className="flex items-center" aria-hidden={n === 1}>
                    <Link
                      to={state.link || '/'}
                      className="underline-offset-4 hover:underline"
                      tabIndex={n === 1 ? -1 : 0}
                    >
                      {state.headline} · Full coverage →
                    </Link>
                    <span className="mx-8 text-white/50">•</span>
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={close}
              aria-label="Dismiss breaking banner"
              className="mr-2 flex h-8 w-8 shrink-0 items-center justify-center text-white/80 transition-colors duration-150 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
