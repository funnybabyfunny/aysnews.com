import { motion, useReducedMotion } from 'framer-motion'
import { useId } from 'react'
import { cn } from '@/lib/utils'
import { EASE_OUT_EXPO } from './Reveal'

/** §6.12 · Code-built SVG sparkline (default 64×20), up/down/flat stroke, draws on view. */
export default function Sparkline({
  series,
  width = 64,
  height = 20,
  dir,
  className,
  duration = 0.9,
  delay = 0,
  stroke,
}: {
  series: number[]
  width?: number
  height?: number
  /** up (green) / down (red); default derives from first→last */
  dir?: 'up' | 'down' | 'flat'
  className?: string
  duration?: number
  delay?: number
  /** explicit stroke override (e.g. var(--synapse-3) in terminal components) */
  stroke?: string
}) {
  const reduce = useReducedMotion()
  const id = useId()
  const min = Math.min(...series)
  const max = Math.max(...series)
  const span = max - min || 1
  const pts = series.map((v, i) => [
    (i / (series.length - 1)) * (width - 2) + 1,
    height - 2 - ((v - min) / span) * (height - 4),
  ])
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const trend = dir ?? (series[series.length - 1] >= series[0] ? 'up' : 'down')
  const color = stroke ?? (trend === 'up' ? 'var(--up)' : trend === 'down' ? 'var(--down)' : 'var(--ink-3)')
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={cn('overflow-visible', className)} aria-hidden>
      <motion.path
        key={id}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      />
    </svg>
  )
}
