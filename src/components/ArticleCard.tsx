import { Link } from 'react-router'
import type { Label, Story, StorySignal } from '@/lib/data'
import { articlePath, isAiCore } from '@/lib/data'
import { cn } from '@/lib/utils'
import { ImageWipe } from './Reveal'

const LABEL_TITLES: Record<string, string> = {
  ANALYSIS: 'Interpretation by AYS specialists',
  EXPLAINER: 'Background and context from AYS',
  OPINION: 'Opinion of the writer, not AYS editorial',
  'AYS VERIFY': 'Fact-checked by the AYS Verify desk',
  LIVE: 'Developing story — live coverage',
  BREAKING: 'Breaking news',
}

/** Editorial label chip (ANALYSIS / OPINION / EXPLAINER / AYS VERIFY / LIVE / BREAKING). */
export function LabelChip({ label, className }: { label: Label | string; className?: string }) {
  const hot = label === 'LIVE' || label === 'BREAKING'
  return (
    <span
      title={LABEL_TITLES[label]}
      className={cn(
        'inline-flex items-center px-1.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em]',
        hot ? 'bg-red text-white' : 'bg-ink/5 text-ink-2 dark:bg-white/10',
        className,
      )}
    >
      {label}
    </span>
  )
}

export function Kicker({
  children,
  blue = true,
  className,
  node = true,
}: {
  children: React.ReactNode
  blue?: boolean
  className?: string
  /** V2 §5.3 · 4×4px square prefix — synapse on AI-core, red on LIVE/BREAKING, plain ink elsewhere */
  node?: boolean
}) {
  const text = typeof children === 'string' ? children : ''
  const hot = text.toUpperCase() === 'LIVE' || text.toUpperCase() === 'BREAKING'
  const synapse = !hot && isAiCore(text)
  return (
    <span
      className={cn(
        'inline-flex items-center font-display text-[12px] font-bold uppercase leading-none tracking-[0.14em]',
        blue ? 'text-blue' : 'text-ink-3',
        className,
      )}
    >
      {node && (
        <span
          className={cn('mr-2 h-1 w-1 shrink-0', hot ? 'bg-red' : synapse ? 'kicker-node-synapse' : 'bg-ink')}
          aria-hidden
        />
      )}
      {children}
    </span>
  )
}

/** V2 §5.6 · ArticleCard signal line — one mono line from signals[0] (Lead & Standard only). */
function CardSignalLine({ signal }: { signal: StorySignal }) {
  const dir = signal.delta === undefined ? 'flat' : signal.delta >= 0 ? 'up' : 'down'
  return (
    <p className="mt-2 flex items-baseline gap-1.5 font-mono text-[11px] font-medium tracking-[0.02em] text-ink-3">
      {dir !== 'flat' && (
        <span className={cn('text-[9px]', dir === 'up' ? 'text-up' : 'text-down')} aria-hidden>
          {dir === 'up' ? '▲' : '▼'}
        </span>
      )}
      <span className="tabular">
        {signal.entity}
        {signal.value ? ` ${signal.value}` : ''}
        {signal.label ? ` · ${signal.label}` : ''}
      </span>
    </p>
  )
}

function CardImage({ src, alt, ratio, eager }: { src: string; alt: string; ratio: string; eager?: boolean }) {
  // Logos and other vector marks are shown whole on a paper panel instead of being cropped by object-cover.
  const isMark = /\.svg($|\?)/i.test(src)
  return (
    <div className={cn('overflow-hidden', isMark && 'border border-hairline bg-surface')} style={{ aspectRatio: ratio }}>
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        width={800}
        height={500}
        className={cn(
          'h-full w-full transition-all duration-500 ease-out-expo',
          isMark ? 'object-contain p-[12%]' : 'object-cover grayscale-[15%] group-hover:scale-[1.06] group-hover:grayscale-0',
        )}
      />
    </div>
  )
}

