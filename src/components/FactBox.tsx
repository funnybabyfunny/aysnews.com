import { Reveal } from './Reveal'

/** §6.9 · "AT A GLANCE" surface card, mono label chip, bullet rows with 4px blue square markers. */
export default function FactBox({
  label = 'At a glance',
  facts,
  className,
}: {
  label?: string
  facts: string[]
  className?: string
}) {
  return (
    <Reveal y={16} className={className}>
      <aside className="border border-hairline bg-surface p-5" aria-label={label}>
        <span className="inline-block bg-ink px-2 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-paper">
          {label}
        </span>
        <ul className="mt-4 space-y-3">
          {facts.map((f, i) => (
            <li key={i} className="flex gap-3 text-[14px] leading-[1.55] text-ink-2">
              <span className="mt-[7px] h-1 w-1 shrink-0 bg-blue" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
      </aside>
    </Reveal>
  )
}
