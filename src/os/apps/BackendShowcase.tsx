/**
 * Case-study blocks for a backend project (no user interface): statistics, features by role, workflows,
 * architecture, database, security, testing and source. They sit inside CaseStudy's numbered sections and use the
 * same cards, type and viewer as the other showcases. Structure: data/showcases.ts; text: content.projects.<slug>.showcase.
 */
import { Check, CircleDashed, Maximize2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Project } from '../../data/portfolio'
import type { BackendShowcase } from '../../data/showcases'
import { Viewer, type GalleryItem } from './MediaGallery'
import { ProjectActions } from './ProjectActions'
import { Eyebrow, SmartImage } from './shared'

export type Titled = { title: string; text: string }
export type ShowcaseText = {
  overview: { purpose: string; problems: string; scope: string; approach: string }
  statsNote: string
  roles: Record<'admin' | 'teacher' | 'student' | 'parent', { title: string; items: string[] }>
  workflows: Record<'admission' | 'attendance' | 'grading' | 'finance', Titled>
  architecture: { text: string; points: Titled[] }
  database: { text: string }
  security: { text: string; items: Titled[] }
  apiNote: string
  testing: { verified: string[]; practices: string[]; pending: string[] }
  source: string
}

/** A diagram by caption id → a gallery item (undefined when it is not configured, so nothing broken is drawn). */
export type FindDiagram = (id: string) => GalleryItem | undefined

export const card = 'rounded-xl border border-card-border bg-bg-subtle/60 p-4'
export const lead = 'max-w-3xl text-[14px] leading-7 text-muted'

/**
 * One diagram in the page: the whole picture on a white sheet, opening the shared full-size preview (with zoom).
 * Wide diagrams keep a minimum width and scroll inside their own frame on narrow screens; `tall` ones scroll vertically.
 */
export function Diagram({ item, tall = false }: { item?: GalleryItem; tall?: boolean }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement | null>(null)
  if (!item?.zoom) return null
  const { width, height } = item.zoom
  const wide = width / height > 2
  const show = (el: HTMLButtonElement) => {
    trigger.current = el
    setOpen(true)
  }
  const label = `${t('os.projects.study.openFull')}: ${item.caption ?? item.alt}`
  return (
    <figure className="mt-3">
      <div className={`overflow-x-auto overscroll-x-contain rounded-xl border border-card-border bg-white ${tall ? 'max-h-[440px] overflow-y-auto' : ''}`}>
        <button type="button" onClick={(e) => show(e.currentTarget)} aria-label={label} className={`block w-full cursor-zoom-in ${wide || tall ? 'min-w-[600px]' : ''}`}>
          <span className="block" style={{ aspectRatio: `${width} / ${height}` }}>
            <SmartImage
              src={item.remote?.full.src ?? item.zoom.src}
              srcSet={item.remote?.full.srcSet}
              sizes="(min-width: 1024px) 860px, 720px"
              alt={item.alt}
              lazy
              className="h-full w-full"
              imgClassName="object-contain"
            />
          </span>
        </button>
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="min-w-0 text-[12.5px] leading-5 text-muted">
          {item.caption}
          {(wide || tall) && <span className="block text-[11.5px] text-faint @2xl:hidden">{t('os.projects.study.swipeHint')}</span>}
        </span>
        <button
          type="button"
          onClick={(e) => show(e.currentTarget)}
          aria-label={label}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-card-border px-2.5 py-1 text-[12px] font-medium text-muted transition-colors hover:border-primary/60 hover:text-primary"
        >
          <Maximize2 size={12} aria-hidden="true" />
          {t('os.projects.study.enlarge')}
        </button>
      </figcaption>
      {open && (
        <Viewer
          items={[item]}
          index={0}
          onIndex={() => undefined}
          onClose={() => {
            setOpen(false)
            requestAnimationFrame(() => trigger.current?.focus())
          }}
        />
      )}
    </figure>
  )
}

export function OverviewCards({ text }: { text: ShowcaseText }) {
  const { t } = useTranslation()
  return (
    <div className="mt-5 grid gap-3 @2xl:grid-cols-2">
      {(['purpose', 'problems', 'scope', 'approach'] as const).map((k) => (
        <div key={k} className={card}>
          <Eyebrow>{t(`os.projects.study.${k}`)}</Eyebrow>
          <p className="mt-2 text-[14px] leading-7 text-muted">{text.overview[k]}</p>
        </div>
      ))}
    </div>
  )
}