/** §6.7 Lead — 16:9 image, kicker, Display XL headline, standfirst, byline mono. */
export function LeadCard({ story, byline }: { story: Story; byline?: string }) {
  return (
    <Link to={articlePath(story.slug)} className="group block">
      <article>
        {story.hero?.asset && (
          <>
            <ImageWipe delay={0.15}>
              <CardImage src={story.hero.asset} alt={story.hero.caption ?? story.headline} ratio="16/9" eager />
            </ImageWipe>
            {story.hero.caption && (
              <p className="mt-2 font-mono text-[11px] leading-relaxed tracking-[0.04em] text-ink-3">
                {story.hero.caption} <span className="text-ink-3/70">{story.hero.credit}</span>
              </p>
            )}
          </>
        )}
        <div className={story.hero?.asset ? 'mt-4' : ''}>
          <Kicker>{story.kicker}</Kicker>
          <h1 className="mt-2.5 text-balance font-display text-[32px] font-extrabold leading-[1.04] tracking-[-0.02em] text-ink md:text-[44px] lg:text-[56px]">
            <span className="ays-link-sweep group-hover:text-blue">{story.headline}</span>
          </h1>
          {story.standfirst && (
            <p className="mt-4 max-w-[62ch] font-serif text-[17px] leading-[1.45] text-ink-2 md:text-[20px]">
              {story.standfirst}
            </p>
          )}
          {story.signals?.[0] && <CardSignalLine signal={story.signals[0]} />}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] tracking-[0.02em] text-ink-3">
            {byline && <span className="font-medium text-ink-2">{byline}</span>}
            {story.dateline && (
              <span className="uppercase">
                {story.dateline.city} · {story.dateline.timeGMT}
              </span>
            )}
            {story.updatedAt && <span className="text-blue">{story.updatedAt}</span>}
          </div>
        </div>
      </article>
    </Link>
  )
}

/** §6.7 Standard — 3:2 image, kicker, headline M, 2-line summary, timestamp. */
export function StandardCard({ story, headlineSize = 'm' }: { story: Story; headlineSize?: 'm' | 'l' }) {
  return (
    <Link to={articlePath(story.slug)} className="group block h-full">
      <article className="flex h-full flex-col">
        {story.hero?.asset && (
          <ImageWipe>
            <CardImage src={story.hero.asset} alt={story.headline} ratio="3/2" />
          </ImageWipe>
        )}
        <div className={cn('flex items-center gap-2', story.hero?.asset && 'mt-3')}>
          <Kicker>{story.kicker}</Kicker>
          {story.labels?.map((l) => <LabelChip key={l} label={l} />)}
        </div>
        <h3
          className={cn(
            'mt-2 font-display font-bold leading-[1.2] tracking-[-0.005em] text-ink',
            headlineSize === 'l' ? 'text-[21px] md:text-[24px] md:leading-[1.16] md:tracking-[-0.01em]' : 'text-[17px] md:text-[19px]',
          )}
        >
          <span className="ays-link-sweep group-hover:text-blue">{story.headline}</span>
        </h3>
        {story.summary && <p className="mt-2 line-clamp-3 text-[14px] leading-[1.55] text-ink-2">{story.summary}</p>}
        {story.signals?.[0] && <CardSignalLine signal={story.signals[0]} />}
        {story.dateline && (
          <p className="mt-auto pt-3 font-mono text-[12px] uppercase tracking-[0.02em] text-ink-3">
            {story.dateline.city} · {story.dateline.timeGMT}
          </p>
        )}
      </article>
    </Link>
  )
}

/** §6.7 Compact — text-only, hairline-separated, headline S + mono time. */
export function CompactRow({
  slug,
  headline,
  timeGMT,
  thumb,
}: {
  slug: string
  headline: string
  timeGMT: string
  thumb?: string
}) {
  return (
    <Link to={articlePath(slug)} className="group block border-t border-hairline py-3 first:border-t-0 first:pt-0">
      <div className="flex items-start gap-3">
        {thumb && (
          <span className="mt-0.5 block h-12 w-[85px] shrink-0 overflow-hidden">
            <img src={thumb} alt="" loading="lazy" width={800} height={500} className="h-full w-full object-cover" />
          </span>
        )}
        <span className="min-w-0">
          <span className="block font-display text-[16px] font-semibold leading-[1.28] text-ink">
            <span className="ays-link-sweep group-hover:text-blue">{headline}</span>
          </span>
          <span className="mt-1 block font-mono text-[12px] tracking-[0.02em] text-ink-3">{timeGMT} GMT</span>
        </span>
      </div>
    </Link>
  )
}

/** §6.7 Overlay — image, bottom ink gradient, white headline. For video/dark bands & bureau rows. */
export function OverlayCard({
  slug,
  image,
  headline,
  label,
  to,
  className,
}: {
  slug: string
  image: string
  headline: string
  label: string
  to?: string
  className?: string
}) {
  return (
    <Link to={to ?? articlePath(slug)} className={cn('group relative block overflow-hidden', className)}>
      <div className="aspect-[8/5] w-full overflow-hidden">
        <img
          src={image}
          alt={headline}
          loading="lazy"
          width={800}
          height={500}
          className="h-full w-full object-cover transition-transform duration-500 ease-out-expo group-hover:scale-[1.06]"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">{label}</div>
        <h3 className="mt-1.5 font-display text-[17px] font-bold leading-[1.2] text-white md:text-[19px]">
          <span className="ays-link-sweep">{headline}</span>
        </h3>
      </div>
    </Link>
  )
}
