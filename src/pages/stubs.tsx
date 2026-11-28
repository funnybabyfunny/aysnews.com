import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import SectionHeader from '@/components/SectionHeader'

/**
 * Route stubs — replaced by page agents (design.md §8).
 * Styled as a minimal wire-service holding page so links never dead-end.
 */
function Stub({
  kicker,
  title,
  detail,
}: {
  kicker: string
  title: string
  detail: string
}) {
  return (
    <div className="mx-auto max-w-ays px-4 py-16 md:px-6 md:py-24">
      <SectionHeader title={kicker} />
      <h1 className="mt-8 max-w-[18ch] font-display text-[32px] font-extrabold leading-[1.06] tracking-[-0.02em] md:text-[44px]">
        {title}
      </h1>
      <p className="mt-4 max-w-[60ch] font-serif text-[17px] leading-[1.5] text-ink-2">{detail}</p>
      <p className="mt-6 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-3">
        AYS Desk · Filing shortly · All times GMT+3
      </p>
      <Link
        to="/"
        className="group mt-8 inline-flex items-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-blue"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
        Back to the front page
      </Link>
    </div>
  )
}

export function ArticleStub() {
  const { slug } = useParams()
  return (
    <Stub
      kicker="AYS Article"
      title="This story is being filed."
      detail={`The article “${slug}” is moving on the wire. The full story template — hero, body, fact boxes, pull quotes and related coverage — publishes here.`}
    />
  )
}

export function SectionStub() {
  const { topic } = useParams()
  const name = (topic ?? 'latest').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return (
    <Stub
      kicker="Section Front"
      title={name}
      detail={`The ${name} desk front — lead story, latest list, analysis band, wire feed and trackers — is being assembled.`}
    />
  )
}

export function AboutStub() {
  return (
    <Stub
      kicker="The Agency"
      title="About AYS News"
      detail="Our mission, standards, bureaus, leadership and history — the full agency page is being assembled."
    />
  )
}
