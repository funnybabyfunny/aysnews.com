import { ArrowRight } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { Link } from 'react-router'
import { RuleDraw, Stagger, StaggerItem } from './Reveal'

/** §6.8 + V2 §5.3 · 2px ink rule (draws in) + uppercase title + right-aligned More link.
 *  `synapse` (AI-core sections only): 32px gradient tail drawn 300ms expo, 200ms after the base rule. */
export default function SectionHeader({
  title,
  moreTo,
  moreLabel = 'More',
  className,
  synapse = false,
}: {
  title: string
  moreTo?: string
  moreLabel?: string
  className?: string
  synapse?: boolean
}) {
  const reduce = useReducedMotion()
  return (
    <div className={className}>
      <div className="relative">
        <RuleDraw className="h-0.5 w-full bg-ink" />
        {synapse &&
          (reduce ? (
            <div className="absolute left-0 top-0 h-0.5 w-6 bg-grad-synapse md:w-8" />
          ) : (
            <RuleDraw className="absolute left-0 top-0 h-0.5 w-6 bg-grad-synapse md:w-8" duration={0.3} delay={0.2} />
          ))}
      </div>
      <Stagger className="flex items-baseline justify-between pt-3" stagger={0.05}>
        <StaggerItem y={12} duration={0.4}>
          <h2 className="font-display text-[18px] font-extrabold uppercase leading-tight tracking-[0.04em] md:text-[22px]">
            {title}
          </h2>
        </StaggerItem>
        {moreTo && (
          <StaggerItem y={12} duration={0.4}>
            <Link
              to={moreTo}
              className="group flex items-center gap-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-ink-3 transition-colors duration-150 hover:text-blue"
            >
              {moreLabel}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 ease-out-expo group-hover:translate-x-1" />
            </Link>
          </StaggerItem>
        )}
      </Stagger>
    </div>
  )
}
