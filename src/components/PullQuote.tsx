import { motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT_EXPO } from './Reveal'

/** §6.10 · Newsreader italic 26px, 3px blue left border, clip-path reveal. */
export default function PullQuote({
  quote,
  author,
  role,
  className,
}: {
  quote: string
  author?: string
  role?: string
  className?: string
}) {
  const reduce = useReducedMotion()
  return (
    <motion.blockquote
      className={className}
      initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }}
      whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
      viewport={{ once: true, margin: '0px 0px -15% 0px' }}
      transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
    >
      <div className="border-l-[3px] border-blue pl-5">
        <p className="font-serif text-[22px] italic leading-[1.35] text-ink md:text-[26px]">“{quote}”</p>
        {author && (
          <footer className="mt-3 font-mono text-[12px] uppercase tracking-[0.06em] text-ink-3">
            {author}
            {role ? ` · ${role}` : ''}
          </footer>
        )}
      </div>
    </motion.blockquote>
  )
}
