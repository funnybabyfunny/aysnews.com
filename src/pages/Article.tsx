import { motion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Kicker } from '@/components/ArticleCard'
import { ImageWipe, Reveal, Stagger, StaggerItem, WordSplit } from '@/components/Reveal'
import SectionHeader from '@/components/SectionHeader'
import ShareRail from '@/components/ShareRail'
import WireRail from '@/components/WireRail'
import { fetchRemoteArticle, fetchRemoteArticles, timeGMT } from '@/lib/newsroom'
import type { RemoteArticle } from '@/lib/newsroom'
import { articlePath } from '@/lib/data'
import { useSite } from '@/lib/site'
import { cn } from '@/lib/utils'

/* ---------- reading-progress bar ---------- */
function ProgressBar({ target }: { target: React.RefObject<HTMLDivElement | null> }) {
  const { scrollYProgress } = useScroll({ target })
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 200], [0, 1])
  return <motion.div className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-blue" style={{ scaleX: scrollYProgress, opacity }} aria-hidden />
}

/* ---------- not found ---------- */
function NotFound() {
  return (
    <div className="mx-auto max-w-ays px-4 py-28 text-center md:px-6" aria-label="Article not found">
      <h1 className="font-display text-[28px] font-extrabold tracking-[-0.02em] text-ink md:text-[36px]">Story not found</h1>
      <p className="mx-auto mt-4 max-w-[46ch] font-serif text-[17px] leading-[1.5] text-ink-2">
        This story may have been moved or is not yet published.
      </p>
      <Link to="/" className="mt-6 inline-block font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-blue">
        ← Back to the front page
      </Link>
    </div>
  )
}

