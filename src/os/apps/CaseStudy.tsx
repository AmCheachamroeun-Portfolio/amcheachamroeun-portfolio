import { isReducedMotion } from '../../lib/settings'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { MockBadge } from '../../components/ui/MockBadge'
import { mockImages, pickImage } from '../../data/images'
import { featuredProject, socials, type Project } from '../../data/portfolio'
import { coverFor, getProjectMedia, type MediaShot } from '../../data/projectMedia'
import { backendShowcases, fullstackShowcases } from '../../data/showcases'
import { useIsDark } from '../../hooks/useIsDark'
import { SHOW_PLACEHOLDERS } from '../../lib/placeholder'
import { publicLiveUrl } from '../../lib/url'
import * as Backend from './BackendShowcase'
import * as Fullstack from './FullstackShowcase'
import { ProjectActions } from './ProjectActions'
import { easeOut } from '../../lib/motion'
import { MediaGallery, ProjectVideo, type GalleryItem, type GallerySet } from './MediaGallery'
import { BrowserFrame, Eyebrow, Pill, SmartImage, TechBadge } from './shared'

export type ProjectText = {
  tagline?: string
  /** optional longer text for the project card (the tagline is used otherwise) */
  card?: string
  description: string
  highlights: string[]
}
type Study = {
  objectives?: string[]
  problem?: string
  solution?: string
  role?: string[]
  architecture?: string
  challenges?: string[]
}

/** Category worked out from the technology list (or set explicitly with `category` in portfolio.ts). */
export function projectCategory(p: Project): NonNullable<Project['category']> {
  if (p.category) return p.category
  const tech = p.tech.map((x) => x.toLowerCase())
  if (tech.includes('wordpress')) return 'cms'
  const back = tech.some((x) =>
    ['nestjs', 'node.js', 'express.js', 'spring boot', 'postgresql', 'docker', 'mongodb', 'mysql', 'supabase', 'firebase'].includes(x),
  )
  const front = tech.some((x) => ['react', 'next.js', 'vite', 'tailwind', 'vue', 'angular', 'nuxt.js'].includes(x))
  return back && front ? 'fullstack' : back ? 'backend' : 'frontend'
}

const layerOf = (name: string): 'client' | 'server' | 'data' | 'infra' => {
  const n = name.toLowerCase()
  if (['react', 'next.js', 'vite', 'typescript', 'javascript', 'tailwind', 'redux', 'vue', 'angular', 'nuxt.js', 'tanstack query', 'pinia', 'zustand', 'dexie', 'echarts'].includes(n)) return 'client'
  if (['nestjs', 'node.js', 'express.js', 'spring boot', 'graphql', 'postman', 'gemini api'].includes(n)) return 'server'
  if (['postgresql', 'mongodb', 'mysql', 'supabase', 'firebase', 'wordpress'].includes(n)) return 'data'
  return 'infra'
}

type Block = { id: string; label: string; body: ReactNode; tag?: ReactNode; show?: boolean }

