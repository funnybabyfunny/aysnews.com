import { AnimatePresence, motion } from 'framer-motion'
import { Check, Facebook, Link2, Linkedin, Mail, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { EASE_OUT_EXPO } from './Reveal'

/** §6.16 · Sticky left share rail; appears after 600px scroll; copy → toast. */
export default function ShareRail({ title = 'AYS story' }: { title?: string }) {
  const [visible, setVisible] = useState(false)
  const [toast, setToast] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
    } catch {
      /* clipboard unavailable — still show confirmation per spec demo */
    }
    setToast(true)
    setTimeout(() => setToast(false), 2400)
  }

  const url = typeof window !== 'undefined' ? window.location.href : ''
  const items = [
    { icon: X, label: 'Share on X', href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` },
    { icon: Facebook, label: 'Share on Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { icon: Linkedin, label: 'Share on LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { icon: Mail, label: 'Share by email', href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}` },
  ]

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="sticky top-28 flex w-10 flex-col gap-px border border-hairline bg-surface"
            aria-label="Share this story"
          >
            {items.map(({ icon: Icon, label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center border-b border-hairline text-ink-3 transition-colors duration-150 hover:bg-paper hover:text-blue"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
            <button
              onClick={copy}
              aria-label="Copy link"
              className="flex h-10 w-10 items-center justify-center text-ink-3 transition-colors duration-150 hover:bg-paper hover:text-blue"
            >
              {toast ? <Check className="h-4 w-4 text-up" /> : <Link2 className="h-4 w-4" />}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 bg-ink px-4 py-2 font-mono text-[12px] uppercase tracking-[0.08em] text-paper"
            role="status"
          >
            Link copied
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
