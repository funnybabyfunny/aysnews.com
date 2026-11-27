/**
 * Live category taxonomy — the site's sections come from the newsroom API
 * (admin/MCP-editable), so adding a category in the admin panel adds it to the
 * nav, footer and home page. Falls back to DEFAULT_CATEGORIES when no backend
 * is present (pure-static deploys).
 */
import { useEffect, useState } from 'react'

export interface Category {
  slug: string
  label: string
}

export interface NavItem {
  label: string
  path: string
}

/** Compile-time fallback — mirrors the server's SEED_CATEGORIES. */
export const DEFAULT_CATEGORIES: Category[] = [
  { slug: 'world', label: 'World' },
  { slug: 'politics', label: 'Politics' },
  { slug: 'business', label: 'Business' },
  { slug: 'technology', label: 'Technology' },
  { slug: 'science', label: 'Science' },
  { slug: 'sport', label: 'Sport' },
  { slug: 'culture', label: 'Culture' },
]

let cache: Category[] | null = null

/** Reactive category list. Fetches once per session, then serves from cache. */
export function useCategories(): Category[] {
  const [cats, setCats] = useState<Category[]>(cache ?? DEFAULT_CATEGORIES)
  useEffect(() => {
    if (cache) return
    let alive = true
    fetch('/data/categories.json', { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((list) => {
        if (alive && Array.isArray(list) && list.length) {
          cache = list
          setCats(list)
        }
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  return cats
}

/** Primary nav: Latest + the site's categories. */
export function useNav(): NavItem[] {
  const cats = useCategories()
  return [
    { label: 'Latest', path: '/topics/latest' },
    ...cats.map((c) => ({ label: c.label, path: `/topics/${c.slug}` })),
  ]
}

/** Human label for a category slug (from the live list, else prettified). */
export function labelForSlug(slug: string, cats: Category[]): string {
  if (slug === 'latest') return 'Latest'
  return cats.find((c) => c.slug === slug)?.label ?? slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
