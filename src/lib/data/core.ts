// AYS content model — shared types + helpers used by the card/kicker components.
// (Editorial content now comes from the newsroom API; see src/lib/newsroom.ts.)

export type Label = 'ANALYSIS' | 'OPINION' | 'EXPLAINER' | 'AYS VERIFY' | 'LIVE' | 'BREAKING'

/** Optional additive signal chip on a story card. */
export interface StorySignal {
  entity: string
  kind: 'model' | 'benchmark' | 'index' | 'company' | 'policy'
  label: string
  value: string
  delta?: number
  link: string
  tooltip?: string
}

export interface Story {
  id: string
  slug: string
  kicker: string
  headline: string
  standfirst?: string
  summary?: string
  section: string
  labels?: Label[]
  dateline?: { city: string; timeGMT: string }
  updatedAt?: string
  readMinutes?: number
  hero?: { asset: string; caption?: string; credit?: string }
  signals?: StorySignal[]
}

/** Sections that earn a special kicker node. Empty for a general-news brand
 * (kept as an extension point — add section labels here to accent them). */
export const AI_CORE_SECTIONS: readonly string[] = []

export const isAiCore = (kicker: string) =>
  AI_CORE_SECTIONS.some((s) => s.toUpperCase() === kicker.toUpperCase())

export const articlePath = (slug: string) => `/article/${slug}`
