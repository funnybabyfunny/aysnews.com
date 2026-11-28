// Institutional About copy used to live here (leadership, bureaus, timeline).
// The live /about page is now a plain desk description in src/pages/About.tsx
// and no longer imports this module. Types are kept so existing re-exports compile.

export const MISSION_STATS = ''
export const NEWSROOM_STATS: { label: string; value: number; decimals?: number; suffix?: string }[] = []

export interface StandardItem {
  id: string
  title: string
  body: string
  /** Show the DISCLOSED AI USE sample chip (AI-in-our-newsroom panel). */
  chip?: boolean
}

export const STANDARDS: StandardItem[] = []

export interface Bureau {
  city: string
  focus: string
  chief?: string
  lon: number
  lat: number
  hq?: boolean
}
export const BUREAU_LIST: Bureau[] = []

export interface Leader {
  name: string
  title: string
  mandate: string
  slug: string
  bio: string[]
  portrait?: string
}
export const LEADERSHIP: Leader[] = []

export interface Milestone {
  date: string
  title: string
  body: string
  image?: string
}
export const TIMELINE: Milestone[] = []

export const CORRECTION_SAMPLE = { date: '', body: '' }
export const TRUST_LINKS = { tipsMailto: 'mailto:newsroom@aysnews.com', careersTo: '/about', email: 'newsroom@aysnews.com' }
