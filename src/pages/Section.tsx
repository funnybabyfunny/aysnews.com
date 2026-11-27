import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { LeadCard, StandardCard, CompactRow } from '@/components/ArticleCard'
import { Reveal, RuleDraw, Stagger, StaggerItem, WordSplit } from '@/components/Reveal'
import { useCategories, labelForSlug } from '@/lib/categories'
import { fetchRemoteArticles, hhmm, remoteToStory } from '@/lib/newsroom'
import type { RemoteArticle } from '@/lib/newsroom'
import { useSite } from '@/lib/site'

/* ---------- Section masthead ---------- */
function Masthead({ title, charter }: { title: string; charter: string }) {
  return (
    <section className="bg-surface" aria-label={`${title} section front`}>
      <RuleDraw className="h-0.5 w-full bg-ink" />
      <div className="mx-auto max-w-ays px-4 py-10 md:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
          <Link to="/" className="transition-colors duration-150 hover:text-blue">Home</Link>
          <span className="text-ink-3/50">/</span>
          <span className="text-ink-2">{title}</span>
        </nav>
        <WordSplit
          as="h1"
          text={title.toUpperCase()}
          className="mt-5 font-display font-expanded text-[32px] font-extrabold uppercase leading-[1.05] tracking-[-0.01em] text-ink md:text-[44px]"
          stagger={0.06}
        />
        <Reveal delay={0.35} y={8}>
          <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.55] text-ink-2">{charter}</p>
        </Reveal>
      </div>
      <RuleDraw className="h-0.5 w-full bg-ink" delay={0.1} />
    </section>
  )
}

export default function Section() {
  const { topic = 'latest' } = useParams()
  const site = useSite()
  const categories = useCategories()
  const [articles, setArticles] = useState<RemoteArticle[] | null>(null)
  const [prevTopic, setPrevTopic] = useState(topic)
  if (prevTopic !== topic) {
    setPrevTopic(topic)
    setArticles(null)
  }

  const title = labelForSlug(topic, categories)
  const charter =
    topic === 'latest'
      ? `The latest reporting from across ${site.name}.`
      : `${site.name} coverage of ${title.toLowerCase()}.`

  useEffect(() => {
    document.title = `${title} — ${site.shortName}`
    let alive = true
    fetchRemoteArticles(topic === 'latest' ? undefined : topic).then((list) => alive && setArticles(list))
    return () => {
      alive = false
    }
  }, [topic, title, site.shortName])

  const [lead, rest] = useMemo(() => {
    const list = articles ?? []
    return [list[0] ?? null, list.slice(1)] as const
  }, [articles])

  return (
    <div key={topic}>
      <Masthead title={title} charter={charter} />

      {articles === null ? (
        <div className="mx-auto max-w-ays px-4 py-24 text-center md:px-6">
          <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink-3">Loading…</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="mx-auto max-w-ays px-4 py-24 text-center md:px-6" aria-label="No stories">
          <h2 className="font-display text-[22px] font-extrabold tracking-[-0.01em] text-ink">Nothing here yet.</h2>
          <p className="mx-auto mt-3 max-w-[46ch] font-serif text-[16px] leading-[1.5] text-ink-2">
            No {title} stories have been published yet. New reporting will appear here as it is filed.
          </p>
          <Link to="/" className="mt-6 inline-block font-mono text-[12px] font-semibold uppercase tracking-[0.1em] text-blue">
            ← Back to the front page
          </Link>
        </div>
      ) : (
        <section className="mx-auto max-w-ays px-4 pb-16 pt-12 md:px-6" aria-label={`${title} stories`}>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {lead && <LeadCard story={remoteToStory(lead)} byline={lead.author || undefined} />}
            </div>
            <aside className="lg:col-span-4">
              <div className="border-b-2 border-ink pb-2.5">
                <h2 className="font-display text-[15px] font-extrabold uppercase tracking-[0.04em]">More {title}</h2>
              </div>
              {rest.length === 0 ? (
                <p className="py-6 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">No other stories yet.</p>
              ) : (
                <Stagger className="pt-3" stagger={0.05}>
                  {rest.slice(0, 8).map((a) => (
                    <StaggerItem key={a.id} y={12}>
                      <CompactRow slug={a.slug} headline={a.headline} timeGMT={hhmm(a.publishedAt ?? a.createdAt)} thumb={a.image?.url} />
                    </StaggerItem>
                  ))}
                </Stagger>
              )}
            </aside>
          </div>

          {rest.length > 8 && (
            <div className="mt-14 border-t border-hairline pt-10">
              <Stagger className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4" stagger={0.06}>
                {rest.slice(8).map((a) => (
                  <StaggerItem key={a.id}>
                    <StandardCard story={remoteToStory(a)} />
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
