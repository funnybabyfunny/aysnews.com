import { cn } from '@/lib/utils'

/** Pulsing red dot (1.6s) with optional expanding ring. */
export function LiveDot({ className, ring = true }: { className?: string; ring?: boolean }) {
  return (
    <span className={cn('relative inline-flex h-2 w-2 shrink-0', className)} aria-hidden>
      {ring && <span className="animate-live-ring absolute inline-flex h-full w-full rounded-full bg-red" />}
      <span className="animate-live-pulse relative inline-flex h-2 w-2 rounded-full bg-red" />
    </span>
  )
}

/** Red chip `LIVE` + pulsing dot. Variant `KEY EVENT` for live-blog milestones. */
export default function LiveBadge({
  label = 'LIVE',
  className,
  outline = false,
}: {
  label?: 'LIVE' | 'KEY EVENT' | string
  className?: string
  outline?: boolean
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.08em]',
        outline ? 'border border-red text-red' : 'bg-red text-white',
        className,
      )}
    >
      <LiveDot ring={false} className={outline ? '[&>span]:bg-red' : '[&>span]:bg-white'} />
      {label}
    </span>
  )
}
