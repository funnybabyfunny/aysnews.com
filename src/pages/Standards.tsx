import { Link } from 'react-router'
import { useSite } from '@/lib/site'

export default function Standards() {
  const site = useSite()
  return (
    <article className="mx-auto max-w-measure px-4 py-12 md:px-6 md:py-16">
      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-red">About</p>
      <h1 className="mt-2 font-serif text-[34px] font-medium leading-[1.15] tracking-[-0.015em] text-ink md:text-[44px] md:leading-[48px]">
        Editorial standards
      </h1>
      <p className="mt-4 font-serif text-[20px] leading-[30px] text-ink-2">
        How {site.name} reports, corrects and labels its journalism. These standards apply to every story published on aysnews.com.
      </p>
      <div className="prose mt-8 max-w-none text-[18px] leading-[30px] text-ink" style={{ fontFamily: 'Newsreader, Georgia, serif' }}>
        <h2 className="mt-8 font-serif text-[24px] font-medium">Independence</h2>
        <p>Editorial decisions are made by the news desk. We do not accept payment for coverage. Advertising or sponsorship, when present, is labelled as such and kept apart from the news report.</p>
        <h2 className="mt-8 font-serif text-[24px] font-medium">Accuracy and sourcing</h2>
        <p>We verify claims before we publish them. Anonymous sources are used only when the information is in the public interest and cannot be obtained on the record. We distinguish reporting from analysis, and we describe uncertainty rather than paper over it.</p>
        <h2 className="mt-8 font-serif text-[24px] font-medium">Corrections</h2>
        <p>When we get something wrong, we correct it promptly and visibly on the story. Substantial corrections are noted at the foot of the article with the date of the change.</p>
        <h2 className="mt-8 font-serif text-[24px] font-medium">Conflicts</h2>
        <p>Correspondents disclose relevant interests. The desk will not assign a reporter to cover an organisation in which they have a financial interest.</p>
        <h2 className="mt-8 font-serif text-[24px] font-medium">Use of AI tools</h2>
        <p>{site.name} may use software, including AI systems, to assist with research, transcription and production. Every published story is reviewed by the news desk. We are responsible for the words that appear under our name.</p>
        <h2 className="mt-8 font-serif text-[24px] font-medium">Comments and complaints</h2>
        <p>To challenge a story, request a correction or raise a standards concern, contact the desk via our <Link to="/about" className="underline">About</Link> page with the headline, URL and the nature of the complaint.</p>
      </div>
    </article>
  )
}
