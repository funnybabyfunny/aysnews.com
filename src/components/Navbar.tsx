import { Menu, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useNav } from '@/lib/categories'
import { useSite } from '@/lib/site'
import { cn } from '@/lib/utils'

function TopBar() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  const dateStr = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    timeZone: 'Europe/Istanbul',
  }).format(now)
  return (
    <div className="border-b border-hairline bg-paper">
      <div className="mx-auto flex h-9 max-w-ays items-center justify-between gap-4 px-4 md:px-6">
        <span className="truncate text-[12px] text-ink-2">{dateStr}</span>
        <Link to="/about" className="text-[12px] font-medium text-ink-2 hover:text-ink">About</Link>
      </div>
    </div>
  )
}

export default function Navbar({
  onSearch,
  onMenu,
}: {
  onSearch: () => void
  onMenu: () => void
}) {
  const site = useSite()
  const nav = useNav()

  return (
    <>
      <TopBar />
      <div className="border-b border-hairline bg-paper">
        <div className="relative mx-auto flex max-w-ays items-center justify-between gap-4 px-4 py-5 md:px-6 md:py-6">
          <button
            onClick={onMenu}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center text-ink lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link
            to="/"
            className="font-serif text-[36px] font-semibold leading-none tracking-[-0.02em] text-ink md:text-[52px] md:absolute md:left-1/2 md:-translate-x-1/2"
            style={{ fontFamily: 'Newsreader, Georgia, serif' }}
            aria-label={`${site.name} home`}
          >
            {site.name || 'AYS News'}
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={onSearch}
              aria-label="Search"
              className="flex h-9 items-center gap-2 border border-ink px-3 text-[12px] font-semibold tracking-wide text-ink"
            >
              <Search className="h-4 w-4" />
              <span className="hidden md:inline">Search</span>
            </button>
          </div>
        </div>
      </div>
      <nav className="sticky top-0 z-50 border-b border-ink bg-paper" aria-label="Primary">
        <div className="mx-auto hidden h-[42px] max-w-ays items-center justify-center gap-6 px-4 md:px-6 lg:flex">
          {nav.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'text-[13px] font-medium text-ink hover:underline hover:underline-offset-4',
                  isActive && 'shadow-[inset_0_-2px_0_#0E0F13]',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  )
}
