import { Link } from 'react-router'
import { cn } from '@/lib/utils'

/**
 * V2 §5.4 · SignalChip — the atomic unit of the signal layer.
 * Hairline chip carrying one live datum. Never gradient-filled; deltas keep --up/--down.
 */
export default function SignalChip({
  node = 'none',
  label,
  value,
  delta,
  suffix,
  surface = 'light',
  to,
  tooltip,
  tick = 0,
  valueTone = 'default',
  className,
}: {
  /** 4px node prefix: plain ink (classic), synapse gradient (AI-core), or none */
  node?: 'none' | 'ink' | 'synapse'
  label?: string
  value?: string
  delta?: number
  /** trailing mono text after value/delta (e.g. "(6→3)") */
  suffix?: string
  surface?: 'light' | 'terminal'
  to?: string
  tooltip?: string
  /** bump to replay the valueTick flash on the value */
  tick?: number
  /** cyan = machine-freshness value (e.g. AYS Verify "VERIFIED IN 41 MIN") */
  valueTone?: 'default' | 'cyan'
  className?: string
}) {
  const term = surface === 'terminal'
  const inner = (
    <>
      {node !== 'none' && (
        <span className={cn('h-1 w-1 shrink-0', node === 'synapse' ? 'kicker-node-synapse' : term ? 'bg-term-text-3' : 'bg-ink')} aria-hidden />
      )}
      {label && (
        <span className={cn('font-mono text-[10px] font-medium uppercase tracking-[0.10em]', term ? 'text-term-text-3' : 'text-ink-3')}>
          {label}
        </span>
      )}
      {value && (
        <span
          key={tick}
          className={cn(
            'tabular font-mono text-[11px] font-semibold transition-colors duration-150',
            valueTone === 'cyan' ? 'text-cyan' : term ? 'text-term-text' : 'text-ink',
            tick > 0 && 'animate-value-tick',
            to && valueTone === 'default' && (term ? 'group-hover:text-white' : 'group-hover:text-blue'),
          )}
        >
          {value}
        </span>
      )}
      {delta !== undefined && delta !== 0 && (
        <span className={cn('tabular font-mono text-[9px] font-semibold leading-none', delta > 0 ? 'text-up' : 'text-down')}>
          {delta > 0 ? '▲' : '▼'}
          {Math.abs(delta)}
        </span>
      )}
      {suffix && (
        <span className={cn('tabular font-mono text-[10px]', term ? 'text-term-text-3' : 'text-ink-3')}>{suffix}</span>
      )}
    </>
  )

  const cls = cn(
    'group/chip relative inline-flex h-[22px] items-center gap-1.5 border px-2 transition-colors duration-150',
    term ? 'border-term-line' : 'border-hairline',
    to && 'hover:border-blue',
    className,
  )

  const tip = tooltip && (
    <span
      role="tooltip"
      className="pointer-events-none absolute bottom-full left-0 z-30 mb-1.5 w-max max-w-[240px] whitespace-normal border border-hairline bg-surface px-2 py-1.5 text-left font-mono text-[11px] leading-snug text-ink-2 opacity-0 shadow-mega transition-opacity duration-150 group-hover/chip:opacity-100"
    >
      {tooltip}
    </span>
  )

  return to ? (
    <Link to={to} className={cls}>
      {inner}
      {tip}
    </Link>
  ) : (
    <span className={cls}>
      {inner}
      {tip}
    </span>
  )
}
