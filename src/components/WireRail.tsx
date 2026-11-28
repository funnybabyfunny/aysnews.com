import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { memo, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { articlePath } from '@/lib/data'
import { ago, fetchRemoteArticles, hhmm } from '@/lib/newsroom'
import type { RemoteArticle } from '@/lib/newsroom'
import { cn } from '@/lib/utils'
import { LiveDot } from './LiveBadge'
import { EASE_OUT_EXPO } from './Reveal'

interface Row {
  id: string
  slug: string
  timeGMT: string
  iso: string | null
  headline: string
}

const POLL_MS = 30_000

const WireRow = memo(function WireRow({ item, fresh, delay = 0 }: { item: Row; fresh: boolean; delay?: number }) {
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: fresh ? -12 : 0, x: fresh ? 0 : 16 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO, delay }}
      className={cn('block border-t border-hairline', fresh && 'animate-row-flash')}
    >
      <Link to={articlePath(item.slug)} className="group flex min-h-11 gap-3 py-3">
        <span className="tabular w-11 shrink-0 pt-0.5 font-mono text-[11px] font-medium tracking-[0.02em] text-ink-3">
          {item.timeGMT}
        </span>
        <span className="min-w-0 flex-1">
          <span className="font-display text-[14px] font-semibold leading-[1.3] text-ink">
            <span className="ays-link-sweep group-hover:text-blue">{item.headline}</span>
          </span>
        </span>
      </Link>
    </motion.div>
  )
})

const toRow = (a: RemoteArticle): Row => ({
  id: a.id,
  slug: a.slug,
  timeGMT: hhmm(a.publishedAt ?? a.createdAt),
  iso: a.publishedAt ?? a.createdAt,
  headline: a.headline,
})

/** §6.6 · THE WIRE — latest published stories, newest first, polled from the newsroom API. */
export default function WireRail({ sticky = true }: { sticky?: boolean }) {
  const [items, setItems] = useState<Row[] | null>(null)
  const [freshId, setFreshId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const knownTop = useRef<string | null>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    let alive = true
    const load = () =>
      fetchRemoteArticles().then((list) => {
        if (!alive) return
        const rows = list.slice(0, 14).map(toRow)
        if (knownTop.current && rows[0] && rows[0].id !== knownTop.current) setFreshId(rows[0].id)
        knownTop.current = rows[0]?.id ?? null
        setItems(rows)
      })
    load()
    const t = setInterval(() => !document.hidden && load(), POLL_MS)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [])

  useEffect(() => {
    if (!freshId) return
    const t = setTimeout(() => setFreshId(null), 1400)
    return () => clearTimeout(t)
  }, [freshId])
  useEffect(() => {
    firstRender.current = false
  }, [])

  const updated = items?.[0]?.iso ? ago(items[0].iso) : null

  return (
    <aside
      className={cn(
        'border border-hairline bg-surface lg:border-0 lg:border-l lg:pl-6',
        sticky && 'lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto',
      )}
      aria-label="The Wire — latest news"
    >
      <div className="flex items-center justify-between border-b-2 border-ink pb-2.5">
        <h2 className="flex items-center gap-2 font-display text-[15px] font-extrabold uppercase tracking-[0.04em]">
          <span className="animate-node-pulse h-1 w-1 shrink-0 bg-cyan" aria-hidden />
          The Wire <LiveDot />
        </h2>
        {updated && (
          <span className="tabular font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3" title="Times shown in Istanbul time (GMT+3)">Updated {updated}</span>
        )}
      </div>

      {items === null ? (
        <p className="py-6 text-center font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">Loading…</p>
      ) : items.length === 0 ? (
        <p className="py-8 text-center font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
          The wire is quiet — no stories yet.
        </p>
      ) : (
        <>
          <div className="pt-1">
            <AnimatePresence initial={false}>
              {items.map((item, i) => (
                <div key={item.id} className={cn(i >= 6 && !expanded && 'hidden lg:block')}>
                  <WireRow item={item} fresh={item.id === freshId} delay={firstRender.current ? 0.4 + i * 0.04 : 0} />
                </div>
              ))}
            </AnimatePresence>
          </div>
          {items.length > 6 && (
            <button
              onClick={() => setExpanded((e) => !e)}
              className="w-full py-2.5 text-center font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3 transition-colors duration-150 hover:text-blue lg:hidden"
            >
              {expanded ? 'Show less' : `Show more (${items.length - 6})`}
            </button>
          )}
          <Link
            to="/topics/latest"
            className="group mt-1 flex items-center justify-between border-t border-hairline py-3 font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-blue"
          >
            Full wire
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out-expo group-hover:translate-x-1" />
          </Link>
        </>
      )}
    </aside>
  )
}
