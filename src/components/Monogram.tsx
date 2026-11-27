import { useSite } from '@/lib/site'
import { cn } from '@/lib/utils'

/**
 * V2 §2.1 · Synapse Node — the brand's "live neuron": 6px cyan dot at the block's
 * top-right corner (+3/−3 offset), nodePulse 2.4s + 1px expanding ring.
 * Flips red at 1.6s under root [data-breaking="true"] (CSS, see index.css).
 * Reduced motion: static dot, no ring.
 */
export function SynapseNode({ className }: { className?: string }) {
  return (
    <span className={cn('synapse-node pointer-events-none absolute -right-[3px] -top-[3px] z-10', className)} aria-hidden>
      <span className="animate-node-ring absolute inset-0 rounded-full border border-cyan" />
      <span className="animate-node-pulse relative block h-1.5 w-1.5 rounded-full bg-cyan" />
    </span>
  )
}

/**
 * Block monogram — a single filled square carrying the site initial (SITE.initial),
 * with a 2px baseline bar underneath: a "column of print" rather than broadcaster blocks.
 * Theme-aware: Ink square by day, Paper by night (overridable via blockClassName).
 * `liveVariant` turns the square Alert Red for live/breaking contexts.
 * `synapse` adds the Synapse Node to the square's corner.
 */
export default function Monogram({
  className,
  blockClassName,
  barClassName,
  liveVariant = false,
  synapse = false,
}: {
  className?: string
  blockClassName?: string
  /** Override the baseline bar color (defaults to ink; e.g. `bg-paper` on dark surfaces). */
  barClassName?: string
  liveVariant?: boolean
  synapse?: boolean
}) {
  const site = useSite()
  return (
    <span className={cn('inline-flex flex-col', className)} aria-label={site.shortName}>
      <span
        className={cn(
          'relative flex items-center justify-center font-display font-extrabold leading-none',
          'bg-ink text-paper',
          liveVariant && 'bg-red text-white',
          blockClassName,
        )}
        style={{ aspectRatio: '1 / 1' }}
      >
        {site.initial}
        {synapse && <SynapseNode />}
      </span>
      <span className={cn('mt-[3px] h-0.5 w-full', liveVariant ? 'bg-red' : 'bg-ink', barClassName)} aria-hidden />
    </span>
  )
}
