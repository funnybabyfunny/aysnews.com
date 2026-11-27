import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { startSiteSync } from '@/lib/site'
import { ThemeProvider } from '@/lib/theme'
import BreakingTicker from './BreakingTicker'
import Footer from './Footer'
import MobileDrawer from './MobileDrawer'
import Navbar from './Navbar'
import SearchOverlay from './SearchOverlay'
import SmoothScroll from './SmoothScroll'

/**
 * App shell. Layout-route pattern (react-dev.md §Layout+routing contract, pattern B):
 * this component renders <Outlet/>, and App.tsx nests all page routes under it.
 * Navbar is sticky (normal flow) — pages need no nav-height offset.
 */
export default function Layout() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // pull runtime site identity (admin/MCP-editable) — no-op on static deploys
  useEffect(() => startSiteSync(), [])

  // ⌘K / Ctrl+K global search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <ThemeProvider>
      <SmoothScroll>
        <div className="flex min-h-[100dvh] flex-col bg-paper text-ink transition-colors duration-200">
          <BreakingTicker />
          <Navbar onSearch={() => setSearchOpen(true)} onMenu={() => setDrawerOpen(true)} />
          <main id="main" className="flex-1">
            <Outlet />
          </main>
          <Footer />
          <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
          <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        </div>
      </SmoothScroll>
    </ThemeProvider>
  )
}
