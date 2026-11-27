import { useEffect, useMemo, useState } from 'react'
import { LeadCard, StandardCard, CompactRow } from '@/components/ArticleCard'
import SectionHeader from '@/components/SectionHeader'
import WireRail from '@/components/WireRail'
import { Reveal, Stagger, StaggerItem } from '@/components/Reveal'
import { useCategories, labelForSlug } from '@/lib/categories'
import { fetchRemoteArticles, hhmm, remoteToStory } from '@/lib/newsroom'
import type { RemoteArticle } from '@/lib/newsroom'
import { useSite } from '@/lib/site'

/* ---------- Empty state (fresh site, no articles yet) ---------- */
function EmptyNewsroom() {
  const site = useSite()
  return (
    <section className="mx-auto flex max-w-ays flex-col items-center px-4 py-28 text-center md:px-6" aria-label="No stories yet">
      <span className="flex h-12 w-12 items-center justify-center bg-ink font-display text-[22px] font-extrabold text-paper">
        {site.initial}
      </span>
      <span className="mt-1 h-0.5 w-12 bg-ink" />
      <h1 className="mt-8 font-display text-[28px] font-extrabold tracking-[-0.02em] text-ink md:text-[36px]">
        {site.name} is going live.
      </h1>
      <p className="mt-4 max-w-[52ch] font-serif text-[17px] leading-[1.5] text-ink-2">
        The newsroom is open and the first stories are being filed. Check back shortly — coverage begins now.
      </p>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-3">{site.tagline}</p>
    </section>
  )
}

/* ---------- A category band (only rendered when it has stories) ---------- */
function CategoryBand({ slug, label, articles }: { slug: string; label: string; articles: RemoteArticle[] }) {
  const [feature, ...rest] = articles
  return (
    <section aria-label={label}>
      <div className="mx-auto max-w-ays px-4 pb-16 md:px-6">
        <SectionHeader title={label} moreTo={`/topics/${slug}`} />
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <StandardCard story={remoteToStory(feature)} headlineSize="l" />
          </div>
          {rest.length > 0 && (
            <div className="lg:col-span-5">
              <Stagger stagger={0.06}>
                {rest.slice(0, 4).map((a) => (
                  <StaggerItem key={a.id} y={16}>
                    <CompactRow slug={a.slug} headline={a.headline} timeGMT={hhmm(a.publishedAt ?? a.createdAt)} thumb={a.image?.url} />
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const categories = useCategories()
  const [articles, setArticles] = useState<RemoteArticle[] | null>(null)

  useEffect(() => {
    let alive = true
    fetchRemoteArticles().then((list) => alive && setArticles(list))
    return () => {
      alive = false
    }
  }, [])

  const byCategory = useMemo(() => {
    const map = new Map<string, RemoteArticle[]>()
    for (const a of articles ?? []) {
      const arr = map.get(a.category) ?? []
      arr.push(a)
      map.set(a.category, arr)
    }
    return map
  }, [articles])

  if (articles === null) {
    return (
      <div className="mx-auto max-w-ays px-4 py-28 text-center md:px-6">
        <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-ink-3">Loading the newsroom…</p>
      </div>
    )
  }

  if (articles.length === 0) return <EmptyNewsroom />

  const [lead, ...others] = articles
  const topStories = others.slice(0, 4)
  // category bands in nav order, skipping the ones already surfaced above
  const surfaced = new Set([lead.id, ...topStories.map((a) => a.id)])
  const bandSlugs = categories
    .map((c) => c.slug)
    .filter((slug) => (byCategory.get(slug)?.filter((a) => !surfaced.has(a.id)).length ?? 0) > 0)

  return (
    <>
      {/* Hero: lead story + The Wire (8/4) */}
      <section className="mx-auto max-w-ays px-4 pb-10 pt-6 md:px-6" aria-label="Top story and wire">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LeadCard story={remoteToStory(lead)} byline={lead.author || undefined} />
          </div>
          <div className="lg:col-span-4">
            <WireRail />
          </div>
        </div>
      </section>

      {/* Latest / top stories grid */}
      {topStories.length > 0 && (
        <section aria-label="Latest stories">
          <div className="mx-auto max-w-ays px-4 pb-16 pt-6 md:px-6">
            <SectionHeader title="Latest" moreTo="/topics/latest" />
            <Stagger className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4" stagger={0.06}>
              {topStories.map((a) => (
                <StaggerItem key={a.id}>
                  <StandardCard story={remoteToStory(a)} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* Per-category bands */}
      <Reveal>
        <div className="pt-4">
          {bandSlugs.map((slug) => (
            <CategoryBand
              key={slug}
              slug={slug}
              label={labelForSlug(slug, categories)}
              articles={byCategory.get(slug)!.filter((a) => !surfaced.has(a.id))}
            />
          ))}
        </div>
      </Reveal>
    </>
  )
}
