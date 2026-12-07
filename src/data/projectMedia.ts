/**
 * ─────────────────────────────────────────────────────────────
 *  PROJECT MEDIA  (hybrid: covers + posters local, everything heavy on Cloudinary)
 *
 *  LOCAL (in this repo, src/assets/projects/<dir>/): light + dark covers and the video poster. Nothing else.
 *  CLOUDINARY: desktop screenshots, mobile screenshots, the demo MP4 and the optional GIF preview.
 *
 *  Every Cloudinary reference below is a public ID (= the file name without its extension; with Dynamic folders the
 *  folder is NOT part of it). URLs are built by src/lib/cloudinary.ts from VITE_CLOUDINARY_CLOUD_NAME (df3cyznc):
 *    screenshots  /image/upload/f_auto,q_auto,c_limit,w_N/<id>   (original format kept, responsive widths)
 *    MP4          /video/upload/f_auto,q_auto/<id>               (resource type video)
 *    GIF          /image/upload/<id>.gif                         (untransformed; large GIFs are rejected when transformed)
 *  All references were checked against Cloudinary; results are in docs/CLOUDINARY_MEDIA.md.
 *  Backend projects list `diagrams` and grouped `groups` (API responses, test output) instead of desktop/mobile.
 *  The first value in each row is the original file name (a label, not loaded by the site).
 *  A reference that cannot be resolved is never rendered: that screenshot is left out and the video section stays hidden.
 *
 *  A `.svg` row (diagrams) is delivered as the uploaded vector, never rasterised, so it stays sharp at any size.
 *
 *  `dir` is the folder under src/assets/projects/. The key (`cashcompass`, `resumecraft`) must match the slug in portfolio.ts.
 *  Captions and alt text come from content.projects.<slug>.media.<file name without extension> in the locale files.
 * ─────────────────────────────────────────────────────────────
 */
import { gifUrl, mediaUrl, originalImageUrl, responsiveImage, type ResponsiveSrc } from '../lib/cloudinary'

/** [original file name, Cloudinary public ID or URL, pixel width?, pixel height?] — sizes enable the zoom view */
type Row = readonly [file: string, remote: string, width?: number, height?: number]

/** Gallery tabs of a backend project, in display order */
export type MediaGroupId = 'admin' | 'teacher' | 'student' | 'parent' | 'api' | 'engineering'

type Config = {
  dir: string
  /** file-name prefix to strip when building caption keys (`<prefix>-admin-01-dashboard` → `admin-01-dashboard`) */
  prefix?: string
  diagrams?: readonly Row[]
  groups?: readonly { id: MediaGroupId; rows: readonly Row[] }[]
  /** file names inside covers/ and demo/ (local, bundled) */
  coverDark?: string
  coverLight?: string
  poster?: string
  desktop: readonly Row[]
  mobile: readonly Row[]
  /** public ID or URL of the demo MP4 (preferred) and of the optional GIF preview */
  video?: string
  gif?: string
}

