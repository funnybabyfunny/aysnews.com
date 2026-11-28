import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router'
import { useNav } from '@/lib/categories'
import { useSite } from '@/lib/site'
import { getLenis } from './SmoothScroll'

const SOCIAL = [
  { label: 'X', href: 'https://x.com/aysnews' },
  { label: 'Facebook', href: 'https://facebook.com/aysnews' },
  { label: 'Instagram', href: 'https://instagram.com/aysnews' },
  { label: 'YouTube', href: 'https://youtube.com/@aysnews' },
  { label: 'LinkedIn', href: 'https://linkedin.com/company/aysnews' },
]

/**
 * BBC-style footer in the AYS type system: flat primary section links,
 * follow row, flat legal/utility links (admin-editable via site settings),
 * copyright + external-linking note. Ink background, hairline dividers.
 */
export default function Footer() {
  const site = useSite()
  const nav = useNav()
  const primaryLinks = [
    { label: 'Home', to: '/' },
    ...nav.map((n) => ({ label: n.label, to: n.path })),
    { label: 'About', to: '/about' },
    { label: 'Editorial standards', to: '/standards' },
    { label: 'News Desk', to: '/desk' },
  ]
  // legal/utility row — all links from the runtime-editable settings columns, flattened
  const legalLinks = site.footer.columns.flatMap((c) => c.links)
  const toTop = () => {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { duration: 1.2 })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="bg-ink text-paper" aria-label="Footer">
      <div className="mx-auto max-w-ays px-4 pb-8 pt-12 md:px-6">
        <Link to="/" className="font-serif text-[28px] font-semibold tracking-[-0.02em] text-paper" style={{ fontFamily: 'Newsreader, Georgia, serif' }}>
          {site.name || 'AYS News'}
        </Link>
        <p className="mt-3 max-w-xl text-[13px] leading-5 text-paper/70">
          A worldwide news agency. Awareness, Youth, Society.
        </p>

        {/* primary section links */}
        <nav aria-label="Footer sections" className="mt-8">
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {primaryLinks.map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  className="font-display text-[13.5px] font-semibold text-paper/85 transition-colors duration-150 hover:text-paper hover:underline underline-offset-4"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* follow row */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-paper/15 pt-5">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/45">Follow {site.shortName} on:</span>
          {SOCIAL.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="font-display text-[13px] font-semibold text-paper/70 transition-colors duration-150 hover:text-paper hover:underline underline-offset-4"
            >
              {s.label}
            </a>
          ))}
        </div>

        {/* legal / utility links (admin-editable via Site settings) */}
        <nav aria-label="Footer legal" className="mt-5 border-t border-paper/15 pt-5">
          <ul className="flex flex-wrap gap-x-5 gap-y-2.5">
            {legalLinks.map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  className="text-[12.5px] text-paper/60 transition-colors duration-150 hover:text-paper hover:underline underline-offset-4"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* copyright bar */}
        <div className="mt-6 flex flex-col gap-3 border-t border-paper/15 pt-5 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[80ch] font-mono text-[11.5px] leading-relaxed tracking-[0.02em] text-paper/50">
            Copyright © {new Date().getFullYear()} {site.shortName}. All rights reserved.{' '}
            {site.footer.note}{' '}
            <Link to="/about" className="underline underline-offset-4 transition-colors duration-150 hover:text-paper">
              Read about our approach to external linking.
            </Link>
          </p>
          <button
            onClick={toTop}
            className="group flex shrink-0 items-center gap-2 font-mono text-[11.5px] uppercase tracking-[0.1em] text-paper/60 transition-colors duration-150 hover:text-paper"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-1" />
          </button>
        </div>
      </div>
    </footer>
  )
}
