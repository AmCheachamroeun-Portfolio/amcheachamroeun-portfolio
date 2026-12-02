import { ArrowRight, Mail, Send } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MockBadge } from '../../components/ui/MockBadge'
import { mockImages, pickImage } from '../../data/images'
import { about, profile, shortNames, socials } from '../../data/portfolio'
import { GithubIcon, LinkedinIcon, TechTile, TelegramIcon } from '../../lib/icons'
import { SHOW_PLACEHOLDERS, shown } from '../../lib/placeholder'
import { techIcons, type TechKey } from '../../lib/tech'
import { shortcutLabel } from '../CommandPalette'
import { useOSActions } from '../hooks'
import { useLayoutMode } from '../layout'
import { CvActions } from './CvActions'
import { NarrationPlayer } from './NarrationPlayer'

const tools: TechKey[] = [...about.orbitInner, ...about.orbitOuter]
const heading = 'font-mono text-[10.5px] uppercase tracking-[0.16em] text-faint'
const secondary =
  'inline-flex items-center gap-2 rounded-lg border border-card-border bg-sheet px-4 py-2 text-[13px] font-medium transition-colors hover:border-primary hover:text-primary'

/** About Me → a personal introduction: portrait, name, bio with narration, then the supporting facts. */
export default function AboutApp() {
  const { t, i18n } = useTranslation()
  const { openApp } = useOSActions()
  const [reading, setReading] = useState<number | null>(null) // paragraph the narration is on
  const photo = pickImage(profile.photo, mockImages.profile)
  const paragraphs = (t('content.about.paragraphs', { returnObjects: true }) as string[]).filter(shown)
  const mobile = useLayoutMode() === 'mobile'
  const chips = t('content.about.chips', { returnObjects: true })
  const features = t('content.about.features', { returnObjects: true }) as unknown as { title: string; description: string }[]

  const info: [string, string][] = [
    [t('os.about.role'), t('content.profile.role')],
    [t('os.about.location'), t('content.profile.location')],
    [t('os.about.handle'), `${profile.handle}${profile.handleSuffix}`],
    // names already readable inside the page heading are not repeated
    [t('os.about.aka'), shortNames()],
  ]

  const social = [
    { href: `mailto:${socials.email}`, label: t('contact.email'), icon: <Mail size={16} /> },
    { href: socials.github.url, label: t('contact.github'), icon: <GithubIcon size={16} /> },
    { href: socials.linkedin.url, label: t('contact.linkedin'), icon: <LinkedinIcon size={16} /> },
    { href: socials.telegram.url, label: t('contact.telegram'), icon: <TelegramIcon size={16} /> },
  ]

  // shown in the sidebar of a wide window, and in the reading column of a narrow one
  const links = (className: string) => (
    <ul aria-label={t('os.about.links')} className={`gap-2 ${className}`}>
      {social.map((s) => (
        <li key={s.label}>
          <a
            href={s.href}
            {...(s.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
            aria-label={s.label}
            title={s.label}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-card-border bg-sheet text-muted transition-colors hover:border-primary hover:text-primary pointer-fine:h-10 pointer-fine:w-10"
          >
            {s.icon}
          </a>
        </li>
      ))}
    </ul>
  )

  const details = (className: string) => (
    <dl className={className}>
      {info.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-4 border-t border-card-border py-2.5 first:border-t-0 @3xl:block">
          <dt className="shrink-0 text-[11.5px] text-faint">{k}</dt>
          <dd className="min-w-0 break-words text-right text-[13px] font-medium @3xl:mt-0.5 @3xl:text-left">{v}</dd>
        </div>
      ))}
    </dl>
  )

  return (
    <div className="@container h-full">
      <div className="h-full overflow-y-auto @3xl:grid @3xl:grid-cols-[272px_1fr] @3xl:overflow-hidden">
        <aside className="px-5 pt-7 @3xl:sidebar-material @3xl:overflow-y-auto @3xl:border-r @3xl:border-card-border @3xl:p-5">
          <figure className="relative mx-auto h-32 w-32 overflow-hidden rounded-[28px] bg-[#cdced2] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.55)] ring-1 ring-black/10 @3xl:aspect-[4/5] @3xl:h-auto @3xl:w-full @3xl:rounded-2xl">
            {photo && (!photo.isMock || SHOW_PLACEHOLDERS) ? (
              <img
                src={photo.src}
                alt={photo.isMock ? t('images.alt.profile') : profile.name}
                width={800}
                height={800}
                decoding="async"
                className="h-full w-full origin-[50%_18%] scale-[1.4] object-cover object-top @3xl:scale-[1.015]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-graphite font-mono text-5xl font-semibold text-neon" aria-hidden="true">
                {profile.initials}
              </div>
            )}
            {photo?.isMock && SHOW_PLACEHOLDERS && <MockBadge kind="placeholder" className="absolute left-2 top-2" />}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.22)]" />
          </figure>
          {links('mt-4 hidden @3xl:flex')}
          {details('mt-5 hidden @3xl:block')}
        </aside>

        <div className="@3xl:overflow-y-auto">
          <div className="mx-auto max-w-[46rem] space-y-9 px-5 pb-8 pt-5 @3xl:px-9 @3xl:pt-8">
            <section aria-labelledby="about-name" className="text-center @3xl:text-left">
              <h1 id="about-name" className="text-[1.75rem] font-semibold leading-tight tracking-tight @3xl:text-[2.35rem]">
                {profile.name}
              </h1>
              <p className="mt-2 text-[14px] text-muted @3xl:text-[15px]">
                <span className="font-semibold text-primary">{t('content.profile.role')}</span>
                <span aria-hidden="true" className="mx-2 text-faint">
                  ·
                </span>
                {t('content.profile.location')}
              </p>
              <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-7 @3xl:mx-0 @3xl:text-[16.5px] @3xl:leading-8">{t('content.profile.tagline')}</p>
              <p className="mx-auto mt-2 max-w-xl text-[13.5px] italic leading-6 text-muted @3xl:mx-0">{t('content.profile.motto')}</p>
              <div className="mt-5 grid grid-cols-2 gap-2 @md:flex @md:flex-wrap @md:justify-center @3xl:justify-start [&>*]:min-h-10 [&>*]:justify-center [&>*]:whitespace-nowrap">
                <CvActions />
                <button type="button" onClick={() => openApp('projects')} className={secondary}>
                  {t('os.about.projectsCta')}
                  <ArrowRight size={15} />
                </button>
                <button type="button" onClick={() => openApp('contact')} className={secondary}>
                  <Send size={14} />
                  {t('os.about.hello')}
                </button>
              </div>
              {links('mt-4 flex justify-center @3xl:hidden')}
              {mobile && (
                <button
                  type="button"
                  onClick={() => openApp('experience')}
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-primary"
                >
                  {t('os.about.experienceCta')}
                  <ArrowRight size={14} />
                </button>
              )}
            </section>

            <section aria-labelledby="about-bio">
              <h2 id="about-bio" className={heading}>
                {t('os.about.bio')}
              </h2>
              <div className="mt-3">
                <NarrationPlayer key={i18n.language} lang={i18n.language} paragraphs={paragraphs} onParagraph={setReading} />
              </div>
              <div className="space-y-2.5 text-[15px] leading-[1.85] text-muted">
                {paragraphs.map((p, i) => (
                  <p
                    key={i}
                    data-reading={reading === i || undefined}
                    className="-mx-3 rounded-xl px-3 py-1 transition-[background-color,color,box-shadow] duration-300 data-reading:bg-glow data-reading:text-fg data-reading:shadow-[inset_2px_0_0_var(--primary)]"
                  >
                    {p}
                  </p>
                ))}
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <li key={c} className="rounded-md border border-card-border bg-bg-subtle px-2.5 py-1 font-mono text-[11.5px] text-muted">
                    {c}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="about-info" className="@3xl:hidden">
              <h2 id="about-info" className={heading}>
                {t('os.about.info')}
              </h2>
              {details('mt-2')}
            </section>

            <section aria-labelledby="about-highlights">
              <h2 id="about-highlights" className={heading}>
                {t('os.about.highlights')}
              </h2>
              <ul className="mt-2 grid gap-x-8 @lg:grid-cols-2">
                {features.map((f, i) => {
                  const Icon = about.featureIcons[i] ?? about.featureIcons[0]
                  return (
                    <li key={i} className="flex gap-3 border-t border-card-border py-3.5">
                      <Icon size={17} strokeWidth={1.7} className="mt-0.5 shrink-0 text-primary" />
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-semibold">{f.title}</span>
                        <span className="block text-[12.5px] leading-5 text-muted">{f.description}</span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section aria-labelledby="about-toolbox">
              <h2 id="about-toolbox" className={heading}>
                {t('os.about.toolbox')}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {tools.map((k) => (
                  <li key={k} title={techIcons[k].title} className="flex items-center gap-2 rounded-lg border border-card-border bg-sheet py-1.5 pl-1.5 pr-3">
                    <TechTile tech={k} size="md" />
                    <span className="text-[12.5px] font-medium">{techIcons[k].title}</span>
                  </li>
                ))}
              </ul>
            </section>

            <p className="border-t border-card-border pt-4 text-[12px] text-faint">{mobile ? t('os.about.hintMobile') : t('os.about.hint', { key: shortcutLabel() })}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
