import { motion, useReducedMotion } from 'framer-motion'
import type { StorySignal } from '@/lib/data'
import { cn } from '@/lib/utils'
import { EASE_OUT_EXPO } from './Reveal'
import SignalChip from './SignalChip'

/**
 * V2 §5.5 · StorySignals — a row of ≤3 SignalChips attached to a story.
 * Hairline-top row under the byline, 36px, scroll-x with 16px edge fade when overflowing.
 * Entrance: signalIn (y 8px→0, 400ms expo, stagger 40ms).
 */
export default function StorySignals({
  signals,
  surface = 'light',
  delay = 0,
  className,
}: {
  signals: StorySignal[]
  surface?: 'light' | 'terminal'
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  const items = signals.slice(0, 3)
  if (items.length === 0) return null
  return (
    <div
      className={cn(
        // scroll-x + 16px edge fade on small screens; overflow visible at xl so hover tooltips aren't clipped
        'signal-scroll-fade flex h-9 items-center gap-1.5 overflow-x-auto border-t xl:overflow-visible xl:[-webkit-mask-image:none] xl:[mask-image:none]',
        surface === 'terminal' ? 'border-term-line' : 'border-hairline',
        className,
      )}
      aria-label="Live story signals"
    >
      {items.map((s, i) => (
        <motion.span
          key={`${s.entity}-${s.label}`}
          className="shrink-0"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 0.4, delay: delay + i * 0.04, ease: EASE_OUT_EXPO }}
        >
          <SignalChip
            /* §3.3 budget: hero already carries 3 gradient elements (kicker node+tail, deck edge,
               nav node) — the chip node degrades to plain ink, per the coverage rule */
            node={i === 0 ? 'ink' : 'none'}
            label={s.label ? `${s.entity} · ${s.label}` : s.entity}
            value={s.value}
            delta={s.delta}
            surface={surface}
            to={s.link}
            tooltip={s.tooltip}
          />
        </motion.span>
      ))}
    </div>
  )
}