const configs: Record<string, Config> = {
  cashcompass: {
    dir: 'cash-compass',
    coverDark: 'cashcompass-cover-dark.webp',
    coverLight: 'cashcompass-cover-light.webp',
    poster: 'cashcompass-demo-poster.webp',
    video: 'cashcompass-demo', // cashcompass-demo.mp4 (Cloudinary resource type: video)
    gif: 'cashcompass-demo', // optional: cashcompass-demo.gif (resource type: image); only used when there is no working MP4
    desktop: [
      ['cashcompass-desktop-01-landing-page.webp', 'cashcompass-desktop-01-landing-page'],
      ['cashcompass-desktop-02-dashboard.webp', 'cashcompass-desktop-02-dashboard'],
      ['cashcompass-desktop-03-transactions.webp', 'cashcompass-desktop-03-transactions'],
      ['cashcompass-desktop-04-accounts.webp', 'cashcompass-desktop-04-accounts'],
      ['cashcompass-desktop-05-budgets.webp', 'cashcompass-desktop-05-budgets'],
      ['cashcompass-desktop-06-savings-goals.webp', 'cashcompass-desktop-06-savings-goals'],
      ['cashcompass-desktop-07-analytics.webp', 'cashcompass-desktop-07-analytics'],
      ['cashcompass-desktop-08-recurring-payments.webp', 'cashcompass-desktop-08-recurring-payments'],
      ['cashcompass-desktop-09-cash-flow-forecast.webp', 'cashcompass-desktop-09-cash-flow-forecast'],
      ['cashcompass-desktop-10-financial-calendar.webp', 'cashcompass-desktop-10-financial-calendar'],
      ['cashcompass-desktop-11-financial-reports.webp', 'cashcompass-desktop-11-financial-reports'],
      ['cashcompass-desktop-12-notifications.webp', 'cashcompass-desktop-12-notifications'],
      ['cashcompass-desktop-13-dark-dashboard.webp', 'cashcompass-desktop-13-dark-dashboard'],
      ['cashcompass-desktop-14-khmer-dashboard.webp', 'cashcompass-desktop-14-khmer-dashboard'],
      ['cashcompass-desktop-15-pdf-export.webp', 'cashcompass-desktop-15-pdf-export'],
    ],
    mobile: [
      ['cashcompass-mobile-01-home.png', 'cashcompass-mobile-01-home'],
      ['cashcompass-mobile-02-dashboard.png', 'cashcompass-mobile-02-dashboard'],
      ['cashcompass-mobile-03-transactions.png', 'cashcompass-mobile-03-transactions'],
      ['cashcompass-mobile-04-budgets.png', 'cashcompass-mobile-04-budgets'],
      ['cashcompass-mobile-05-calendar.png', 'cashcompass-mobile-05-calendar'],
    ],
  },
  resumecraft: {
    dir: 'resume-craft',
    coverDark: 'resumecraft-cover-dark.webp',
    coverLight: 'resumecraft-cover-light.webp',
    poster: 'resumecraft-demo-poster.webp',
    video: 'resumecraft-demo', // resumecraft-demo.mp4 (Cloudinary resource type: video)
    gif: 'resumecraft-demo', // optional: resumecraft-demo.gif (resource type: image); only used when there is no working MP4
    desktop: [
      ['resumecraft-desktop-01-landing-page.webp', 'resumecraft-desktop-01-landing-page'],
      ['resumecraft-desktop-02-template-gallery.webp', 'resumecraft-desktop-02-template-gallery'],
      ['resumecraft-desktop-03-resume-editor.webp', 'resumecraft-desktop-03-resume-editor'],
      ['resumecraft-desktop-04-editor-dark.webp', 'resumecraft-desktop-04-editor-dark'],
      ['resumecraft-desktop-05-customization.webp', 'resumecraft-desktop-05-customization'],
      ['resumecraft-desktop-06-ai-assistant.webp', 'resumecraft-desktop-06-ai-assistant'],
      ['resumecraft-desktop-07-ats-analysis.webp', 'resumecraft-desktop-07-ats-analysis'],
      ['resumecraft-desktop-08-my-resumes.webp', 'resumecraft-desktop-08-my-resumes'],
      ['resumecraft-desktop-09-cover-letter.webp', 'resumecraft-desktop-09-cover-letter'],
      ['resumecraft-desktop-10-cover-letter-templates.webp', 'resumecraft-desktop-10-cover-letter-templates'],
      ['resumecraft-desktop-11-khmer-resume.webp', 'resumecraft-desktop-11-khmer-resume'],
      ['resumecraft-desktop-12-pdf-export.webp', 'resumecraft-desktop-12-pdf-export'],
      ['resumecraft-desktop-13-version-history.webp', 'resumecraft-desktop-13-version-history'],
    ],
    mobile: [
      ['resumecraft-mobile-01-home.png', 'resumecraft-mobile-01-home'],
      ['resumecraft-mobile-02-templates.png', 'resumecraft-mobile-02-templates'],
      ['resumecraft-mobile-03-editor.png', 'resumecraft-mobile-03-editor'],
      ['resumecraft-mobile-04-preview.png', 'resumecraft-mobile-04-preview'],
    ],
  },
  'stack-board': {
    dir: 'stack-board',
    prefix: 'stack-board',
    coverLight: 'stack-board-cover.webp', // one cover only: it is used in both themes
    poster: 'stack-board-demo-poster.webp',
    video: 'stack-board-product-demo', // stack-board-product-demo.mp4 (Cloudinary resource type: video); no GIF preview
    /* All 24 + 6 + 4 + 1 public IDs were opened on Cloudinary on 7 Dec 2026 (docs/stack-board/CLOUDINARY_ASSETS.md).
     * Screenshots carry no pixel size: they are not offered a zoom view (only the diagrams are). */
    desktop: [
      ['stack-board-01-dashboard.webp', 'stack-board-01-dashboard'],
      ['stack-board-02-workspace-projects.webp', 'stack-board-02-workspace-projects'],
      ['stack-board-03-project-overview.webp', 'stack-board-03-project-overview'],
      ['stack-board-04-workspace-portfolio.webp', 'stack-board-04-workspace-portfolio'],
      ['stack-board-05-kanban-board.webp', 'stack-board-05-kanban-board'],
      ['stack-board-06-kanban-swimlanes.webp', 'stack-board-06-kanban-swimlanes'],
      ['stack-board-07-task-details.webp', 'stack-board-07-task-details'],
      ['stack-board-08-task-table.webp', 'stack-board-08-task-table'],
      ['stack-board-09-task-list.webp', 'stack-board-09-task-list'],
      ['stack-board-10-calendar.webp', 'stack-board-10-calendar'],
      ['stack-board-11-project-timeline.webp', 'stack-board-11-project-timeline'],
      ['stack-board-12-workspace-roadmap.webp', 'stack-board-12-workspace-roadmap'],
      ['stack-board-13-sprint-backlog.webp', 'stack-board-13-sprint-backlog'],
      ['stack-board-14-sprint-report.webp', 'stack-board-14-sprint-report'],
      ['stack-board-15-project-milestones.webp', 'stack-board-15-project-milestones'],
      ['stack-board-16-project-analytics.webp', 'stack-board-16-project-analytics'],
      ['stack-board-17-team-workload.webp', 'stack-board-17-team-workload'],
      ['stack-board-18-time-tracking.webp', 'stack-board-18-time-tracking'],
      ['stack-board-19-time-reports.webp', 'stack-board-19-time-reports'],
      ['stack-board-20-workflow-automation.webp', 'stack-board-20-workflow-automation'],
      ['stack-board-21-project-templates.webp', 'stack-board-21-project-templates'],
      ['stack-board-22-project-notes.webp', 'stack-board-22-project-notes'],
      ['stack-board-23-personal-productivity.webp', 'stack-board-23-personal-productivity'],
      ['stack-board-24-dark-mode.webp', 'stack-board-24-dark-mode'],
    ],
    mobile: [
      ['stack-board-mobile-01-dashboard.webp', 'stack-board-mobile-01-dashboard'],
      ['stack-board-mobile-02-kanban.webp', 'stack-board-mobile-02-kanban'],
      ['stack-board-mobile-03-task-details.webp', 'stack-board-mobile-03-task-details'],
      ['stack-board-mobile-04-my-tasks.webp', 'stack-board-mobile-04-my-tasks'],
      ['stack-board-mobile-05-time-tracking.webp', 'stack-board-mobile-05-time-tracking'],
      ['stack-board-mobile-06-khmer-interface.webp', 'stack-board-mobile-06-khmer-interface'],
    ],
    diagrams: [
      ['stack-board-architecture.svg', 'stack-board-architecture', 1440, 794],
      ['stack-board-database-architecture.svg', 'stack-board-database-architecture', 1440, 920],
      ['stack-board-realtime-flow.svg', 'stack-board-realtime-flow', 1440, 766],
      ['stack-board-auth-security.svg', 'stack-board-auth-security', 1440, 800],
    ],
  },
  'school-management-system': {
    dir: 'school-management-system',
    prefix: 'school-management-system',
    coverLight: 'school-management-system-cover-light.webp', // no dark cover yet: the light one is used in both themes
    poster: 'school-management-system-demo-poster.webp',
    video: 'school-management-system-demo', // school-management-system-demo.mp4 (resource type: video)
    desktop: [], // backend only: there is no user interface to capture
    mobile: [],
    diagrams: [
      ['school-management-system-diagram-01-architecture.webp', 'school-management-system-diagram-01-architecture', 4888, 1486],
      ['school-management-system-diagram-02-erd-overview.webp', 'school-management-system-diagram-02-erd-overview', 3310, 3235],
      ['school-management-system-diagram-03-erd-full.webp', 'school-management-system-diagram-03-erd-full', 3100, 7687],
      ['school-management-system-diagram-04-authentication.webp', 'school-management-system-diagram-04-authentication', 3601, 3284],
      ['school-management-system-diagram-05-workflow-admission.webp', 'school-management-system-diagram-05-workflow-admission', 5144, 1272],
      ['school-management-system-diagram-06-workflow-attendance.webp', 'school-management-system-diagram-06-workflow-attendance', 4131, 1360],
      ['school-management-system-diagram-07-workflow-grading.webp', 'school-management-system-diagram-07-workflow-grading', 6560, 1302],
      ['school-management-system-diagram-08-workflow-finance.webp', 'school-management-system-diagram-08-workflow-finance', 4560, 1360],
    ],
    /* API responses and test output rendered as images — not a user interface.
     * Uploaded but deliberately NOT listed (see docs/school-management-system/CLOUDINARY_ASSETS.md):
     * teacher-02-attendance-records, parent-03-invoices, engineering-01-test-results (to be re-captured)
     * and student-03-report-card (shows only `null`).
     * A TODO_CLOUDINARY_… row is a missing image: replace it with the public ID after uploading. */
    groups: [
      {
        id: 'admin',
        rows: [
          ['school-management-system-admin-01-dashboard.webp', 'school-management-system-admin-01-dashboard', 1600, 735],
          ['school-management-system-admin-02-admission-enrollment.webp', 'school-management-system-admin-02-admission-enrollment', 1600, 1293],
          ['school-management-system-admin-03-grade-audit-trail.webp', 'school-management-system-admin-03-grade-audit-trail', 1600, 1262],
          ['school-management-system-admin-04-invoice-scholarship-cancellation.webp', 'school-management-system-admin-04-invoice-scholarship-cancellation', 1600, 828],
        ],
      },
      {
        id: 'teacher',
        rows: [
          ['school-management-system-teacher-01-todays-lessons.webp', 'school-management-system-teacher-01-todays-lessons', 1600, 1324],
          ['school-management-system-teacher-03-assignment-submissions.webp', 'school-management-system-teacher-03-assignment-submissions', 1600, 890],
        ],
      },
      {
        id: 'student',
        rows: [
          ['school-management-system-student-01-progress.webp', 'school-management-system-student-01-progress', 1600, 1355],
          ['school-management-system-student-02-submission-feedback.webp', 'school-management-system-student-02-submission-feedback', 1600, 952],
        ],
      },
      {
        id: 'parent',
        rows: [
          ['school-management-system-parent-01-family-dashboard.webp', 'school-management-system-parent-01-family-dashboard', 1600, 549],
          ['school-management-system-parent-02-child-attendance.webp', 'school-management-system-parent-02-child-attendance', 1600, 1107],
        ],
      },
      {
        id: 'api',
        rows: [
          ['school-management-system-api-01-swagger-overview.webp', 'TODO_CLOUDINARY_api-01-swagger-overview'], // not uploaded yet
          ['school-management-system-api-02-authenticated-request.webp', 'school-management-system-api-02-authenticated-request', 1600, 642],
          ['school-management-system-api-03-postman-workflow.webp', 'TODO_CLOUDINARY_api-03-postman-workflow'], // not uploaded yet
        ],
      },
      {
        id: 'engineering',
        rows: [
          ['school-management-system-engineering-02-jacoco-coverage.webp', 'school-management-system-engineering-02-jacoco-coverage', 1600, 990],
          ['school-management-system-engineering-03-docker-containers.webp', 'TODO_CLOUDINARY_engineering-03-docker-containers'], // not uploaded yet
          ['school-management-system-engineering-04-actuator-or-ci.webp', 'TODO_CLOUDINARY_engineering-04-actuator-or-ci'], // not uploaded yet
        ],
      },
    ],
  },
}

