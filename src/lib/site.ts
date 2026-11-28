/**
 * Site identity.
 *
 * DEFAULTS below are the compile-time fallback. content/site/settings.json
 * (compiled to /data/settings.json) overrides them at load and every
 * component using useSite() re-renders.
 * Note: public/logo.svg (favicon) and the index.html <title> are static files.
 */
import { useSyncExternalStore } from 'react'

export interface SiteLink {
  label: string
  to: string
}
export interface SiteFooterColumn {
  title: string
  links: SiteLink[]
}
export interface SiteSettings {
  /** Full name — masthead wordmark, footer imprint, structured data. */
  name: string
  /** Compact mark — watermark, aria-labels, page titles. */
  shortName: string
  /** Letter(s) inside the square logo block. */
  initial: string
  /** Masthead tagline. */
  tagline: string
  /** One-line description — footer lede. */
  description: string
  footer: {
    /** Mono micro-line (reserved — not rendered by the BBC-style footer). */
    microline: string
    /** Sentence in the copyright bar (e.g. the external-sites disclaimer). */
    note: string
    /** Editable link groups — the footer renders all their links as one flat legal/utility row. */
    columns: SiteFooterColumn[]
  }
}

export const DEFAULT_SITE: SiteSettings = {
  name: 'AYS News',
  shortName: 'AYS',
  initial: 'A',
  tagline: 'Awareness · Youth · Society',
  description: 'AYS News is an independent international news desk covering world, politics, business, technology, science, sport and culture.',
  footer: {
    microline: 'Independent international news',
    note: 'AYS is not responsible for the content of external sites.',
    columns: [
      {
        title: 'Links',
        links: [
          { label: 'Terms of Use', to: '/about' },
          { label: 'About AYS', to: '/about' },
          { label: 'Privacy Policy', to: '/about' },
          { label: 'Cookies', to: '/about' },
          { label: 'Accessibility Help', to: '/about' },
          { label: 'Contact AYS', to: '/about' },
          { label: 'Advertise with us', to: '/about' },
          { label: 'AYS Verify', to: '/about' },
          { label: 'Help & FAQs', to: '/about' },
          { label: 'Content Index', to: '/about' },
        ],
      },
    ],
  },
}

/** Static fallback (compile-time identity). Prefer useSite() in components. */
export const SITE = DEFAULT_SITE

/* ---- tiny external store so any component can subscribe without a provider ---- */

let current: SiteSettings = DEFAULT_SITE
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
const getSnapshot = () => current

function mergeSettings(patch: Partial<SiteSettings>): SiteSettings {
  return {
    ...DEFAULT_SITE,
    ...patch,
    footer: { ...DEFAULT_SITE.footer, ...(patch.footer ?? {}) },
  }
}

/** Push new settings into the store (admin panel calls this after saving). */
export function applySiteSettings(patch: Partial<SiteSettings>) {
  current = mergeSettings(patch)
  listeners.forEach((fn) => fn())
}

let started = false
/** Fetch runtime settings once per session; no-op on pure-static deploys. */
export function startSiteSync() {
  if (started) return
  started = true
  fetch('/data/settings.json', { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((s) => {
      if (s && typeof s === 'object') applySiteSettings(s as Partial<SiteSettings>)
    })
    .catch(() => {})
}

/** Reactive site identity — re-renders when admin/MCP changes settings. */
export function useSite(): SiteSettings {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
