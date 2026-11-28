import { Link } from 'react-router'
import { useSite } from '@/lib/site'

export default function About() {
  const site = useSite()
  return (
    <article className="mx-auto max-w-measure px-4 py-12 md:px-6 md:py-16">
      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-red">About</p>
      <h1 className="mt-2 font-serif text-[34px] font-medium leading-[1.15] tracking-[-0.015em] text-ink md:text-[44px] md:leading-[48px]">
        About {site.name}
      </h1>
      <p className="mt-4 font-serif text-[20px] leading-[30px] text-ink-2">
        {site.name} is an independent international news desk. We report current affairs — world, politics, business, technology, science, sport and culture — from public sources we can show.
      </p>

      <div className="mt-10 space-y-8 font-serif text-[18px] leading-[30px] text-ink">
        <section>
          <h2 className="font-serif text-[24px] font-medium">How we source and verify</h2>
          <p className="mt-2">
            A typical story begins with a first-party source — an official account, a government or company statement, a filing or a wire report — and is checked against at least one other reputable outlet or the original document when one exists. We attribute facts in the text and list the posts and documents we relied on at the foot of the article.
          </p>
          <p className="mt-2">
            We do not invent quotes, figures or events. Rumour and unconfirmed tips are not published until they can be corroborated. Anonymous sources are used only when the information is in the public interest and cannot be obtained on the record, and we say why anonymity was granted.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-[24px] font-medium">Independence</h2>
          <p className="mt-2">
            Editorial decisions rest with the news desk. We do not accept payment for coverage. Advertising or sponsorship, if it appears, is labelled and kept apart from the news report.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-[24px] font-medium">Corrections</h2>
          <p className="mt-2">
            When we get something wrong, we correct it promptly and visibly on the story. Substantial corrections are noted at the foot of the article with the date of the change.
          </p>
          <p className="mt-2">
            To request a correction or raise a standards concern, email{' '}
            <a href="mailto:newsroom@aysnews.com" className="underline">
              newsroom@aysnews.com
            </a>{' '}
            with the headline, the URL and what you believe is wrong.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-[24px] font-medium">Use of tools</h2>
          <p className="mt-2">
            The desk may use software, including AI systems, to assist with research, transcription and production. Every published story is reviewed before it goes out. We are responsible for the words that appear under our name.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-[24px] font-medium">The desk</h2>
          <p className="mt-2">
            Stories are published under the collective byline AYS News Desk, unless a named author is responsible for the piece. There is no invented leadership roster, and we do not claim bureaus, a headquarters or staffing figures we do not have. How bylines work is explained on the{' '}
            <Link to="/desk" className="underline">
              News Desk
            </Link>{' '}
            page. The full editorial standards are on the{' '}
            <Link to="/standards" className="underline">
              standards
            </Link>{' '}
            page.
          </p>
        </section>
      </div>
    </article>
  )
}
