/**
 * SEO layer — everything crawlers need, generated live from the article store:
 *   · /robots.txt, /sitemap.xml, /news-sitemap.xml (Google News), /feed.xml (RSS 2.0)
 *   · server-side meta injection: per-route <title>, description, canonical,
 *     Open Graph / Twitter cards and NewsArticle JSON-LD baked into the SPA shell
 *   · real HTTP status codes (404 for unknown articles/sections, noindex on admin)
 * Set SITE_URL to override the canonical origin (default https://aysnews.com).
 */
import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { getArticle, getSettings, listArticles, listCategories } from './store.mjs'

export const SITE_URL = (process.env.SITE_URL || 'https://aysnews.com').replace(/\/+$/, '')
const CANONICAL_HOST = new URL(SITE_URL).host

/* ---------------- escaping ---------------- */

/** XML/HTML-attribute escape; also strips XML-illegal control chars (would break feeds). */
const escXml = (s) =>
  String(s ?? '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c])

const escAttr = escXml

/** JSON-LD payload safe to embed in a <script> tag. */
const ldJson = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c')

const abs = (url) => (url && !/^https?:\/\//i.test(url) ? `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}` : url)

const iso = (d) => (d ? new Date(d).toISOString() : null)

/** decodeURIComponent that returns null instead of throwing on malformed input. */
const safeDecode = (s) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return null
  }
}

const newestIso = (articles) =>
  articles.length
    ? iso(Math.max(...articles.map((a) => new Date(a.updatedAt || a.publishedAt || a.createdAt).getTime())))
    : null

