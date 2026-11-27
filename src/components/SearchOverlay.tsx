import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { articlePath } from '@/lib/data'
import { useCategories } from '@/lib/categories'
import { fetchRemoteArticles } from '@/lib/newsroom'
import type { RemoteArticle } from '@/lib/newsroom'
import { EASE_OUT_EXPO } from './Reveal'

/** §6.14 · Full-screen search over published stories + topics. */
export default function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [articles, setArticles] = useState<RemoteArticle[]>([])
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const categories = useCategories()
  const TOPICS = useMemo(() => categories.map((c) => ({ label: c.label, path: `/topics/${c.slug}` })), [categories])

  // load the story index when the overlay opens
  useEffect(() => {
    if (!open) return
    setQ('')
    setActive(0)
    setTimeout(() => inputRef.current?.focus(), 60)
    let alive = true
    fetchRemoteArticles().then((list) => alive && setArticles(list))
    return () => {
      alive = false
    }
  }, [open])

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    const stories = (query
      ? articles.filter(
          (a) =>
            a.headline.toLowerCase().includes(query) ||
            a.standfirst.toLowerCase().includes(query) ||
            a.tags.some((t) => t.toLowerCase().includes(query)),
        )
      : articles
    ).slice(0, 6)
    const topics = query ? TOPICS.filter((t) => t.label.toLowerCase().includes(query)) : []
    const flat = [
      ...stories.map((a) => ({ kind: 'story' as const, label: a.headline, to: articlePath(a.slug) })),
      ...topics.map((t) => ({ kind: 'topic' as const, label: t.label, to: t.path })),
    ]
    return { stories, topics, flat }
  }, [q, articles, TOPICS])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open) return
      const n = results.flat.length
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (n ? (a + 1) % n : 0)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (n ? (a - 1 + n) % n : 0)) }
      if (e.key === 'Enter') {
        const target = results.flat[active]
        onClose()
        navigate(target ? target.to : q.trim() ? '/topics/latest' : '/')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, navigate, q, active, results])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }}>
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-md" onClick={onClose} />
          <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="relative mx-auto mt-[10vh] w-[min(720px,92vw)] border border-hairline bg-surface shadow-mega"
            role="dialog"
            aria-label="Search"
          >
            <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-ink-3" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setActive(0) }}
                placeholder="Search stories and topics…"
                className="w-full bg-transparent font-display text-[24px] font-semibold text-ink outline-none placeholder:text-ink-3 md:text-[32px]"
              />
              <button onClick={onClose} aria-label="Close search" className="flex h-8 w-8 shrink-0 items-center justify-center text-ink-3 hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[46vh] overflow-y-auto px-2 py-3">
              {results.flat.length === 0 ? (
                <p className="px-4 py-8 text-center font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
                  {q.trim() ? 'No matching stories.' : 'No stories published yet.'}
                </p>
              ) : (
                <ResultList results={results} active={active} setActive={setActive} onPick={(to) => { onClose(); navigate(to) }} />
              )}
            </div>
            <div className="flex items-center gap-2 border-t border-hairline px-5 py-3">
              <span className="ml-auto hidden items-center gap-1 font-mono text-[11px] text-ink-3 sm:flex">↑↓ navigate · Enter open · Esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ResultList({
  results,
  active,
  setActive,
  onPick,
}: {
  results: { stories: RemoteArticle[]; topics: { label: string; path: string }[]; flat: { kind: string; label: string; to: string }[] }
  active: number
  setActive: (n: number) => void
  onPick: (to: string) => void
}) {
  // groups laid out in the same order as results.flat, so indices line up with keyboard nav
  const groups = [
    { title: 'Stories', items: results.stories.map((a) => ({ label: a.headline, to: articlePath(a.slug) })) },
    { title: 'Topics', items: results.topics.map((t) => ({ label: t.label, to: t.path })) },
  ].filter((g) => g.items.length > 0)

  let offset = 0
  return (
    <>
      {groups.map((g) => {
        const base = offset
        offset += g.items.length
        return (
          <div key={g.title} className="mb-2">
            <div className="px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">{g.title}</div>
            {g.items.map((item, i) => {
              const my = base + i
              return (
                <button
                  key={`${g.title}-${item.label}`}
                  onMouseEnter={() => setActive(my)}
                  onClick={() => onPick(item.to)}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-[14px] transition-colors duration-100 ${active === my ? 'bg-paper text-blue' : 'text-ink-2'}`}
                >
                  <span className="truncate">{item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-50" />
                </button>
              )
            })}
          </div>
        )
      })}
    </>
  )
}
