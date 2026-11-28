import { Link } from 'react-router'
import { useSite } from '@/lib/site'

export default function Desk() {
  const site = useSite()
  return (
    <article className="mx-auto max-w-measure px-4 py-12 md:px-6 md:py-16">
      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-red">About</p>
      <h1 className="mt-2 font-serif text-[34px] font-medium leading-[1.15] tracking-[-0.015em] text-ink md:text-[44px] md:leading-[48px]">
        News Desk
      </h1>
      <p className="mt-4 font-serif text-[20px] leading-[30px] text-ink-2">
        Stories on {site.name} are published under the name of the correspondent who reported them, or under the collective byline <strong className="font-medium text-ink">AYS News Desk</strong> when a piece is produced by the desk.
      </p>
      <div className="mt-8 space-y-6 font-serif text-[18px] leading-[30px] text-ink">
        <section>
          <h2 className="font-serif text-[24px] font-medium">AYS News Desk</h2>
          <p className="mt-2">
            The Desk byline is used for desk-written briefs, round-ups and stories reported by more than one person on the news desk. It is an editorial byline, not a personal profile.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-[24px] font-medium">Named correspondents</h2>
          <p className="mt-2">
            Where a story carries a named author, that name identifies the reporter or editor responsible for the piece. Author titles describe the beat, not a public biography.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-[24px] font-medium">Contact</h2>
          <p className="mt-2">
            Tips, corrections and story ideas can be sent through the contacts on our <Link to="/about" className="underline">About</Link> page. Read how we work in our <Link to="/standards" className="underline">editorial standards</Link>.
          </p>
        </section>
      </div>
    </article>
  )
}
