import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as [number, number, number, number]

/** Card/list reveal: opacity 0→1, y +24px→0, 400ms expo, once, trigger ~top 85%. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  duration = 0.4,
  className,
  once = true,
}: {
  children: ReactNode
  delay?: number
  y?: number
  duration?: number
  className?: string
  once?: boolean
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -15% 0px' }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  )
}

/** Stagger container (cards 60ms, wire rows 40ms). */
export function Stagger({
  children,
  stagger = 0.06,
  delay = 0,
  className,
}: {
  children: ReactNode
  stagger?: number
  delay?: number
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -15% 0px' }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: reduce ? 0 : stagger, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({
  children,
  y = 24,
  x = 0,
  duration = 0.4,
  className,
}: {
  children: ReactNode
  y?: number
  x?: number
  duration?: number
  className?: string
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y, x },
        show: { opacity: 1, y: 0, x: 0, transition: { duration, ease: EASE_OUT_EXPO } },
      }}
    >
      {children}
    </motion.div>
  )
}

/** Headline word-split reveal: words rise from overflow-hidden masks, 700ms expo, stagger 50ms. */
export function WordSplit({
  text,
  className,
  delay = 0,
  stagger = 0.05,
  duration = 0.7,
  as: Tag = 'span',
}: {
  text: string
  className?: string
  delay?: number
  stagger?: number
  duration?: number
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p'
}) {
  const reduce = useReducedMotion()
  const words = text.split(' ')
  const MotionTag = motion[Tag]
  if (reduce) return <MotionTag className={className}>{text}</MotionTag>
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      aria-label={text}
    >
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom" aria-hidden>
          <motion.span
            className="inline-block will-change-transform"
            variants={{
              hidden: { y: '110%' },
              show: { y: '0%', transition: { duration, ease: EASE_OUT_EXPO } },
            }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  )
}

/** Section-header rule draw: scaleX 0→1, origin left, 600ms expo. */
export function RuleDraw({
  className,
  duration = 0.6,
  delay = 0,
}: {
  className?: string
  duration?: number
  delay?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      style={{ transformOrigin: 'left' }}
      initial={reduce ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: '0px 0px -15% 0px' }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
    />
  )
}

/** Image wipe: clip-path inset(0 0 100% 0) → inset(0), 700ms expo on scroll into view. */
export function ImageWipe({
  children,
  className,
  delay = 0,
  duration = 0.7,
}: {
  children: ReactNode
  className?: string
  delay?: number
  duration?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, margin: '0px 0px -15% 0px' }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  )
}
