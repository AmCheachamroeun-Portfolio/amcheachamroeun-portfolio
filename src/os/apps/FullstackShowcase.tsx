/**
 * Case-study blocks for a full-stack project with a user interface (StackBoard): overview cards, role, feature
 * categories, technical architecture, engineering highlights, challenges, testing and mobile. They sit inside
 * CaseStudy's numbered sections and reuse the cards, diagrams and test lists of BackendShowcase.
 * Structure: data/showcases.ts; text: content.projects.<slug>.showcase.
 */
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { FullstackShowcase } from '../../data/showcases'
import { Diagram, Points, Testing, card, lead, type FindDiagram, type Titled } from './BackendShowcase'
import { Eyebrow } from './shared'

type Category = Titled & { items: string[] }
type Challenge = { title: string; problem: string; solution: string; outcome: string }
export type FullstackText = {
  overview: { purpose: string; problems: string; users: string; objectives: string }
  role: string[]
  features: { intro: string; categories: Record<FullstackShowcase['featureCategories'][number], Category> }
  architecture: { intro: string; diagrams: Record<'architecture' | 'database' | 'realtime' | 'auth', Titled> }
  engineering: { intro: string; items: Titled[] }
  challenges: { items: Challenge[] }
  testing: {
    statsNote: string
    stats: Record<FullstackShowcase['testStats'][number]['id'], string>
    verified: string[]
    practices: string[]
    pending: string[]
  }
  demoNote: string
  mobile: string
  gallery: { intro: string; groups: Record<FullstackShowcase['gallery'][number]['id'], string> }
}

export function FullstackOverview({ text }: { text: FullstackText }) {
  const { t } = useTranslation()
  return (
    <div className="mt-5 grid gap-3 @2xl:grid-cols-2">
      {(['purpose', 'problems', 'users', 'objectives'] as const).map((k) => (
        <div key={k} className={card}>
          <Eyebrow>{t(`os.projects.study.${k}`)}</Eyebrow>
          <p className="mt-2 text-[14px] leading-7 text-muted">{text.overview[k]}</p>
        </div>
      ))}
    </div>
  )
}

export function FullstackRole({ text }: { text: FullstackText }) {
  return (
    <ul className="grid gap-2.5 @2xl:grid-cols-2">
      {text.role.map((x) => (
        <li key={x} className={`${card} flex gap-3 text-[13.5px] leading-6 text-muted`}>
          <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          {x}
        </li>
      ))}
    </ul>
  )
}

export function Features({ showcase, text }: { showcase: FullstackShowcase; text: FullstackText }) {
  return (
    <>
      <p className={lead}>{text.features.intro}</p>
      <div className="mt-4 grid gap-3 @2xl:grid-cols-2">
        {showcase.featureCategories.map((id) => {
          const c = text.features.categories[id]
          return (
            <section key={id} aria-labelledby={`sb-feature-${id}`} className={card}>
              <h3 id={`sb-feature-${id}`} className="text-[14px] font-semibold">
                {c.title}
              </h3>
              <p className="mt-1 text-[12.5px] leading-6 text-faint">{c.text}</p>
              <ul className="mt-2.5 space-y-1.5">
                {c.items.map((x) => (
                  <li key={x} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                    <Check size={14} aria-hidden="true" className="mt-[5px] shrink-0 text-primary" />
                    {x}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}

export function TechnicalArchitecture({ showcase, text, find }: { showcase: FullstackShowcase; text: FullstackText; find: FindDiagram }) {
  return (
    <>
      <p className={lead}>{text.architecture.intro}</p>
      <div className="mt-5 space-y-8">
        {(['architecture', 'database', 'realtime', 'auth'] as const).map((k) => (
          <div key={k}>
            <h3 className="text-[14.5px] font-semibold">{text.architecture.diagrams[k].title}</h3>
            <p className={`mt-1 ${lead}`}>{text.architecture.diagrams[k].text}</p>
            <Diagram item={find(showcase.diagrams[k])} />
          </div>
        ))}
      </div>
    </>
  )
}

export function Engineering({ text }: { text: FullstackText }) {
  return (
    <>
      <p className={lead}>{text.engineering.intro}</p>
      <Points items={text.engineering.items} />
    </>
  )
}

export function Challenges({ text }: { text: FullstackText }) {
  const { t } = useTranslation()
  return (
    <ol className="space-y-3">
      {text.challenges.items.map((c, i) => (
        <li key={c.title} className={card}>
          <h3 className="flex gap-3 text-[14px] font-semibold">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-graphite font-mono text-[11px] text-neon ring-1 ring-neon/30">{i + 1}</span>
            <span className="min-w-0 break-words">{c.title}</span>
          </h3>
          <dl className="mt-3 grid gap-3 @2xl:grid-cols-3">
            {(
              [
                ['problem', t('os.projects.study.problem')],
                ['solution', t('os.projects.study.solution')],
                ['outcome', t('os.projects.study.outcome')],
              ] as const
            ).map(([k, label]) => (
              <div key={k}>
                <dt>
                  <Eyebrow>{label}</Eyebrow>
                </dt>
                <dd className="mt-1 text-[13px] leading-6 text-muted">{c[k]}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
  )
}

/** Figures of one recorded run: each suite on its own tile, never added up. */
export function TestingSection({ showcase, text }: { showcase: FullstackShowcase; text: FullstackText }) {
  return (
    <>
      <dl className="grid grid-cols-2 gap-2.5 @2xl:grid-cols-3">
        {showcase.testStats.map((s) => (
          <div key={s.id} className="flex flex-col-reverse justify-end rounded-xl border border-card-border bg-bg-subtle/60 px-4 py-3.5">
            <dt className="mt-1 text-[12px] leading-5 text-muted">{text.testing.stats[s.id]}</dt>
            <dd className="text-3xl font-semibold tracking-tight tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mb-4 mt-2 font-mono text-[10.5px] leading-5 text-faint">{text.testing.statsNote}</p>
      <Testing text={text} />
    </>
  )
}
