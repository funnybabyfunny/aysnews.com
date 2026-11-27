import { motion, useReducedMotion } from 'framer-motion'
import { Menu, Moon, Search, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useNav } from '@/lib/categories'
import { useSite } from '@/lib/site'
import { useTheme } from '@/lib/theme'
import { cn } from '@/lib/utils'
import Monogram from './Monogram'
import { EASE_OUT_EXPO } from './Reveal'

/** §6.1 · Top Utility Bar — date, GMT clock, night toggle. */
function TopBar() {
  const { night, toggleNight } = useTheme()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const dateStr = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'GMT',
  }).format(now)
  const clockStr = `${new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'GMT',
  }).format(now)} GMT`

  return (
    <div className="border-b border-hairline bg-paper">
      <div className="mx-auto flex h-9 max-w-ays items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <span className="hidden truncate font-mono text-[12px] text-ink-3 sm:block">{dateStr}</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="tabular font-mono text-[12px] text-ink-2" suppressHydrationWarning>{clockStr}</span>
          <button
            onClick={toggleNight}
            aria-label={night ? 'Switch to day edition' : 'Switch to night edition'}
            className="flex h-7 w-7 items-center justify-center rounded-full text-ink-2 transition-colors duration-200 hover:bg-paper hover:text-blue"
          >
            <motion.span
              key={night ? 'moon' : 'sun'}
              initial={{ rotate: -60, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              className="flex"
            >
              {night ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </motion.span>
          </button>
        </div>
      </div>
    </div>
  )
}

/** §6.2 + V2 §2 · Masthead — monogram (with Synapse Node) + tagline + search. */
function Masthead({ collapsed, onSearch }: { collapsed: boolean; onSearch: () => void }) {
  const site = useSite()
  const wordmark = site.name.toUpperCase().split('')
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="overflow-hidden border-b border-hairline bg-surface"
      initial={false}
      animate={{ height: collapsed ? 0 : 'auto', opacity: collapsed ? 0 : 1 }}
      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
    >
      <div className="mx-auto flex h-20 max-w-ays items-center justify-between gap-4 px-4 md:px-6">
        <Link to="/" className="group flex items-center gap-3" aria-label={`${site.shortName} — ${site.name} home`}>
          <motion.span
            initial={reduce ? false : { scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          >
            <Monogram blockClassName="h-9 w-9 text-lg" synapse />
          </motion.span>
          <span className="hidden flex-col sm:flex">
            <span className="font-display text-[15px] font-extrabold uppercase leading-none tracking-[0.18em] font-expanded" aria-label={site.name}>
              {wordmark.map((c, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + i * 0.015, ease: EASE_OUT_EXPO }}
                >
                  {c === ' ' ? ' ' : c}
                </motion.span>
              ))}
            </span>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.6 }}
              className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3"
            >
              {site.tagline}
            </motion.span>
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onSearch}
            aria-label="Search (⌘K)"
            className="flex h-9 items-center gap-2 border border-hairline px-3 text-ink-2 transition-colors duration-150 hover:border-ink-3 hover:text-ink"
          >
            <Search className="h-4 w-4" />
            <span className="hidden font-mono text-[11px] text-ink-3 md:block">⌘K</span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}

/** Full header: TopBar + Masthead + sticky Primary Nav. Sticky element is a sibling of masthead so it can pin for the whole page. */
export default function Navbar({
  onSearch,
  onMenu,
}: {
  onSearch: () => void
  onMenu: () => void
}) {
  const site = useSite()
  const nav = useNav()
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setCollapsed(window.scrollY > 120)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <TopBar />
      <Masthead collapsed={collapsed} onSearch={onSearch} />
      <div
        className={cn('sticky top-0 z-50 border-b border-hairline bg-surface transition-shadow duration-300', collapsed && 'shadow-sm')}
      >
        <div className="mx-auto flex h-12 max-w-ays items-center gap-3 px-4 md:px-6">
          {/* Slim-bar monogram appears when masthead is collapsed */}
          <motion.button
            onClick={() => navigate('/')}
            aria-label={`${site.shortName} home`}
            initial={false}
            animate={{ width: collapsed ? 'auto' : 0, opacity: collapsed ? 1 : 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="overflow-hidden"
          >
            <span className="block pr-[3px] pt-[3px]">
              <Monogram blockClassName="h-6 w-6 text-[11px]" synapse />
            </span>
          </motion.button>
          <button
            onClick={onMenu}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center text-ink lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <nav className="hidden h-full items-stretch overflow-x-auto lg:flex" aria-label="Primary">
            {nav.map((item) => (
              <div key={item.label} className="relative flex items-stretch">
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    cn(
                      'relative flex items-center px-3 font-display text-[13.5px] font-semibold tracking-[0.01em] text-ink-2 transition-colors duration-150 hover:text-ink xl:px-3.5',
                      isActive && 'text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-blue',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </div>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <button onClick={onSearch} aria-label="Search" className="flex h-9 w-9 items-center justify-center text-ink">
              <Search className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