const IMAGE_MIME = { png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml' }
const mimeOf = (url) => IMAGE_MIME[String(url).split('?')[0].split('.').pop()?.toLowerCase()] || 'image/jpeg'

/* ---------------- feeds & sitemaps ---------------- */

function xmlResponse(res, body) {
  res.set('Cache-Control', 'public, max-age=300')
  res.type('application/xml').send(body)
}

function sitemapXml() {
  const articles = listArticles().slice(0, 49000) // sitemap spec: max 50k URLs per file
  const latest = newestIso(articles) // real content freshness, not fetch time
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: latest, changefreq: 'hourly', priority: '1.0' },
    { loc: `${SITE_URL}/about`, changefreq: 'monthly', priority: '0.4' },
    { loc: `${SITE_URL}/standards`, changefreq: 'monthly', priority: '0.4' },
    { loc: `${SITE_URL}/desk`, changefreq: 'monthly', priority: '0.4' },
    { loc: `${SITE_URL}/topics/latest`, lastmod: latest, changefreq: 'hourly', priority: '0.8' },
    ...listCategories().map((c) => ({
      loc: `${SITE_URL}/topics/${c.slug}`,
      lastmod: newestIso(articles.filter((a) => a.category === c.slug)),
      changefreq: 'hourly',
      priority: '0.7',
    })),
    ...articles.map((a) => ({
      loc: `${SITE_URL}/article/${a.slug}`,
      lastmod: iso(a.updatedAt || a.publishedAt || a.createdAt),
      changefreq: 'daily',
      priority: '0.8',
    })),
  ]
  const body = urls
    .map((u) => {
      const parts = [`<loc>${escXml(u.loc)}</loc>`]
      if (u.lastmod) parts.push(`<lastmod>${u.lastmod}</lastmod>`)
      if (u.changefreq) parts.push(`<changefreq>${u.changefreq}</changefreq>`)
      if (u.priority) parts.push(`<priority>${u.priority}</priority>`)
      return `  <url>${parts.join('')}</url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

/** Google News sitemap — published articles from the last 48 hours (spec window). */
function newsSitemapXml() {
  const cutoff = Date.now() - 48 * 3600 * 1000
  const site = getSettings()
  const items = listArticles()
    .filter((a) => new Date(a.publishedAt || a.createdAt).getTime() >= cutoff)
    .slice(0, 1000)
  const body = items.length
    ? items
        .map(
          (a) => `  <url>
    <loc>${escXml(`${SITE_URL}/article/${a.slug}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escXml(site.name)}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${iso(a.publishedAt || a.createdAt)}</news:publication_date>
      <news:title>${escXml(a.headline)}</news:title>
    </news:news>
  </url>`,
        )
        .join('\n')
    : // no articles in the 48h window: an empty <urlset> makes Search Console report
      // "missing required tag: url", so fall back to the homepage as a plain entry
      // (Google allows non-news URLs inside a news sitemap)
      `  <url><loc>${SITE_URL}/</loc></url>`
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${body}\n</urlset>\n`
}

function rssXml() {
  const site = getSettings()
  const items = listArticles()
    .slice(0, 50)
    .map((a) => {
      const link = `${SITE_URL}/article/${a.slug}`
      const desc = a.summary || a.standfirst || ''
      return `    <item>
      <title>${escXml(a.headline)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <pubDate>${new Date(a.publishedAt || a.createdAt).toUTCString()}</pubDate>
      <category>${escXml(a.category)}</category>${a.author ? `\n      <dc:creator>${escXml(a.author)}</dc:creator>` : ''}
      <description>${escXml(desc)}</description>${a.image?.url ? `\n      <enclosure url="${escXml(abs(a.image.url))}" length="0" type="${mimeOf(a.image.url)}"/>` : ''}
    </item>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escXml(site.name)}</title>
    <link>${SITE_URL}/</link>
    <description>${escXml(site.description)}</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`
}

// NOTE: the admin route is deliberately NOT listed here — a Disallow line would
// advertise the path and stop crawlers from ever seeing its noindex meta tag.
const robotsTxt = () => `User-agent: *
Allow: /
Disallow: /api/
Disallow: /oauth/

Sitemap: ${SITE_URL}/sitemap.xml
Sitemap: ${SITE_URL}/news-sitemap.xml
`

/* ---------------- meta injection into the SPA shell ---------------- */

let templateCache = null // { html, mtimeMs } — kept as last-known-good on transient failures

function loadTemplate(distDir) {
  const file = path.join(distDir, 'index.html')
  try {
    const { mtimeMs } = statSync(file)
    if (!templateCache || templateCache.mtimeMs !== mtimeMs) {
      templateCache = { html: readFileSync(file, 'utf8'), mtimeMs } // picks up in-place rebuilds
    }
  } catch {
    // dist missing or transient read error — serve last-known-good if we have one
  }
  return templateCache?.html ?? false
}

/** Meta description shown for a route; keep ~160 chars. */
const clip = (s, n = 160) => {
  const t = String(s ?? '').trim().replace(/\s+/g, ' ')
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t
}

/**
 * Resolve a GET path to { status, title, description, canonical, og, jsonLd, noindex }.
 * Every route still serves the SPA shell — this controls only head metadata + status.
 */
function metaForPath(rawPath) {
  const site = getSettings()
  // normalize: collapse trailing slashes so /about/ resolves like /about
  // (index.mjs 301s these before we ever render, this is defense in depth)
  const reqPath = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '')
  const defaults = {
    status: 200,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    canonical: `${SITE_URL}${reqPath === '/' ? '/' : reqPath}`,
    og: { type: 'website' },
    jsonLd: null,
    noindex: false,
  }

  if (reqPath === '/' || reqPath === '') return defaults

  if (reqPath === '/about')
    return { ...defaults, title: `About — ${site.name}`, description: clip(site.description) }
  if (reqPath === '/standards')
    return { ...defaults, title: `Editorial standards — ${site.name}`, description: clip(`How ${site.name} reports, corrects and labels its journalism.`) }
  if (reqPath === '/desk')
    return { ...defaults, title: `News Desk — ${site.name}`, description: clip(`The AYS News Desk byline and how correspondents are credited.`) }


  const section = reqPath.match(/^\/(?:topics|section)\/([^/]+)$/)
  if (section) {
    const slug = safeDecode(section[1])
    if (slug === null) return { ...defaults, status: 404, noindex: true, title: `Not found — ${site.name}` }
    if (slug === 'latest')
      return { ...defaults, title: `Latest news — ${site.name}`, canonical: `${SITE_URL}/topics/latest` }
    const cat = listCategories().find((c) => c.slug === slug)
    if (!cat) return { ...defaults, status: 404, noindex: true, title: `Not found — ${site.name}` }
    return {
      ...defaults,
      title: `${cat.label} news — ${site.name}`,
      description: `The latest ${cat.label} news from ${site.name}. ${site.tagline}.`,
      canonical: `${SITE_URL}/topics/${cat.slug}`,
    }
  }

  const articleMatch = reqPath.match(/^\/article\/([^/]+)$/)
  if (articleMatch) {
    const slug = safeDecode(articleMatch[1])
    const a = slug === null ? null : getArticle(slug)
    if (!a || !a.published) return { ...defaults, status: 404, noindex: true, title: `Story not found — ${site.name}` }
    const canonical = `${SITE_URL}/article/${a.slug}`
    const description = clip(a.standfirst || a.summary || a.body[0] || '')
    return {
      status: 200,
      title: `${a.headline} — ${site.shortName}`,
      description,
      canonical,
      noindex: false,
      og: {
        type: 'article',
        image: a.image?.url ? abs(a.image.url) : null,
        imageAlt: a.image?.caption || a.headline,
        publishedTime: iso(a.publishedAt || a.createdAt),
        modifiedTime: iso(a.updatedAt),
        section: a.category,
        tags: a.tags ?? [],
      },
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: a.headline,
        description,
        ...(a.image?.url ? { image: [abs(a.image.url)] } : {}),
        datePublished: iso(a.publishedAt || a.createdAt),
        dateModified: iso(a.updatedAt || a.publishedAt || a.createdAt),
        articleSection: a.category,
        ...(a.tags?.length ? { keywords: a.tags.join(', ') } : {}),
        author: [{ '@type': a.author && a.author !== 'AYS News Desk' && a.author !== `${site.name} Staff` ? 'Person' : 'Organization', name: a.author || 'AYS News Desk' }],
        publisher: {
          '@type': 'NewsMediaOrganization',
          name: site.name,
          url: SITE_URL,
          logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo-512.png`, width: 512, height: 512 },
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        isAccessibleForFree: true,
      },
    }
  }

  // unknown route — serve the shell (client shows its 404 UI) with a real 404 status
  return { ...defaults, status: 404, noindex: true, title: `Not found — ${site.name}` }
}

