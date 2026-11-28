import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useNav } from '@/lib/categories'
import { cn } from '@/lib/utils'
import { EASE_OUT_EXPO } from './Reveal'

/** §6.15 · Left drawer 85vw, nav links stagger 40ms, sections accordion, scrim ink/50. */
export default function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNav()
  const [accOpen, setAccOpen] = useState(false)
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-ink/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
          />
          <motion.aside
            className="absolute left-0 top-0 flex h-full w-[85vw] max-w-sm flex-col bg-surface"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            role="dialog"
            aria-label="Menu"
          >
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
              <Link to="/" onClick={onClose} className="font-serif text-[20px] font-semibold text-ink" style={{ fontFamily: "Newsreader, Georgia, serif" }}>AYS News</Link>
              <button onClick={onClose} aria-label="Close menu" className="flex h-9 w-9 items-center justify-center text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-4" aria-label="Mobile">
              <ul className="space-y-1">
                {nav.map((item, i) => (
                  <motion.li
                    key={item.label}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.06 + i * 0.04, ease: EASE_OUT_EXPO }}
                  >
                    <Link
                      to={item.path}
                      onClick={onClose}
                      className="flex items-center gap-2 py-2.5 font-display text-[19px] font-semibold text-ink"
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-4 border-t border-hairline pt-4">
                <button
                  onClick={() => setAccOpen((o) => !o)}
                  aria-expanded={accOpen}
                  className="flex w-full items-center justify-between py-2 font-mono text-[12px] uppercase tracking-[0.14em] text-ink-3"
                >
                  More sections
                  <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', accOpen && 'rotate-180')} />
                </button>
                <AnimatePresence initial={false}>
                  {accOpen && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                      className="overflow-hidden"
                    >
                      {[{label:'About', to:'/about'},{label:'Editorial standards', to:'/standards'},{label:'News Desk', to:'/desk'},{label:'Contact', to:'/about'}].map((s) => (
                        <li key={s.label}>
                          <Link to={s.to} onClick={onClose} className="block py-2 text-[15px] text-ink-2 hover:text-blue">
                            {s.label}
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </nav>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
