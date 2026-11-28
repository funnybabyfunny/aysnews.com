/**
 * Content client — the site is fully static. Articles live as JSON files in
 * content/articles/ and are compiled at build time (scripts/build-static.mjs)
 * into /data/*.json. Every helper fails soft (returns null / []), so a missing
 * file renders an empty state rather than crashing.
 */
import type { Story } from '@/lib/data'

export interface RemoteArticle {
  id: string
  slug: string
  headline: string
  standfirst: string
  summary: string
  category: string
  kicker: string
  tags: string[]
  body: string[]
  sources?: { name: string; url: string }[]
  image: { url: string; caption: string; credit: string } | null
  city: string
  author: string
  authorRole: string
  breaking: boolean
  published: boolean
  createdAt: string
  updatedAt: string
  publishedAt: string | null
}

export interface RemoteBreaking {
  active: boolean
  headline: string
  link: string
  updatedAt?: string
}

async function get<T>(path: string): Promise<T | null> {
  try {
    const r = await fetch(path, { headers: { Accept: 'application/json' } })
    if (!r.ok) return null
    return (await r.json()) as T
  } catch {
    return null
  }
}

export const fetchBreaking = () => get<RemoteBreaking>('/data/breaking.json')

export interface RemoteAbout {
  headline: string
  standfirst: string
  stats: string
  email: string
  standards: { id: string; title: string; body: string }[]
}

export const fetchAbout = () => get<RemoteAbout>('/data/about.json')

export const fetchRemoteArticle = (slug: string) =>
  /^[a-z0-9-]+$/i.test(slug) ? get<RemoteArticle>(`/data/articles/${slug}.json`) : Promise.resolve(null)

let listCache: Promise<RemoteArticle[]> | null = null

/** All published articles (newest first), optionally filtered to one category. */
export async function fetchRemoteArticles(category?: string): Promise<RemoteArticle[]> {
  listCache ??= get<RemoteArticle[]>('/data/articles.json').then((l) => (Array.isArray(l) ? l : []))
  const all = await listCache
  return category ? all.filter((a) => a.category === category) : all
}

const labelOf = (slug: string) =>
  slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

/** Newsroom clock: Europe/Istanbul (GMT+3). Names kept for backward compatibility. */
const gmt = (iso: string | null, opts: Intl.DateTimeFormatOptions) =>
  iso ? new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'Europe/Istanbul' }).format(new Date(iso)) : ''

export const timeGMT = (iso: string | null) => (iso ? `${gmt(iso, { hour: '2-digit', minute: '2-digit', hour12: false })} GMT+3` : '')

export const hhmm = (iso: string | null) => (iso ? gmt(iso, { hour: '2-digit', minute: '2-digit', hour12: false }) : '')

/** Human "x ago" / date for a card dateline. */
export function ago(iso: string | null): string {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m} min ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d}d ago`
  return gmt(iso, { day: 'numeric', month: 'short' })
}

/** Map a backend article onto the Story shape the card components render. */
export function remoteToStory(a: RemoteArticle): Story {
  return {
    id: a.id,
    slug: a.slug,
    kicker: (a.kicker || labelOf(a.category)).toUpperCase(),
    headline: a.headline,
    standfirst: a.standfirst || undefined,
    summary: a.summary || a.standfirst || undefined,
    section: a.category,
    dateline: { city: (a.city || 'AYS').toUpperCase(), timeGMT: ago(a.publishedAt ?? a.createdAt) },
    updatedAt: undefined,
    hero: a.image ? { asset: a.image.url, caption: a.image.caption || undefined, credit: a.image.credit || undefined } : undefined,
  }
}

