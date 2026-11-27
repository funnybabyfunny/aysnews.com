/**
 * Build-time content store — articles, categories, breaking state.
 * Used only by scripts/build-static.mjs, which points DATA_DIR at a temporary
 * db.json compiled from content/. Nothing runs on a server.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data')
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads')
const DB_FILE = path.join(DATA_DIR, 'db.json')

/** Seed categories mirror the SPA's topic routes (src/lib/data/core.ts NAV_SECTIONS). */
const SEED_CATEGORIES = [
  { slug: 'world', label: 'World' },
  { slug: 'politics', label: 'Politics' },
  { slug: 'business', label: 'Business' },
  { slug: 'technology', label: 'Technology' },
  { slug: 'science', label: 'Science' },
  { slug: 'sport', label: 'Sport' },
  { slug: 'culture', label: 'Culture' },
]

const SEED_BREAKING = {
  active: false,
  headline: '',
  link: '/',
  updatedAt: null,
}

/** About page content — editable by the ADMIN ONLY (never exposed over MCP). */
const SEED_ABOUT = {
  headline: 'Awareness. Youth. Society.',
  standfirst:
    "AYS — Awareness, Youth, Society — is a worldwide news agency for the generation shaping what comes next: science, industry, politics and people. 240 journalists. Eleven bureaus. One standard: verified, or it doesn't run.",
  stats: 'EST. 2023 · 11 BUREAUS · 6 LANGUAGES · 58 COUNTRIES',
  email: 'tips@aysnews.com',
  standards: [
          {
                "id": "accuracy",
                "title": "Accuracy first",
                "body": "Two-source rule for all claims of capability. Benchmark results are reproduced or independently verified before publication wherever possible, and every number in an AYS story carries a named source and a timestamp."
          },
          {
                "id": "impartiality",
                "title": "Impartiality",
                "body": "AYS holds no equity in any company we cover. Staff may not hold individual positions in AI companies, and all outside income is declared to the standards editor and logged in a public register."
          },
          {
                "id": "sourcing",
                "title": "Sourcing & anonymity",
                "body": "Anonymous sources require editor sign-off, a documented justification, and corroboration. We tell readers why anonymity was granted and what we did to verify the claim independently."
          },
          {
                "id": "ai-newsroom",
                "title": "AI in our newsroom",
                "body": "Every story is reported and written by journalists. We disclose any machine assistance — transcription, translation, data processing — in a tag on the story. No exceptions."
          },
          {
                "id": "corrections",
                "title": "Corrections",
                "body": "Errors are corrected prominently, timestamped, and logged publicly. Our corrections log is permanent, and material corrections are flagged to subscribers who read the original story."
          }
    ],
}