function headBlock(meta) {
  const site = getSettings()
  const lines = [
    `<link rel="canonical" href="${escAttr(meta.canonical)}"/>`,
    `<meta property="og:site_name" content="${escAttr(site.name)}"/>`,
    `<meta property="og:type" content="${escAttr(meta.og?.type || 'website')}"/>`,
    `<meta property="og:title" content="${escAttr(meta.title)}"/>`,
    `<meta property="og:description" content="${escAttr(meta.description)}"/>`,
    `<meta property="og:url" content="${escAttr(meta.canonical)}"/>`,
    '<meta name="twitter:card" content="summary_large_image"/>',
    `<meta name="twitter:title" content="${escAttr(meta.title)}"/>`,
    `<meta name="twitter:description" content="${escAttr(meta.description)}"/>`,
  ]
  // every page gets a share image: the article hero, else the branded default card
  const ogImage = meta.og?.image || `${SITE_URL}/og-default.png`
  lines.push(`<meta property="og:image" content="${escAttr(ogImage)}"/>`)
  lines.push(`<meta property="og:image:alt" content="${escAttr(meta.og?.imageAlt || meta.title)}"/>`)
  lines.push(`<meta name="twitter:image" content="${escAttr(ogImage)}"/>`)
  if (meta.og?.type === 'article') {
    if (meta.og.publishedTime) lines.push(`<meta property="article:published_time" content="${meta.og.publishedTime}"/>`)
    if (meta.og.modifiedTime) lines.push(`<meta property="article:modified_time" content="${meta.og.modifiedTime}"/>`)
    if (meta.og.section) lines.push(`<meta property="article:section" content="${escAttr(meta.og.section)}"/>`)
    for (const t of meta.og.tags ?? []) lines.push(`<meta property="article:tag" content="${escAttr(t)}"/>`)
  }
  // max-image-preview:large opts indexable pages into Google Discover's large-card treatment
  lines.push(`<meta name="robots" content="${meta.noindex ? 'noindex' : 'max-image-preview:large'}"/>`)
  lines.push(`<link rel="alternate" type="application/rss+xml" title="${escAttr(site.name)}" href="${SITE_URL}/feed.xml"/>`)
  if (meta.jsonLd) lines.push(`<script type="application/ld+json">${ldJson(meta.jsonLd)}</script>`)
  if (meta.og?.type === 'article' && meta.og.section) {
    const crumbs = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: meta.og.section, item: `${SITE_URL}/topics/${meta.og.section}` },
        { '@type': 'ListItem', position: 3, name: meta.title.replace(/ — .*$/, ''), item: meta.canonical },
      ],
    }
    lines.push(`<script type="application/ld+json">${ldJson(crumbs)}</script>`)
  }
  return `    ${lines.join('\n    ')}\n`
}

/**
 * Render the SPA shell for a route with injected head metadata.
 * Returns null when dist/ is not built (caller falls back).
 */
export function renderShell(distDir, reqPath) {
  const template = loadTemplate(distDir)
  if (!template) return null
  const meta = metaForPath(reqPath)
  // function-form replacements: string replacements would interpret `$&`/`$'`
  // patterns inside headlines ("Apple hits $4T") and corrupt the output
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escXml(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${escAttr(meta.description)}"/>`)
  html = html.replace('</head>', () => `${headBlock(meta)}  </head>`)
  return { html, status: meta.status }
}

/** Register robots.txt, sitemaps and the RSS feed. */
export function mountSeoRoutes(app) {
  app.get('/robots.txt', (_req, res) => {
    res.set('Cache-Control', 'public, max-age=3600')
    res.type('text/plain').send(robotsTxt())
  })
  app.get('/sitemap.xml', (_req, res) => xmlResponse(res, sitemapXml()))
  app.get('/news-sitemap.xml', (_req, res) => xmlResponse(res, newsSitemapXml()))
  app.get('/feed.xml', (_req, res) => {
    res.set('Cache-Control', 'public, max-age=300')
    res.type('application/rss+xml').send(rssXml())
  })
}

/**
 * 301 www.<canonical host> → canonical origin, preserving path+query.
 * Only GET/HEAD (redirecting a POST would break MCP/OAuth clients pointed at www),
 * and only for OUR exact www host — a spoofed X-Forwarded-Host must never turn
 * this into an open redirect. TLS/HTTP normalization is handled at the edge.
 */
export function wwwRedirect(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  if ((req.hostname || '') !== `www.${CANONICAL_HOST}`) return next()
  res.redirect(301, `${SITE_URL}${req.originalUrl}`)
}