/** One numbered section: label on the left, content on the right. */
function Section({ id, n, title, children, tag }: { id: string; n: number; title: string; children: ReactNode; tag?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="grid scroll-mt-14 gap-3 border-t border-card-border py-7 @3xl:grid-cols-[190px_1fr] @3xl:gap-10">
      <div>
        <p className="font-mono text-[11px] text-primary">{String(n).padStart(2, '0')}</p>
        <h2 id={`${id}-h`} className="mt-0.5 text-[17px] font-semibold tracking-tight">
          {title}
        </h2>
        {tag && <div className="mt-2">{tag}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

const bullets = (items: string[]) => (
  <ul className="space-y-2">
    {items.map((x, i) => (
      <li key={i} className="flex gap-3 text-[14px] leading-7 text-muted">
        <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        {x}
      </li>
    ))}
  </ul>
)

/** The sticky list of sections; marks the one being read. Kept separate so scrolling re-renders only this bar. */
function SectionNav({ label, scroller, items, onGo }: { label: string; scroller: RefObject<HTMLDivElement | null>; items: { id: string; label: string }[]; onGo: (id: string) => void }) {
  const bar = useRef<HTMLElement>(null)
  const [current, setCurrent] = useState<string>()
  const ids = items.map((i) => i.id).join(' ')

  useEffect(() => {
    const box = scroller.current
    if (!box) return
    let frame = 0
    const read = () => {
      frame = 0
      const line = box.getBoundingClientRect().top + (bar.current?.offsetHeight ?? 0) + 80
      const sections = ids.split(' ').flatMap((id) => document.getElementById(`cs-${id}`) ?? [])
      const atEnd = box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 2
      const here = atEnd ? sections.at(-1) : sections.filter((s) => s.getBoundingClientRect().top <= line).at(-1)
      setCurrent(here?.id.slice(3))
    }
    const onScroll = () => (frame ||= requestAnimationFrame(read))
    box.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      box.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [scroller, ids])

  // keep the marked item in view by scrolling the bar only — never the page
  useEffect(() => {
    const el = bar.current
    const item = el?.querySelector<HTMLElement>('[aria-current]')
    if (el && item) el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: isReducedMotion() ? 'auto' : 'smooth' })
  }, [current])

  return (
    <nav ref={bar} aria-label={label} className="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b border-card-border bg-sheet/90 px-4 py-2 backdrop-blur [scrollbar-width:none] @2xl:px-8">
      {items.map((i) => (
        <button
          key={i.id}
          type="button"
          onClick={() => onGo(i.id)}
          aria-current={current === i.id ? 'location' : undefined}
          className={`shrink-0 rounded-lg px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 ${
            current === i.id ? 'bg-fg/10 text-fg shadow-[inset_0_-2px_0_var(--primary)]' : 'text-muted hover:bg-fg/5 hover:text-fg'
          }`}
        >
          {i.label}
        </button>
      ))}
    </nav>
  )
}

/** A detailed, product-style case study that fills the Projects workspace (no popup). */
export function CaseStudy({
  project,
  text,
  all,
  onBack,
  onOpen,
}: {
  project: Project
  text: ProjectText
  all: Project[]
  onBack: () => void
  onOpen: (slug: string) => void
}) {
  const { t, i18n } = useTranslation()
  const featured = project.slug === featuredProject.slug
  const category = projectCategory(project)
  const next = all[(all.findIndex((p) => p.slug === project.slug) + 1) % all.length]

  /* the case-study text: real when content.projects.<slug>.study exists, labelled placeholders until then */
  const studyKey = `content.projects.${project.slug}.study`
  const real =
    (i18n.exists(studyKey)
      ? (t(studyKey as 'content.projects.cashcompass.study', {
          returnObjects: true,
        }) as unknown as Study)
      : {}) ?? {}
  const ph = (key: string) => t(`os.projects.study.placeholder.${key}` as 'os.projects.study.placeholder.problem', { returnObjects: true }) as unknown
  const study = {
    objectives: real.objectives ?? (ph('objectives') as string[]),
    problem: real.problem ?? (ph('problem') as string),
    solution: real.solution ?? (ph('solution') as string),
    role: real.role ?? (ph('role') as string[]),
    architecture: real.architecture ?? (ph('architecture') as string),
    challenges: real.challenges ?? (ph('challenges') as string[]),
  }
  const tag = (isReal: boolean) =>
    isReal ? null : (
      <div className="space-y-1">
        <MockBadge kind="placeholder" />
        <p className="font-mono text-[10px] leading-snug text-faint">{t('os.projects.study.placeholderNote', { slug: project.slug })}</p>
      </div>
    )

  /* media: theme-matched local cover, Cloudinary/local screenshots (desktop + mobile), demo video. Config: data/projectMedia.ts */
  const dark = useIsDark()
  const media = getProjectMedia(project.slug)
  const cover = coverFor(project.slug, dark)
  const alt = (n: number) => t('os.projects.study.shotAlt', { n, name: project.name })
  const shotItem = (s: MediaShot): GalleryItem => {
    const key = `content.projects.${project.slug}.media.${s.id}`
    const caption = i18n.exists(key) ? (t(key as 'content.projects.cashcompass.tagline')) : s.caption
    const altKey = `content.projects.${project.slug}.mediaAlt.${s.id}`
    const description = i18n.exists(altKey) ? t(altKey as 'content.projects.cashcompass.tagline') : t('os.projects.study.shotAltReal', { caption, name: project.name })
    return { id: s.id, caption, alt: description, remote: s.remote, zoom: s.zoom }
  }
  /* a backend project: extra sections (data/showcases.ts) and a gallery grouped by role */
  const showcase = backendShowcases[project.slug]
  const showcaseText = showcase ? (t(`content.projects.${project.slug}.showcase` as 'content.projects.school-management-system.showcase', { returnObjects: true }) as unknown as Backend.ShowcaseText) : undefined
  /* a full-stack project with a UI: its own case-study sections (data/showcases.ts, os/apps/FullstackShowcase.tsx) */
  const fullstack = fullstackShowcases[project.slug]
  const fullstackText = fullstack ? (t(`content.projects.${project.slug}.showcase` as 'content.projects.cashcompass.tagline', { returnObjects: true }) as unknown as Fullstack.FullstackText) : undefined
  const findDiagram: Backend.FindDiagram = (id) => {
    const s = media?.diagrams.find((d) => d.id === id)
    return s && shotItem(s)
  }
  const sets: GallerySet[] = []
  /* the full-stack showcase builds its own sets: featured shots, mobile, and the rest grouped by area */
  const shot = (id: string) => media?.desktop.find((x) => x.id === id)
  const fsFeatured = fullstack ? fullstack.featured.flatMap((id) => shot(id) ?? []).map(shotItem) : []
  const fsMobile = fullstack ? fullstack.mobile.flatMap((id) => media?.mobile.find((x) => x.id === id) ?? []).map(shotItem) : []
  const fsGroups: GallerySet[] =
    fullstack && fullstackText
      ? fullstack.gallery
          .map((g) => ({ id: g.id, label: fullstackText.gallery.groups[g.id], items: g.shots.flatMap((id) => shot(id) ?? []).map(shotItem) }))
          .filter((g) => g.items.length)
      : []
  if (media?.desktop.length) sets.push({ id: 'desktop', label: t('os.projects.study.sets.desktop'), items: media.desktop.map(shotItem) })
  if (media?.mobile.length) sets.push({ id: 'mobile', label: t('os.projects.study.sets.mobile'), portrait: true, items: media.mobile.map(shotItem) })
  for (const g of media?.groups ?? []) sets.push({ id: g.id, label: t(`os.projects.study.groups.${g.id}`), contain: true, items: g.items.map(shotItem) })
  /* nothing configured: the project's own `gallery` paths, or its preview + labelled mock frames */
  const legacy = useMemo(() => {
    if (project.gallery?.length) return project.gallery.map((src) => ({ src, isMock: false }))
    const main = pickImage(project.image, mockImages.projects[project.slug])
    return [...(main ? [main] : []), ...mockImages.projectGallery.map((src) => ({ src, isMock: true }))]
  }, [project])
  if (!sets.length && !media)
    sets.push({
      id: 'desktop',
      label: t('os.projects.study.gallery'),
      items: legacy.map((g, n) => ({ id: g.src, local: g.src, isMock: g.isMock, alt: g.isMock ? alt(n + 1) : t('projects.previewAlt', { name: project.name }) })),
    })
  const hero = cover ? { src: cover, isMock: false } : legacy[0]
  const hasDemo = !!(media?.video || media?.gif)

  const layers = (['client', 'server', 'data', 'infra'] as const)
    .map((l) => ({
      key: l,
      items: project.tech.filter((x) => layerOf(x) === l),
    }))
    .filter((l) => l.items.length)

  const scroller = useRef<HTMLDivElement>(null)
  const settle = useRef<number[]>([])
  const clearSettle = () => {
    settle.current.forEach(window.clearTimeout)
    settle.current = []
  }
  useEffect(() => clearSettle, [])
  const go = (id: string) => {
    const reduce = isReducedMotion()
    const target = document.getElementById(`cs-${id}`)
    if (!target) return
    clearSettle()
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    // Images and video posters above the target can finish loading mid-scroll and
    // push it away from where the smooth scroll was heading. Re-check once the
    // layout has settled and snap to the right place if it drifted.
    const recheck = () => {
      const box = scroller.current
      if (!box || !target.isConnected) return
      const nav = box.querySelector('nav')?.getBoundingClientRect().height ?? 0
      const drift = target.getBoundingClientRect().top - box.getBoundingClientRect().top - nav
      const atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 2
      if (Math.abs(drift) > 24 && !(atEnd && drift > 0)) target.scrollIntoView({ behavior: 'auto', block: 'start' })
    }
    settle.current = [window.setTimeout(recheck, 900), window.setTimeout(recheck, 2200)]
  }


  const links = <ProjectActions project={project} fallbackRepo={socials.github.url} />

  /* ── the sections, in page order. Sections whose real text has not been written yet stay hidden in production
     (visible in dev, with a placeholder tag). ── */
  const facts = (
    <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-card-border bg-card-border @2xl:grid-cols-4">
      {[
        [t('os.projects.study.facts.category'), t(`os.projects.category.${category}`)],
        [t('os.projects.study.facts.status'), publicLiveUrl(project.liveUrl) ? t('projects.live') : t('projects.repoOnly')],
        [t('os.projects.study.facts.stack'), String(project.tech.length)],
        [t('os.projects.study.facts.repo'), project.repoUrl ? 'GitHub' : socials.github.label],
      ].map(([k, v]) => (
        <div key={k} className="bg-sheet px-4 py-3">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-faint">{k}</dt>
          <dd className="mt-0.5 break-words text-[14px] font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  )

  const overview: Block = {
    id: 'overview',
    label: t('os.projects.study.overview'),
    body: (
      <>
        <p className="max-w-3xl text-[15px] leading-8 text-muted">{text.description}</p>
        {showcaseText && <Backend.OverviewCards text={showcaseText} />}
        {fullstackText && <Fullstack.FullstackOverview text={fullstackText} />}
        {facts}
      </>
    ),
  }
  const stack: Block = {
    id: 'stack',
    label: t('os.projects.study.stack'),
    body: (
      <ul className="flex flex-wrap gap-2">
        {project.tech.map((n) => (
          <li key={n}>
            <TechBadge name={n} />
          </li>
        ))}
      </ul>
    ),
  }
  const challenges: Block = {
    id: 'challenges',
    label: t('os.projects.study.challenges'),
    show: !!real.challenges || SHOW_PLACEHOLDERS,
    tag: tag(!!real.challenges),
    body: bullets(study.challenges),
  }
  const demo: Block = {
    id: 'demo',
    label: t('os.projects.study.demo'),
    show: hasDemo,
    body: <ProjectVideo src={media?.video} gif={media?.gif} poster={media?.poster} title={t('os.projects.study.demoLabel', { name: project.name })} />,
  }
  const galleryTitle = showcase ? t('os.projects.study.apiGallery') : t('os.projects.study.gallery')
  const gallery: Block = {
    id: 'gallery',
    label: galleryTitle,
    show: sets.length > 0 && (sets.some((x) => x.items.some((g) => !g.isMock)) || SHOW_PLACEHOLDERS),
    body: (
      <>
        {showcaseText && <p className="mb-4 max-w-3xl text-[14px] leading-7 text-muted">{showcaseText.apiNote}</p>}
        {sets.length > 0 && <MediaGallery title={galleryTitle} sets={sets} />}
      </>
    ),
  }

  const fullstackBlocks: Block[] | undefined =
    fullstack && fullstackText
      ? [
          overview,
          { id: 'role', label: t('os.projects.study.role'), body: <Fullstack.FullstackRole text={fullstackText} /> },
          {
            ...demo,
            body: (
              <>
                <ProjectVideo src={media?.video} gif={media?.gif} poster={media?.poster} title={t('os.projects.study.demoLabel', { name: project.name })} />
                <p className="mt-2 font-mono text-[10.5px] leading-5 text-faint">{fullstackText.demoNote}</p>
              </>
            ),
          },
          {
            id: 'featured',
            label: t('os.projects.study.featured'),
            show: fsFeatured.length > 0,
            body: <MediaGallery title={t('os.projects.study.featured')} sets={[{ id: 'featured', label: t('os.projects.study.featured'), items: fsFeatured }]} />,
          },
          { id: 'features', label: t('os.projects.study.features'), body: <Fullstack.Features showcase={fullstack} text={fullstackText} /> },
          stack,
          {
            id: 'architecture',
            label: t('os.projects.study.technicalArchitecture'),
            body: <Fullstack.TechnicalArchitecture showcase={fullstack} text={fullstackText} find={findDiagram} />,
          },
          { id: 'engineering', label: t('os.projects.study.engineering'), body: <Fullstack.Engineering text={fullstackText} /> },
          { id: 'challenges', label: t('os.projects.study.challenges'), body: <Fullstack.Challenges text={fullstackText} /> },
          { id: 'testing', label: t('os.projects.study.testing'), body: <Fullstack.TestingSection showcase={fullstack} text={fullstackText} /> },
          {
            id: 'mobile',
            label: t('os.projects.study.mobileExperience'),
            show: fsMobile.length > 0,
            body: (
              <>
                <p className="mb-4 max-w-3xl text-[14px] leading-7 text-muted">{fullstackText.mobile}</p>
                <MediaGallery title={t('os.projects.study.mobileExperience')} sets={[{ id: 'mobile', label: t('os.projects.study.sets.mobile'), portrait: true, items: fsMobile }]} />
              </>
            ),
          },
          {
            id: 'gallery',
            label: t('os.projects.study.fullGallery'),
            show: fsGroups.length > 0,
            body: (
              <>
                <p className="mb-4 max-w-3xl text-[14px] leading-7 text-muted">{fullstackText.gallery.intro}</p>
                <MediaGallery title={t('os.projects.study.fullGallery')} sets={fsGroups} />
              </>
            ),
          },
        ]
      : undefined

  const blocks: Block[] =
    fullstackBlocks ??
    (showcase && showcaseText
      ? [
          overview,
          { id: 'stats', label: t('os.projects.study.statistics'), body: <Backend.Statistics showcase={showcase} text={showcaseText} /> },
          stack,
          { id: 'roles', label: t('os.projects.study.roles'), body: <Backend.Roles text={showcaseText} /> },
          { id: 'workflows', label: t('os.projects.study.workflows'), body: <Backend.Workflows showcase={showcase} text={showcaseText} find={findDiagram} /> },
          { id: 'architecture', label: t('os.projects.study.systemArchitecture'), body: <Backend.Architecture showcase={showcase} text={showcaseText} find={findDiagram} /> },
          { id: 'database', label: t('os.projects.study.database'), body: <Backend.Database showcase={showcase} text={showcaseText} find={findDiagram} /> },
          { id: 'security', label: t('os.projects.study.security'), body: <Backend.Security showcase={showcase} text={showcaseText} find={findDiagram} /> },
          gallery,
          { id: 'testing', label: t('os.projects.study.testing'), body: <Backend.Testing text={showcaseText} /> },
          challenges,
          demo,
          { id: 'source', label: t('os.projects.study.sourceCode'), body: <Backend.Source project={project} text={showcaseText} /> },
        ]
      : [
          overview,
          { id: 'objectives', label: t('os.projects.study.objectives'), show: !!real.objectives || SHOW_PLACEHOLDERS, tag: tag(!!real.objectives), body: bullets(study.objectives) },
          {
            id: 'problem',
            label: t('os.projects.study.problemSolution'),
            show: (!!real.problem && !!real.solution) || SHOW_PLACEHOLDERS,
            tag: tag(!!real.problem && !!real.solution),
            body: (
              <div className="grid gap-3 @2xl:grid-cols-2">
                {[
                  [t('os.projects.study.problem'), study.problem],
                  [t('os.projects.study.solution'), study.solution],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-card-border bg-bg-subtle/60 p-4">
                    <Eyebrow>{k}</Eyebrow>
                    <p className="mt-2 text-[14px] leading-7 text-muted">{v}</p>
                  </div>
                ))}
              </div>
            ),
          },
          { id: 'role', label: t('os.projects.study.role'), show: !!real.role || SHOW_PLACEHOLDERS, tag: tag(!!real.role), body: bullets(study.role) },
          stack,
          {
            id: 'features',
            label: t('os.projects.study.features'),
            body: (
              <ol className="grid gap-3 @2xl:grid-cols-2">
                {text.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="group flex gap-3 rounded-xl border border-card-border bg-bg-subtle/60 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-graphite font-mono text-[11px] text-neon ring-1 ring-neon/30">
                      {i + 1}
                    </span>
                    <span className="text-[14px] leading-7">{h}</span>
                  </li>
                ))}
              </ol>
            ),
          },
          {
            id: 'architecture',
            label: t('os.projects.study.architecture'),
            show: !!real.architecture || SHOW_PLACEHOLDERS,
            tag: tag(!!real.architecture),
            body: (
              <>
                <p className="max-w-3xl text-[14px] leading-7 text-muted">{study.architecture}</p>
                <figure className="mt-5">
                  <div className="os-chrome rounded-xl border border-edge bg-graphite p-4 text-warm">
                    {layers.map((l, i) => (
                      <div key={l.key}>
                        {i > 0 && <div aria-hidden="true" className="mx-auto h-4 w-px border-l border-dashed border-neon/50" />}
                        <div className="flex flex-col gap-2 rounded-lg border border-edge bg-graphite-2 px-3 py-2.5 @md:flex-row @md:items-center @md:gap-4">
                          <span className="w-44 shrink-0 font-mono text-[10.5px] uppercase tracking-[0.14em] text-neon">
                            {t(`os.projects.study.layers.${l.key}`)}
                          </span>
                          <ul className="flex flex-wrap gap-1.5">
                            {l.items.map((x) => (
                              <li key={x} className="rounded-md border border-edge px-2 py-0.5 font-mono text-[11.5px]">
                                {x}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ))}
                  </div>
                  <figcaption className="mt-2 font-mono text-[10.5px] text-faint">{t('os.projects.study.stackNote')}</figcaption>
                </figure>
              </>
            ),
          },
          challenges,
          demo,
          gallery,
        ])
  const shown = blocks.filter((b) => b.show !== false)
  const jumps = shown.filter((b) => b.id === 'demo' || b.id === 'gallery')

  return (
    <div ref={scroller} className="@container h-full overflow-y-auto scroll-smooth motion-reduce:scroll-auto">
      {/* ── hero ── */}
      <header className="os-chrome relative isolate overflow-hidden bg-graphite text-warm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-72"
          style={{ background: `radial-gradient(55% 100% at 50% 0%, ${project.accent}2e, ${project.accent}0d 50%, transparent 75%)` }}
        />
        <div aria-hidden="true" className="grid-bg absolute inset-0 -z-10 opacity-40" />
        <div className="px-5 pb-0 pt-5 @2xl:px-8 @2xl:pt-7">
          <button
            type="button"
            onClick={onBack}
            className="mb-5 inline-flex items-center gap-1.5 rounded-md text-[12.5px] text-steel transition-colors hover:text-neon"
          >
            <ArrowLeft size={14} />
            {t('os.projects.back')}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            {featured && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-graphite-2 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-neon ring-1 ring-neon/40">
                <Sparkles size={11} />
                {t('projects.featured')}
              </span>
            )}
            <span className="rounded-full border border-edge px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-steel">
              {t(`os.projects.category.${category}`)}
            </span>
            {publicLiveUrl(project.liveUrl) ? <Pill>{t('projects.live')}</Pill> : <Pill tone="muted">{t('projects.repoOnly')}</Pill>}
          </div>
          <h1 className="mt-3 text-[clamp(1.75rem,4.2cqw,2.9rem)] font-semibold leading-[1.05] tracking-tight">{project.name}</h1>
          {text.tagline && <p className="mt-2 max-w-2xl text-[15px] text-neon">{text.tagline}</p>}
          <div className="mt-5">{links}</div>
          {jumps.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]">
              {jumps.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => go(b.id)}
                  className="inline-flex items-center gap-1 rounded-md py-1 text-steel transition-colors hover:text-neon"
                >
                  {b.label}
                  <ArrowRight size={12} className="rotate-90" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        {hero && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: easeOut }}
            className="relative mt-7 px-5 @2xl:px-10"
          >
            <BrowserFrame label={`${project.slug}.${category === 'restapi' ? 'api' : 'app'}`} className="relative mx-auto max-w-4xl rounded-b-none border-b-0">
              <SmartImage
                key={hero.src}
                src={hero.src}
                alt={hero.isMock ? alt(1) : t('projects.previewAlt', { name: project.name })}
                className="aspect-[16/9] bg-graphite"
                imgClassName="object-cover object-top"
              />
              {hero.isMock && <MockBadge kind="concept" className="absolute right-3 top-11" />}
            </BrowserFrame>
          </motion.div>
        )}
      </header>

      {/* ── in-page navigation ── */}
      <SectionNav label={t('os.projects.study.sections')} scroller={scroller} items={shown} onGo={go} />

      <div className="px-5 pb-8 @2xl:px-8">
        {shown.map((b, i) => (
          <Section key={b.id} id={`cs-${b.id}`} n={i + 1} title={b.label} tag={b.tag}>
            {b.body}
          </Section>
        ))}

        {/* ── footer: links + next project ── */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-card-border pt-7">
          {links}
          {next && next.slug !== project.slug && (
            <button
              type="button"
              onClick={() => onOpen(next.slug)}
              className="group inline-flex items-center gap-2 rounded-lg border border-card-border px-4 py-2.5 text-[13px] font-medium transition-colors hover:border-primary hover:text-primary"
            >
              <span className="text-faint">{t('os.projects.study.next')}</span>
              <span className="max-w-[12rem] truncate">{next.name}</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