export default function Article() {
  const { slug = '' } = useParams()
  const site = useSite()
  const [article, setArticle] = useState<RemoteArticle | null | undefined>(undefined) // undefined = loading, null = not found
  const [related, setRelated] = useState<RemoteArticle[]>([])
  const bodyRef = useRef<HTMLDivElement>(null)

  const [prevSlug, setPrevSlug] = useState(slug)
  if (prevSlug !== slug) {
    setPrevSlug(slug)
    setArticle(undefined)
    setRelated([])
  }

  useEffect(() => {
    let alive = true
    fetchRemoteArticle(slug).then((a) => {
      if (!alive) return
      setArticle(a ?? null)
      if (a) {
        document.title = `${a.headline} — ${site.shortName}`
        fetchRemoteArticles(a.category).then((list) => alive && setRelated(list.filter((r) => r.id !== a.id).slice(0, 3)))
      }
    })
    return () => {
      alive = false
    }
  }, [slug, site.shortName])

  // NewsArticle JSON-LD is injected server-side (server/seo.mjs) so crawlers see
  // it without executing JS — no client-side duplicate here.

  const paragraphs = useMemo(() => article?.body ?? [], [article])

  if (article === undefined) {
    return (
      <div className="mx-auto max-w-ays px-4 py-28 text-center md:px-6">
        <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink-3">Loading…</p>
      </div>
    )
  }
  if (article === null) return <NotFound />

  const publishedGMT = timeGMT(article.publishedAt ?? article.createdAt)

  return (
    <div ref={bodyRef} className="pb-20">
      <ProgressBar target={bodyRef} />
      <ShareRail title={article.headline} />

      <article className="mx-auto max-w-ays px-4 pt-10 md:px-6">
        {/* header */}
        <header className="mx-auto max-w-[760px]">
          <div className="flex flex-wrap items-center gap-2">
            <Kicker>{(article.kicker || article.category).toUpperCase()}</Kicker>
          </div>
          <WordSplit
            as="h1"
            text={article.headline}
            className="mt-3 text-balance font-display text-[32px] font-extrabold leading-[1.06] tracking-[-0.02em] text-ink md:text-[44px]"
            stagger={0.04}
          />
          {article.standfirst && (
            <Reveal delay={0.3} y={10}>
              <p className="mt-4 font-serif text-[19px] leading-[1.5] text-ink-2 md:text-[21px]">{article.standfirst}</p>
            </Reveal>
          )}
          <Reveal delay={0.45} y={8}>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-hairline py-3 font-mono text-[12px] tracking-[0.02em] text-ink-3">
              {article.author && <span className="font-medium text-ink-2">By {article.author}{article.authorRole ? `, ${article.authorRole}` : ''}</span>}
              {(article.city || publishedGMT) && (
                <span className="uppercase">
                  {[article.city?.toUpperCase(), publishedGMT].filter(Boolean).join(' · ')}
                </span>
              )}
            </div>
          </Reveal>
        </header>

        {/* hero image (optional) */}
        {article.image?.url && (
          <figure className="mx-auto mt-8 max-w-[900px]">
            <ImageWipe duration={0.8}>
              <div className="overflow-hidden" style={{ aspectRatio: '16/9' }}>
                <img src={article.image.url} alt={article.image.caption || article.headline} loading="eager" width={1600} height={900} className="h-full w-full object-cover" />
              </div>
            </ImageWipe>
            {(article.image.caption || article.image.credit) && (
              <figcaption className="mt-2 font-mono text-[11px] leading-relaxed tracking-[0.04em] text-ink-3">
                {article.image.caption} {article.image.credit && <span className="text-ink-3/70">{article.image.credit}</span>}
              </figcaption>
            )}
          </figure>
        )}

        {/* body */}
        <div className="mx-auto mt-10 max-w-[680px]">
          <div className="space-y-6">
          {paragraphs.map((p, i) => (
            <Reveal key={i} y={12} delay={Math.min(i, 4) * 0.03}>
              <p
                className={cn(
                  'font-serif text-[18px] leading-[1.66] text-ink [&:not(:first-child)]:mt-6',
                  i === 0 &&
                    'first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-display first-letter:text-[56px] first-letter:font-extrabold first-letter:leading-[0.8] first-letter:text-ink',
                )}
              >
                {p}
              </p>
            </Reveal>
          ))}
          </div>

          {/* sources */}
          {article.sources && article.sources.length > 0 && (
            <div className="mt-10 border-t border-hairline pt-6">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">Sources</h2>
              <ul className="mt-3 space-y-1.5">
                {article.sources.map((s) => (
                  <li key={s.url} className="font-serif text-[15px] leading-[1.5] text-ink-2">
                    <a href={s.url} target="_blank" rel="noopener nofollow" className="underline decoration-hairline underline-offset-4 hover:text-blue">
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* tags */}
          {article.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-hairline pt-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">Topics</span>
              {article.tags.map((t) => (
                <span key={t} className="bg-ink/5 px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>

      {/* related + wire */}
      <div className="mx-auto mt-16 max-w-ays px-4 md:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {related.length > 0 && (
              <>
                <SectionHeader title="More stories" moreTo={`/topics/${article.category}`} />
                <Stagger className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3" stagger={0.06}>
                  {related.map((r) => (
                    <StaggerItem key={r.id}>
                      <Link to={articlePath(r.slug)} className="group block">
                        {r.image?.url && (
                          <div className="overflow-hidden" style={{ aspectRatio: '3/2' }}>
                            <img src={r.image.url} alt={r.headline} loading="lazy" width={800} height={500} className="h-full w-full object-cover" />
                          </div>
                        )}
                        <h3 className={cn('font-display text-[16px] font-bold leading-[1.28] text-ink', r.image?.url && 'mt-3')}>
                          <span className="ays-link-sweep group-hover:text-blue">{r.headline}</span>
                        </h3>
                      </Link>
                    </StaggerItem>
                  ))}
                </Stagger>
              </>
            )}
          </div>
          <aside className="lg:col-span-4">
            <WireRail sticky={false} />
          </aside>
        </div>
      </div>
    </div>
  )
}
