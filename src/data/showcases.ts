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
