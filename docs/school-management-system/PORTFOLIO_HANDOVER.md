# Portfolio Handover: School Management System

For anyone (or another AI session) maintaining this project on the portfolio site. It is integrated; see "Integration status" below. Do not modify the backend repo. Do not invent a live URL (none exists). Backend only.

## Where things are

| What | Location |
|---|---|
| Cover and video poster (stay local) | `src/assets/projects/school-management-system/covers/`, `src/assets/projects/school-management-system/demo/` |
| Diagrams, screenshots, video | Cloudinary (see `CLOUDINARY_ASSETS.md`) |
| Public project summary | `src/assets/projects/school-management-system/PORTFOLIO.md` |
| Internal documents | `docs/school-management-system/` |
| Editable diagram sources | `docs/school-management-system/diagram-sources/` |

- Content: `PORTFOLIO_CONTENT.md`
- Assets, upload list and status: `CLOUDINARY_ASSETS.md`
- Facts and caveats: `VERIFICATION_REPORT.md` (a dated record; its claims are not all re-checked)
- Unfinished items: `MANUAL_TASKS.md`
- Repo: https://github.com/Am-CheaChamroeun/School-Management-System-Spring

## Recommended Cloudinary folders

| Folder | Files |
|---|---|
| `portfolio/school-management-system/diagrams` | `school-management-system-diagram-01-…` to `-08-…` |
| `portfolio/school-management-system/screenshots/admin` | `school-management-system-admin-01-…` to `-04-…` |
| `portfolio/school-management-system/screenshots/teacher` | `school-management-system-teacher-01-…`, `-03-…` (`-02-…` on hold) |
| `portfolio/school-management-system/screenshots/student` | `school-management-system-student-01-…`, `-02-…` (`-03-…` excluded) |
| `portfolio/school-management-system/screenshots/parent` | `school-management-system-parent-01-…`, `-02-…` (`-03-…` on hold) |
| `portfolio/school-management-system/screenshots/api` | `school-management-system-api-02-…` |
| `portfolio/school-management-system/screenshots/engineering` | `school-management-system-engineering-02-…` (`-01-…` on hold) |
| `portfolio/school-management-system/demo` | `school-management-system-demo.mp4` |

## All file names

- `diagrams/school-management-system-diagram-01-architecture.webp` (ready)
- `diagrams/school-management-system-diagram-02-erd-overview.webp` (ready)
- `diagrams/school-management-system-diagram-03-erd-full.webp` (ready)
- `diagrams/school-management-system-diagram-04-authentication.webp` (ready)
- `diagrams/school-management-system-diagram-05-workflow-admission.webp` (ready)
- `diagrams/school-management-system-diagram-06-workflow-attendance.webp` (ready)
- `diagrams/school-management-system-diagram-07-workflow-grading.webp` (ready)
- `diagrams/school-management-system-diagram-08-workflow-finance.webp` (ready)
- `screenshots/admin/school-management-system-admin-01-dashboard.webp` (ready)
- `screenshots/admin/school-management-system-admin-02-admission-enrollment.webp` (ready)
- `screenshots/admin/school-management-system-admin-03-grade-audit-trail.webp` (ready)
- `screenshots/admin/school-management-system-admin-04-invoice-scholarship-cancellation.webp` (ready)
- `screenshots/teacher/school-management-system-teacher-01-todays-lessons.webp` (ready)
- `screenshots/teacher/school-management-system-teacher-02-attendance-records.webp` (hold)
- `screenshots/teacher/school-management-system-teacher-03-assignment-submissions.webp` (ready)
- `screenshots/student/school-management-system-student-01-progress.webp` (ready)
- `screenshots/student/school-management-system-student-02-submission-feedback.webp` (ready)
- `screenshots/student/school-management-system-student-03-report-card.webp` (excluded)
- `screenshots/parent/school-management-system-parent-01-family-dashboard.webp` (ready)
- `screenshots/parent/school-management-system-parent-02-child-attendance.webp` (ready)
- `screenshots/parent/school-management-system-parent-03-invoices.webp` (hold)
- `screenshots/api/school-management-system-api-02-authenticated-request.webp` (ready)
- `screenshots/engineering/school-management-system-engineering-01-test-results.webp` (hold)
- `screenshots/engineering/school-management-system-engineering-02-jacoco-coverage.webp` (ready)
- `demo/school-management-system-demo.mp4` (shown; re-record, see `MANUAL_TASKS.md` task 15)
- `covers/school-management-system-cover-light.webp` (local)
- `demo/school-management-system-demo-poster.webp` (local)

## Rules

- Say "backend only". Never say production-ready or enterprise-ready.
- Use only the statistics in `PORTFOLIO_CONTENT.md`, and see the caveats below.
- Label images "API response" or "test output", never "UI".
- Publish only assets marked ready. Do not use missing assets 17 to 20.
- No Graphify, Obsidian, AI development screenshots or internal documents in the showcase.

## Caveats found on 2 December 2026 (checked against backend `main` at `cc5a855`)

1. `GET /api/invoices` and `GET /api/attendances` accept no `studentId` parameter. The extra rows in images 6 and 13 come from normal role scoping: `scripts/demo_data.py` links the demo parent to both Dara and Sreyneang.
2. Both report card endpoints return a PDF, so image 10 shows nothing.
3. The "85 of 85 live checks" figure should not be published as it stands. At least three checks accept either success or refusal (teacher accepts appeal, cancel unpaid invoice, teacher reads unassigned grades), one accepts success or rejection (admin correction), and `GET /api/grades` has no `studentId` filter, so the unassigned-grades check proves nothing.
4. Image 15 is composed from surefire reports. Its `./mvnw test` title and `BUILD SUCCESS` line are fixed text in `eng.py`, and the verification report says only a reduced offline build ran. The 550 tests include Mockito unit tests, so "integration test results" is too narrow.
5. Diagrams were checked visually, not audited line by line against the code.

## Integration status (2 December 2026)

| Part | File |
|---|---|
| Project entry (`restapi` category, GitHub link, no live URL) | `src/data/portfolio.ts` |
| Statistics and diagram IDs | `src/data/showcases.ts` |
| Cloudinary public IDs, gallery groups, placeholders for missing images | `src/data/projectMedia.ts` |
| Backend case-study sections | `src/os/apps/BackendShowcase.tsx`, ordered in `src/os/apps/CaseStudy.tsx` |
| Zoomable preview | `src/os/apps/MediaGallery.tsx` |
| Text, captions and alt text (EN, KM, ZH) | `src/i18n/locales/*.json`, `content.projects.school-management-system` |
| Technology logos | `src/lib/tech.ts` (Testcontainers and JaCoCo use the neutral icon) |

The page says "550 automated tests passed" and "92.9% line coverage" with their date, and that GitHub Actions passed on `main` at `cc5a855` (public Actions page, run CI #14). It does not publish the "85 of 85" figure. Update these when the backend changes.
