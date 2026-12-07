/**
 * ─────────────────────────────────────────────────────────────
 *  BACKEND SHOWCASES — the structure of the extra case-study sections for a project with no user interface.
 *  A project listed here (by slug) gets: statistics, technology stack, features by role, workflows, architecture,
 *  database, security, a grouped API gallery, testing, demo and source sections (os/apps/BackendShowcase.tsx).
 *
 *  Text lives in content.projects.<slug>.showcase in the three locale files. Pictures live in data/projectMedia.ts;
 *  the values below are their caption ids (file name without the project prefix).
 *
 *  Figures are measured facts, not estimates: update them only from a new run
 *  (source: docs/school-management-system/VERIFICATION_REPORT.md).
 * ─────────────────────────────────────────────────────────────
 */
export type BackendShowcase = {
  stats: readonly { id: 'operations' | 'tables' | 'migrations' | 'tests' | 'coverage' | 'roles'; value: string }[]
  diagrams: {
    architecture: string
    erdOverview: string
    erdFull: string
    authentication: string
    workflows: readonly { id: 'admission' | 'attendance' | 'grading' | 'finance'; diagram: string }[]
  }
}

export const backendShowcases: Record<string, BackendShowcase> = {
  'school-management-system': {
    stats: [
      { id: 'operations', value: '283' },
      { id: 'tables', value: '59' },
      { id: 'migrations', value: '63' },
      { id: 'tests', value: '550' },
      { id: 'coverage', value: '92.9%' },
      { id: 'roles', value: '4' },
    ],
    diagrams: {
      architecture: 'diagram-01-architecture',
      erdOverview: 'diagram-02-erd-overview',
      erdFull: 'diagram-03-erd-full',
      authentication: 'diagram-04-authentication',
      workflows: [
        { id: 'admission', diagram: 'diagram-05-workflow-admission' },
        { id: 'attendance', diagram: 'diagram-06-workflow-attendance' },
        { id: 'grading', diagram: 'diagram-07-workflow-grading' },
        { id: 'finance', diagram: 'diagram-08-workflow-finance' },
      ],
    },
  },
}

/**
 * ─────────────────────────────────────────────────────────────
 *  FULL-STACK SHOWCASES — the structure of the extra case-study sections for a full-stack project with a
 *  user interface (os/apps/FullstackShowcase.tsx): features by category, technical architecture diagrams,
 *  engineering highlights, challenges, testing, mobile and a grouped screenshot gallery.
 *
 *  Text lives in content.projects.<slug>.showcase in the three locale files. Pictures live in data/projectMedia.ts;
 *  the values below are their caption ids (file name without the project prefix).
 *
 *  Test figures are results of one recorded run, not live numbers. Update them only from a new run, and keep the
 *  suites separate: they test different layers and are never added together.
 *  (source: the StackBoard repository's own test and verification docs, run on 7 Dec 2026)
 * ─────────────────────────────────────────────────────────────
 */
export type FullstackShowcase = {
  /** the screenshots shown first, in this order (caption ids) */
  featured: readonly string[]
  /** the remaining desktop screenshots, grouped for the full gallery (the group label is os.projects.study → content...showcase.gallery.groups) */
  gallery: readonly { id: 'tasks' | 'planning' | 'reporting' | 'workflow'; shots: readonly string[] }[]
  /** mobile screenshots (caption ids) */
  mobile: readonly string[]
  diagrams: { architecture: string; database: string; realtime: string; auth: string }
  featureCategories: readonly ('tasks' | 'planning' | 'collaboration' | 'productivity' | 'workflow' | 'platform')[]
  /** how many engineering highlights and challenges the locale files hold */
  engineering: number
  challenges: number
  /** one value per separate test suite; never summed */
  testStats: readonly { id: 'unit' | 'integration' | 'pgtap' | 'migrations' | 'rollback' | 'browser'; value: string }[]
}

export const fullstackShowcases: Record<string, FullstackShowcase> = {
  'stack-board': {
    featured: ['01-dashboard', '05-kanban-board', '07-task-details', '11-project-timeline', '12-workspace-roadmap', '17-team-workload', '16-project-analytics', '03-project-overview'],
    gallery: [
      { id: 'tasks', shots: ['02-workspace-projects', '06-kanban-swimlanes', '08-task-table', '09-task-list', '24-dark-mode'] },
      { id: 'planning', shots: ['10-calendar', '13-sprint-backlog', '14-sprint-report', '15-project-milestones'] },
      { id: 'reporting', shots: ['04-workspace-portfolio', '18-time-tracking', '19-time-reports', '23-personal-productivity'] },
      { id: 'workflow', shots: ['20-workflow-automation', '21-project-templates', '22-project-notes'] },
    ],
    mobile: ['mobile-01-dashboard', 'mobile-02-kanban', 'mobile-03-task-details', 'mobile-04-my-tasks', 'mobile-05-time-tracking', 'mobile-06-khmer-interface'],
    diagrams: { architecture: 'architecture', database: 'database-architecture', realtime: 'realtime-flow', auth: 'auth-security' },
    featureCategories: ['tasks', 'planning', 'collaboration', 'productivity', 'workflow', 'platform'],
    engineering: 8,
    challenges: 7,
    testStats: [
      { id: 'unit', value: '248' },
      { id: 'integration', value: '10' },
      { id: 'pgtap', value: '428' },
      { id: 'migrations', value: '57' },
      { id: 'rollback', value: '1' },
      { id: 'browser', value: '71/71' },
    ],
  },
}