/** Runtime site identity — mirrors src/lib/site.ts DEFAULT_SITE. */
const SEED_SETTINGS = {
  name: 'AYS News',
  shortName: 'AYS',
  initial: 'A',
  tagline: 'Awareness · Youth · Society',
  description: 'AYS — Awareness, Youth, Society. Independent journalism for a connected world.',
  footer: {
    microline: 'Est. 2026 · Geneva · 6 editions',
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

let db = null

/**
 * True when the baseline set has never been restored AND there is nothing to show.
 * Keyed on a persisted stamp, not on the store file's existence: a deploy can leave
 * an empty db.json behind, and that must still count as needing a restore. Once the
 * stamp is set the restore never runs again, so deliberately emptying the site sticks.
 */
export function needsBaselineRestore() {
  ensureLoaded()
  return !db.restoredAt && db.articles.length === 0
}

/** Record that the baseline restore has run, so it never repeats. */
export function markBaselineRestored() {
  ensureLoaded()
  db.restoredAt = new Date().toISOString()
  persist()
}

function ensureLoaded() {
  if (db) return db
  mkdirSync(DATA_DIR, { recursive: true })
  mkdirSync(UPLOADS_DIR, { recursive: true })
  if (existsSync(DB_FILE)) {
    db = JSON.parse(readFileSync(DB_FILE, 'utf8'))
    db.articles ??= []
    // migrate pre-pipeline articles to the status model
    for (const a of db.articles) {
      a.status ??= a.published ? 'published' : 'submitted'
      a.priority ??= 'normal'
      a.sources ??= []
      a.editorNotes ??= ''
      a.desk ??= ''
    }
    db.pitches ??= []
    db.categories ??= [...SEED_CATEGORIES]
    db.breaking ??= { ...SEED_BREAKING }
    db.settings ??= structuredClone(SEED_SETTINGS)
    db.about ??= structuredClone(SEED_ABOUT)
  } else {
    db = {
      articles: [],
      pitches: [],
      categories: [...SEED_CATEGORIES],
      breaking: { ...SEED_BREAKING },
      settings: structuredClone(SEED_SETTINGS),
      about: structuredClone(SEED_ABOUT),
    }
    persist()
  }
  return db
}

function persist() {
  const tmp = `${DB_FILE}.tmp`
  writeFileSync(tmp, JSON.stringify(db, null, 2))
  renameSync(tmp, DB_FILE)
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'story'
}

function uniqueSlug(base, excludeId) {
  ensureLoaded()
  let slug = base
  let n = 2
  while (db.articles.some((a) => a.slug === slug && a.id !== excludeId)) slug = `${base}-${n++}`
  return slug
}

/* ---------------- articles ---------------- */

const clean = (v) => (typeof v === 'string' ? v.trim() : v)

export function listArticles({ all = false, category = null, status = null } = {}) {
  ensureLoaded()
  return db.articles
    .filter((a) => (status ? a.status === status : all ? true : a.published))
    .filter((a) => (category ? a.category === category : true))
    .sort((a, b) => (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt))
}

/* ---- editorial pipeline: desks submit -> editor-in-chief publishes or archives ---- */

/** Submission queue, high priority first, then newest submissions. */
export function listQueue() {
  ensureLoaded()
  return db.articles
    .filter((a) => a.status === 'submitted')
    .sort((a, b) =>
      (b.priority === 'high' ? 1 : 0) - (a.priority === 'high' ? 1 : 0) || b.createdAt.localeCompare(a.createdAt),
    )
}

export function listArchive({ limit = 100 } = {}) {
  ensureLoaded()
  return db.articles
    .filter((a) => a.status === 'archived')
    .sort((a, b) => (b.archivedAt || b.updatedAt).localeCompare(a.archivedAt || a.updatedAt))
    .slice(0, limit)
}

/* ---------------- pitches: desks scout stories, the editor-in-chief writes ---------------- */

/** A desk pitches a story: working title, short telling, source links. No article yet. */
export function submitPitch(input) {
  ensureLoaded()
  const title = clean(input.title)
  if (!title) throw httpError(400, 'title is required (working headline)')
  const summary = clean(input.summary)
  if (!summary) throw httpError(400, 'summary is required — a few sentences on what the story is and why it matters')
  const category = clean(input.category) || 'world'
  if (!db.categories.some((c) => c.slug === category))
    throw httpError(400, `unknown category "${category}" — see /api/categories`)
  const sources = normalizeSources(input.sources)
  if (!sources.length) throw httpError(400, 'sources are required — the links the story is based on (name + url)')
  const pitch = {
    id: randomUUID(),
    title: title.slice(0, 200),
    summary: summary.slice(0, 2000),
    category,
    sources,
    priority: input.priority === 'high' ? 'high' : 'normal',
    desk: clean(input.desk) || '',
    status: 'pending', // -> 'picked' (written & published) | 'archived' (rejected, with reason)
    articleSlug: null,
    archiveReason: '',
    createdAt: new Date().toISOString(),
    decidedAt: null,
  }
  db.pitches.unshift(pitch)
  persist()
  return pitch
}

/** Pitch list — high priority first, then newest. status: pending|picked|archived|all. */
export function listPitches({ status = 'pending', limit = 100 } = {}) {
  ensureLoaded()
  return db.pitches
    .filter((p) => (status === 'all' ? true : p.status === status))
    .sort(
      (a, b) =>
        (b.priority === 'high' ? 1 : 0) - (a.priority === 'high' ? 1 : 0) || b.createdAt.localeCompare(a.createdAt),
    )
    .slice(0, limit)
}

/** Editor's decision on a pitch: picked (link the published article) or archived (with reason). */
export function resolvePitch(id, { action, articleSlug, reason } = {}) {
  ensureLoaded()
  const pitch = db.pitches.find((p) => p.id === id)
  if (!pitch) throw httpError(404, 'pitch not found')
  if (action === 'picked') {
    pitch.status = 'picked'
    pitch.articleSlug = clean(articleSlug) || ''
  } else if (action === 'archived') {
    pitch.status = 'archived'
    pitch.archiveReason = clean(reason) || ''
  } else {
    throw httpError(400, 'action must be "picked" or "archived"')
  }
  pitch.decidedAt = new Date().toISOString()
  persist()
  return pitch
}

/** Move a submission (or an unpublished article) to the archive. */
export function archiveArticle(slugOrId, reason = '') {
  ensureLoaded()
  const article = getArticle(slugOrId)
  if (!article) throw httpError(404, 'article not found')
  article.status = 'archived'
  article.published = false
  article.archivedAt = new Date().toISOString()
  article.archiveReason = clean(reason) || ''
  article.updatedAt = article.archivedAt
  if (db.breaking.link === `/article/${article.slug}`) db.breaking = { ...db.breaking, active: false }
  persist()
  return article
}

export function getArticle(slugOrId) {
  ensureLoaded()
  return db.articles.find((a) => a.id === slugOrId || a.slug === slugOrId) ?? null
}

export function createArticle(input) {
  ensureLoaded()
  const headline = clean(input.headline)
  if (!headline) throw httpError(400, 'headline is required')
  const body = normalizeBody(input.body)
  if (!body.length) throw httpError(400, 'body is required (string or array of paragraphs)')
  const category = clean(input.category) || 'world'
  if (!db.categories.some((c) => c.slug === category))
    throw httpError(400, `unknown category "${category}" — see /api/categories`)

  const now = new Date().toISOString()
  // editorial pipeline: status 'submitted' parks the piece in the review queue
  const status = input.status === 'submitted' ? 'submitted' : input.published !== false ? 'published' : 'submitted'
  const published = status === 'published'
  const article = {
    id: randomUUID(),
    slug: uniqueSlug(slugify(input.slug || headline)),
    headline,
    standfirst: clean(input.standfirst) || '',
    summary: clean(input.summary) || '',
    category,
    kicker: clean(input.kicker) || '',
    tags: normalizeTags(input.tags),
    body,
    image: normalizeImage(input.image),
    city: clean(input.city) || '',
    author: clean(input.author) || '',
    authorRole: clean(input.authorRole) || '',
    breaking: Boolean(input.breaking),
    status,
    priority: input.priority === 'high' ? 'high' : 'normal',
    sources: normalizeSources(input.sources),
    editorNotes: clean(input.editorNotes) || '',
    desk: clean(input.desk) || '',
    published,
    createdAt: now,
    updatedAt: now,
    publishedAt: published ? now : null,
  }
  db.articles.unshift(article)
  if (article.breaking && article.published) promoteBreaking(article)
  persist()
  return article
}

export function updateArticle(slugOrId, patch) {
  ensureLoaded()
  const article = getArticle(slugOrId)
  if (!article) throw httpError(404, 'article not found')
  if (patch.headline !== undefined) {
    const h = clean(patch.headline)
    if (!h) throw httpError(400, 'headline cannot be empty')
    article.headline = h
  }
  if (patch.slug !== undefined) article.slug = uniqueSlug(slugify(patch.slug), article.id)
  if (patch.body !== undefined) {
    const body = normalizeBody(patch.body)
    if (!body.length) throw httpError(400, 'body cannot be empty')
    article.body = body
  }
  if (patch.category !== undefined) {
    const cat = clean(patch.category)
    if (!db.categories.some((c) => c.slug === cat)) throw httpError(400, `unknown category "${cat}"`)
    article.category = cat
  }
  for (const key of ['standfirst', 'summary', 'kicker', 'city', 'author', 'authorRole'])
    if (patch[key] !== undefined) article[key] = clean(patch[key]) || ''
  if (patch.tags !== undefined) article.tags = normalizeTags(patch.tags)
  if (patch.image !== undefined) article.image = normalizeImage(patch.image)
  if (patch.breaking !== undefined) article.breaking = Boolean(patch.breaking)
  if (patch.sources !== undefined) article.sources = normalizeSources(patch.sources)
  if (patch.editorNotes !== undefined) article.editorNotes = clean(patch.editorNotes) || ''
  if (patch.priority !== undefined) article.priority = patch.priority === 'high' ? 'high' : 'normal'
  if (patch.published !== undefined) {
    const p = Boolean(patch.published)
    if (p && !article.published) article.publishedAt = new Date().toISOString()
    article.published = p
    article.status = p ? 'published' : article.status === 'archived' ? 'archived' : 'submitted'
  }
  article.updatedAt = new Date().toISOString()
  if (article.breaking && article.published) promoteBreaking(article)
  persist()
  return article
}

export function deleteArticle(slugOrId) {
  ensureLoaded()
  const i = db.articles.findIndex((a) => a.id === slugOrId || a.slug === slugOrId)
  if (i === -1) throw httpError(404, 'article not found')
  const [removed] = db.articles.splice(i, 1)
  if (db.breaking.link === `/article/${removed.slug}`) db.breaking = { ...db.breaking, active: false }
  persist()
  return removed
}

/* ---------------- categories ---------------- */

export function listCategories() {
  ensureLoaded()
  return db.categories
}

export function createCategory({ label, slug }) {
  ensureLoaded()
  const l = clean(label)
  if (!l) throw httpError(400, 'label is required')
  const s = slugify(slug || l)
  if (db.categories.some((c) => c.slug === s)) throw httpError(409, `category "${s}" already exists`)
  const cat = { slug: s, label: l }
  db.categories.push(cat)
  persist()
  return cat
}

export function deleteCategory(slug) {
  ensureLoaded()
  const i = db.categories.findIndex((c) => c.slug === slug)
  if (i === -1) throw httpError(404, 'category not found')
  if (db.articles.some((a) => a.category === slug))
    throw httpError(409, 'category has articles — move or delete them first')
  const [removed] = db.categories.splice(i, 1)
  persist()
  return removed
}

/* ---------------- breaking ---------------- */

export function getBreaking() {
  ensureLoaded()
  return db.breaking
}

export function setBreaking({ active = true, headline, link } = {}) {
  ensureLoaded()
  if (active && !clean(headline) && !clean(db.breaking.headline)) throw httpError(400, 'headline is required')
  db.breaking = {
    active: Boolean(active),
    headline: clean(headline) ?? db.breaking.headline,
    link: clean(link) ?? db.breaking.link ?? '/',
    updatedAt: new Date().toISOString(),
  }
  // keep article breaking flags in sync: only the promoted article stays flagged
  for (const a of db.articles) a.breaking = db.breaking.active && db.breaking.link === `/article/${a.slug}`
  persist()
  return db.breaking
}

function promoteBreaking(article) {
  db.breaking = {
    active: true,
    headline: article.headline,
    link: `/article/${article.slug}`,
    updatedAt: new Date().toISOString(),
  }
  for (const a of db.articles) a.breaking = a.id === article.id
}

/* ---------------- settings (site identity + footer) ---------------- */

export function getSettings() {
  ensureLoaded()
  return db.settings
}

const str = (v, max) => {
  if (typeof v !== 'string') throw httpError(400, 'settings fields must be strings')
  return v.trim().slice(0, max)
}

export function updateSettings(patch = {}) {
  ensureLoaded()
  const s = db.settings
  if (patch.name !== undefined) s.name = str(patch.name, 80) || s.name
  if (patch.shortName !== undefined) s.shortName = str(patch.shortName, 12) || s.shortName
  if (patch.initial !== undefined) s.initial = str(patch.initial, 3) || s.initial
  if (patch.tagline !== undefined) s.tagline = str(patch.tagline, 120)
  if (patch.description !== undefined) s.description = str(patch.description, 200)
  if (patch.footer !== undefined && typeof patch.footer === 'object') {
    const f = patch.footer
    if (f.microline !== undefined) s.footer.microline = str(f.microline, 120)
    if (f.note !== undefined) s.footer.note = str(f.note, 240)
    if (f.columns !== undefined) {
      if (!Array.isArray(f.columns)) throw httpError(400, 'footer.columns must be an array')
      s.footer.columns = f.columns.slice(0, 6).map((col) => ({
        title: str(col?.title ?? '', 40) || 'Links',
        links: (Array.isArray(col?.links) ? col.links : []).slice(0, 12).map((l) => ({
          label: str(l?.label ?? '', 60) || 'Link',
          to: str(l?.to ?? '', 200) || '/',
        })),
      }))
    }
  }
  persist()
  return s
}

/* ---------------- about page (admin only) ---------------- */

export function getAbout() {
  ensureLoaded()
  return db.about
}

export function updateAbout(patch = {}) {
  ensureLoaded()
  const a = db.about
  if (patch.headline !== undefined) a.headline = str(patch.headline, 160)
  if (patch.standfirst !== undefined) a.standfirst = str(patch.standfirst, 600)
  if (patch.stats !== undefined) a.stats = str(patch.stats, 200)
  if (patch.email !== undefined) a.email = str(patch.email, 160)
  if (patch.standards !== undefined) {
    if (!Array.isArray(patch.standards)) throw httpError(400, 'standards must be an array')
    a.standards = patch.standards.slice(0, 12).map((st) => ({
      id: str(st?.id ?? '', 40) || slugify(str(st?.title ?? 'standard', 80)),
      title: str(st?.title ?? '', 80) || 'Standard',
      body: str(st?.body ?? '', 800),
    }))
  }
  persist()
  return a
}

/* ---------------- helpers ---------------- */

function normalizeBody(body) {
  if (Array.isArray(body)) return body.map((p) => String(p).trim()).filter(Boolean)
  if (typeof body === 'string')
    return body
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
  return []
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
  if (typeof tags === 'string')
    return tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8)
  return []
}

/** Desk-supplied source list: [{name, url}] (or plain strings), max 8 entries. */
function normalizeSources(sources) {
  if (!Array.isArray(sources)) return []
  const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  return sources
    .map((s) => (typeof s === 'string' ? { name: str(s, 120), url: '' } : { name: str(s?.name, 120), url: str(s?.url, 400) }))
    .filter((s) => s.name || s.url)
    .slice(0, 8)
}

function normalizeImage(image) {
  if (!image || typeof image !== 'object' || !clean(image.url)) return null
  return { url: clean(image.url), caption: clean(image.caption) || '', credit: clean(image.credit) || '' }
}

export function httpError(status, message) {
  const err = new Error(message)
  err.status = status
  return err
}