export function Statistics({ showcase, text }: { showcase: BackendShowcase; text: ShowcaseText }) {
  const { t } = useTranslation()
  return (
    <>
      <dl className="grid grid-cols-2 gap-2.5 @2xl:grid-cols-3">
        {showcase.stats.map((s) => (
          <div key={s.id} className="flex flex-col-reverse justify-end rounded-xl border border-card-border bg-bg-subtle/60 px-4 py-3.5">
            <dt className="mt-1 text-[12px] leading-5 text-muted">{t(`os.projects.study.stats.${s.id}`)}</dt>
            <dd className="text-3xl font-semibold tracking-tight tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 font-mono text-[10.5px] leading-5 text-faint">{text.statsNote}</p>
    </>
  )
}

export function Roles({ text }: { text: ShowcaseText }) {
  return (
    <div className="grid gap-3 @2xl:grid-cols-2">
      {(['admin', 'teacher', 'student', 'parent'] as const).map((r) => (
        <div key={r} className={card}>
          <h3 className="text-[14px] font-semibold">{text.roles[r].title}</h3>
          <ul className="mt-2 space-y-1">
            {text.roles[r].items.map((x) => (
              <li key={x} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {x}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export function Workflows({ showcase, text, find }: { showcase: BackendShowcase; text: ShowcaseText; find: FindDiagram }) {
  return (
    <div className="space-y-7">
      {showcase.diagrams.workflows.map((w) => (
        <div key={w.id}>
          <h3 className="text-[14.5px] font-semibold">{text.workflows[w.id].title}</h3>
          <p className={`mt-1 ${lead}`}>{text.workflows[w.id].text}</p>
          <Diagram item={find(w.diagram)} />
        </div>
      ))}
    </div>
  )
}

export function Points({ items }: { items: Titled[] }) {
  return (
    <div className="mt-4 grid gap-3 @2xl:grid-cols-2">
      {items.map((x) => (
        <div key={x.title} className={card}>
          <h3 className="text-[13.5px] font-semibold">{x.title}</h3>
          <p className="mt-1 text-[13px] leading-6 text-muted">{x.text}</p>
        </div>
      ))}
    </div>
  )
}

export function Architecture({ showcase, text, find }: { showcase: BackendShowcase; text: ShowcaseText; find: FindDiagram }) {
  return (
    <>
      <p className={lead}>{text.architecture.text}</p>
      <Diagram item={find(showcase.diagrams.architecture)} />
      <Points items={text.architecture.points} />
    </>
  )
}

export function Database({ showcase, text, find }: { showcase: BackendShowcase; text: ShowcaseText; find: FindDiagram }) {
  return (
    <>
      <p className={lead}>{text.database.text}</p>
      <Diagram item={find(showcase.diagrams.erdOverview)} />
      <Diagram item={find(showcase.diagrams.erdFull)} tall />
    </>
  )
}

export function Security({ showcase, text, find }: { showcase: BackendShowcase; text: ShowcaseText; find: FindDiagram }) {
  return (
    <>
      <p className={lead}>{text.security.text}</p>
      <Points items={text.security.items} />
      <Diagram item={find(showcase.diagrams.authentication)} />
    </>
  )
}

/** Verified / practices / not-yet-verified lists. Takes only the `testing` part, so a full-stack showcase can reuse it. */
export function Testing({ text }: { text: { testing: ShowcaseText['testing'] } }) {
  const { t } = useTranslation()
  const groups = [
    { id: 'verified', items: text.testing.verified, Icon: Check, tone: 'text-primary', wide: true },
    { id: 'practices', items: text.testing.practices, Icon: Check, tone: 'text-faint', wide: false },
    { id: 'pending', items: text.testing.pending, Icon: CircleDashed, tone: 'text-faint', wide: false },
  ] as const
  return (
    <div className="grid gap-3 @2xl:grid-cols-2">
      {groups.map(({ id, items, Icon, tone, wide }) => (
        <div key={id} className={`${card} ${wide ? '@2xl:col-span-2' : ''} ${id === 'pending' ? 'border-dashed' : ''}`}>
          <Eyebrow>{t(`os.projects.study.${id}`)}</Eyebrow>
          <ul className="mt-2.5 space-y-2">
            {items.map((x) => (
              <li key={x} className="flex gap-2.5 text-[13px] leading-6 text-muted">
                <Icon size={14} aria-hidden="true" className={`mt-[5px] shrink-0 ${tone}`} />
                {x}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export function Source({ project, text }: { project: Project; text: ShowcaseText }) {
  return (
    <>
      <p className={lead}>{text.source}</p>
      <ProjectActions project={project} className="mt-4" />
      {project.repoUrl && <p className="mt-2 break-all font-mono text-[11px] text-faint">{project.repoUrl.replace(/^https:\/\//, '')}</p>}
    </>
  )
}