/* ── local files: Vite turns each into a hashed URL string (the image itself is only downloaded when shown) ── */
const local = import.meta.glob(['../assets/projects/*/covers/*.webp', '../assets/projects/*/demo/*-poster.webp'], {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const localUrl = (dir: string, folder: 'covers' | 'demo', file?: string) => (file ? local[`../assets/projects/${dir}/${folder}/${file}`] : undefined)

/* ── what the UI receives ── */

export type MediaShot = {
  id: string
  /** English fallback caption (from the file name); the real, translated one is content.projects.<slug>.media.<id> */
  caption: string
  /** Cloudinary delivery sources */
  remote: { thumb: ResponsiveSrc; full: ResponsiveSrc }
  /** the untransformed upload and its size, for the zoom view (only when the size is configured) */
  zoom?: { src: string; width: number; height: number }
}

export type ProjectMedia = {
  coverDark?: string
  coverLight?: string
  poster?: string
  desktop: MediaShot[]
  mobile: MediaShot[]
  diagrams: MediaShot[]
  groups: { id: MediaGroupId; items: MediaShot[] }[]
  video?: string
  gif?: string
}

const stem = (file: string) => file.replace(/\.[a-z]+$/i, '')
/** `cashcompass-desktop-02-dashboard.webp` → `desktop-02-dashboard` (the key of its caption in the locale files) */
const shotId = (file: string, prefix?: string) =>
  prefix && file.startsWith(`${prefix}-`) ? stem(file).slice(prefix.length + 1) : stem(file).replace(/^[a-z0-9]+-(?=(?:desktop|mobile)-)/, '')
/** "desktop-02-dashboard" → "Dashboard" */
const humanize = (id: string) => {
  const w = id.replace(/^[a-z]+-\d+-/, '').replace(/-/g, ' ')
  return w.charAt(0).toUpperCase() + w.slice(1)
}

/** Rows whose reference is still a placeholder (or invalid) are left out: nothing broken is ever shown. */
function shots(rows: readonly Row[], portrait: boolean, prefix?: string): MediaShot[] {
  const thumbSizes = portrait ? '96px' : '112px'
  const fullSizes = portrait ? '(min-width: 768px) 320px, 90vw' : '(min-width: 1024px) 860px, 100vw'
  return rows.flatMap(([file, ref, width, height]) => {
    const vector = /\.svg$/i.test(file) // a diagram: one untransformed vector, so it is never rasterised at a fixed width
    const plain = vector ? originalImageUrl(ref) : undefined
    const thumb = vector ? plain && { src: plain } : responsiveImage(ref, thumbSizes, 480)
    const full = vector ? plain && { src: plain } : responsiveImage(ref, fullSizes, 960)
    const id = shotId(file, prefix)
    if (!thumb || !full) return []
    const original = width && height ? originalImageUrl(ref) : undefined
    return [{ id, caption: humanize(id), remote: { thumb: { src: thumb.src }, full }, ...(original && { zoom: { src: original, width: width!, height: height! } }) }]
  })
}

const cache = new Map<string, ProjectMedia | undefined>()

/** Resolved media for a project slug, or `undefined` when the project has no media configured. */
export function getProjectMedia(slug: string): ProjectMedia | undefined {
  if (cache.has(slug)) return cache.get(slug)
  const c = configs[slug]
  const media: ProjectMedia | undefined = c && {
    coverDark: localUrl(c.dir, 'covers', c.coverDark),
    coverLight: localUrl(c.dir, 'covers', c.coverLight),
    poster: localUrl(c.dir, 'demo', c.poster),
    desktop: shots(c.desktop, false, c.prefix),
    mobile: shots(c.mobile, true, c.prefix),
    diagrams: shots(c.diagrams ?? [], false, c.prefix),
    groups: (c.groups ?? []).map((g) => ({ id: g.id, items: shots(g.rows, false, c.prefix) })).filter((g) => g.items.length),
    video: mediaUrl(c.video, 'video'),
    gif: gifUrl(c.gif),
  }
  cache.set(slug, media)
  return media
}

/** The local cover that matches the current theme (falls back to the other one). */
export function coverFor(slug: string, dark: boolean): string | undefined {
  const m = getProjectMedia(slug)
  return dark ? (m?.coverDark ?? m?.coverLight) : (m?.coverLight ?? m?.coverDark)
}
