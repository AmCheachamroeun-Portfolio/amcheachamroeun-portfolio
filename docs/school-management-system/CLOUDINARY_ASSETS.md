# Cloudinary Assets: School Management System

**Status on 2 December 2026:** uploaded and in use. 8 diagrams, 12 API or test images and the video are shown on the portfolio. All 81 URL variants the site can request returned HTTP 200 and the video played. 4 images do not exist yet.

Naming: every media file starts with `school-management-system-`. Your account uses Dynamic folders, so the **public ID is the file name without its extension**; the folder is only for organisation. Delivery URLs are built by `src/lib/cloudinary.ts` (cloud `df3cyznc`).

The "screenshots" are API responses and test output **rendered into images by a script**, not browser captures. Label them "API response" or "test output", never "UI".

## What the site shows

| Gallery | Shown | Left out |
|---|---|---|
| Diagrams | `diagram-01` to `diagram-08` | none |
| Admin | `admin-01` to `admin-04` | none |
| Teacher | `teacher-01`, `teacher-03` | `teacher-02` (uploaded, on hold) |
| Student | `student-01`, `student-02` | `student-03` (shows only `null`) |
| Parent | `parent-01`, `parent-02` | `parent-03` (uploaded, on hold) |
| API | `api-02` | `api-01`, `api-03` (missing) |
| Engineering and testing | `engineering-02` | `engineering-01` (uploaded, on hold), `engineering-03`, `engineering-04` (missing) |
| Demo video | `school-management-system-demo` | contains frames of `parent-03` and `engineering-01`: re-record when those are redone |

"On hold" images are not referenced by the site, but their public URLs still exist on Cloudinary.

## Local files

The repository folder `src/assets/projects/school-management-system/` holds only the cover, the video poster and `PORTFOLIO.md`. The local copies of the diagrams, images and MP4 were no longer in that folder when the site was integrated; Cloudinary is where the site loads them from. Keep your own copy of the originals if you have one. The editable diagram sources and the full-resolution ERD stay in `docs/school-management-system/diagram-sources/`. Paths in the table below are the upload paths.

## Full asset table

| # | Local path | Cloudinary folder | Public ID | Category | Caption | Alt text | Size | Status | Note |
|---|---|---|---|---|---|---|---|---|---|
| D1 | `diagrams/school-management-system-diagram-01-architecture.webp` | `portfolio/school-management-system/diagrams` | `school-management-system-diagram-01-architecture` | Architecture | System architecture | Diagram of clients, the Spring Boot request pipeline, services, persistence and infrastructure | 4888×1486, 165 KB | **Shown** | Very wide: needs zoom or scroll |
| D2 | `diagrams/school-management-system-diagram-02-erd-overview.webp` | `portfolio/school-management-system/diagrams` | `school-management-system-diagram-02-erd-overview` | Database | Database overview, core relationships | Entity relationship diagram of 21 core tables | 3310×3235, 223 KB | **Shown** |  |
| D3 | `diagrams/school-management-system-diagram-03-erd-full.webp` | `portfolio/school-management-system/diagrams` | `school-management-system-diagram-03-erd-full` | Database | Full database schema, 59 tables | Detailed entity relationship diagram of all 59 tables | 3100×7687, 906 KB | **Shown** | Upload copy resized to fit 25 MP; link the untransformed URL |
| D4 | `diagrams/school-management-system-diagram-04-authentication.webp` | `portfolio/school-management-system/diagrams` | `school-management-system-diagram-04-authentication` | Security | Authentication and authorization | Sequence diagram of sign-in, protected requests, refresh and reset | 3601×3284, 190 KB | **Shown** |  |
| D5 | `diagrams/school-management-system-diagram-05-workflow-admission.webp` | `portfolio/school-management-system/diagrams` | `school-management-system-diagram-05-workflow-admission` | Workflow | Admission and enrollment | Workflow from application to timetable | 5144×1272, 111 KB | **Shown** | Very wide: needs zoom or scroll |
| D6 | `diagrams/school-management-system-diagram-06-workflow-attendance.webp` | `portfolio/school-management-system/diagrams` | `school-management-system-diagram-06-workflow-attendance` | Workflow | Attendance and absence excuses | Workflow for attendance, excuses and corrections | 4131×1360, 112 KB | **Shown** | Correction path shows student or parent requests only |
| D7 | `diagrams/school-management-system-diagram-07-workflow-grading.webp` | `portfolio/school-management-system/diagrams` | `school-management-system-diagram-07-workflow-grading` | Workflow | Assignment and official grading | Workflow from assignment to published and locked grades | 6560×1302, 156 KB | **Shown** | Widest diagram: text is very small at 1600 px |
| D8 | `diagrams/school-management-system-diagram-08-workflow-finance.webp` | `portfolio/school-management-system/diagrams` | `school-management-system-diagram-08-workflow-finance` | Workflow | Finance and payment | Workflow for invoices, payments and reversals | 4560×1360, 119 KB | **Shown** | Very wide: needs zoom or scroll |
| 1 | `screenshots/admin/school-management-system-admin-01-dashboard.webp` | `portfolio/school-management-system/screenshots/admin` | `school-management-system-admin-01-dashboard` | Admin | API response: administrator dashboard | JSON response with pending work counts and outstanding balance | 1600×735, 42 KB | **Shown** |  |
| 2 | `screenshots/admin/school-management-system-admin-02-admission-enrollment.webp` | `portfolio/school-management-system/screenshots/admin` | `school-management-system-admin-02-admission-enrollment` | Admin | API response: admission record after enrollment | JSON response listing one admission with status ENROLLED | 1600×1293, 87 KB | **Shown** |  |
| 3 | `screenshots/admin/school-management-system-admin-03-grade-audit-trail.webp` | `portfolio/school-management-system/screenshots/admin` | `school-management-system-admin-03-grade-audit-trail` | Admin | API response: grade audit trail | JSON grade history from draft to submitted to published | 1600×1262, 82 KB | **Shown** |  |
| 4 | `screenshots/admin/school-management-system-admin-04-invoice-scholarship-cancellation.webp` | `portfolio/school-management-system/screenshots/admin` | `school-management-system-admin-04-invoice-scholarship-cancellation` | Admin | API response: invoice with scholarship adjustment, then cancelled | JSON invoice with a minus 10 adjustment, nothing paid, status CANCELLED | 1600×828, 53 KB | **Shown** | Reversal itself is not visible in this response |
| 5 | `screenshots/teacher/school-management-system-teacher-01-todays-lessons.webp` | `portfolio/school-management-system/screenshots/teacher` | `school-management-system-teacher-01-todays-lessons` | Teacher | API response: teacher's lessons today | JSON dashboard with two scheduled lessons | 1600×1324, 71 KB | **Shown** |  |
| 6 | `screenshots/teacher/school-management-system-teacher-02-attendance-records.webp` | `portfolio/school-management-system/screenshots/teacher` | `school-management-system-teacher-02-attendance-records` | Teacher | API response: attendance records visible to a teacher | JSON list of attendance records | 1600×1355, 69 KB | **Uploaded, not shown** | URL shows ?studentId=16, which the endpoint ignores; another student appears |
| 7 | `screenshots/teacher/school-management-system-teacher-03-assignment-submissions.webp` | `portfolio/school-management-system/screenshots/teacher` | `school-management-system-teacher-03-assignment-submissions` | Teacher | API response: graded assignment submission (teacher view) | JSON submission with score and feedback | 1600×890, 55 KB | **Shown** | Same record as image 9 |
| 8 | `screenshots/student/school-management-system-student-01-progress.webp` | `portfolio/school-management-system/screenshots/student` | `school-management-system-student-01-progress` | Student | API response: student profile, attendance rate and recent grades | JSON profile of the signed-in demo student | 1600×1355, 82 KB | **Shown** | Truncated at the bottom by design |
| 9 | `screenshots/student/school-management-system-student-02-submission-feedback.webp` | `portfolio/school-management-system/screenshots/student` | `school-management-system-student-02-submission-feedback` | Student | API response: student's own submission and feedback | JSON submission with attempts and attachments | 1600×952, 62 KB | **Shown** | Same record as image 7 |
| 10 | `screenshots/student/school-management-system-student-03-report-card.webp` | `portfolio/school-management-system/screenshots/student` | `school-management-system-student-03-report-card` | Student | (do not publish) | Response body shown as null | 1600×301, 11 KB | **Not shown** | Endpoint returns a PDF; the render script printed null |
| 11 | `screenshots/parent/school-management-system-parent-01-family-dashboard.webp` | `portfolio/school-management-system/screenshots/parent` | `school-management-system-parent-01-family-dashboard` | Parent | API response: parent dashboard | JSON dashboard with assignments due and outstanding balance | 1600×549, 26 KB | **Shown** |  |
| 12 | `screenshots/parent/school-management-system-parent-02-child-attendance.webp` | `portfolio/school-management-system/screenshots/parent` | `school-management-system-parent-02-child-attendance` | Parent | API response: a linked child's attendance summary | JSON attendance totals by subject | 1600×1107, 50 KB | **Shown** |  |
| 13 | `screenshots/parent/school-management-system-parent-03-invoices.webp` | `portfolio/school-management-system/screenshots/parent` | `school-management-system-parent-03-invoices` | Parent | API response: invoices of the parent's linked children | JSON list of invoices | 1600×1355, 82 KB | **Uploaded, not shown** | URL shows ?studentId=16, which the endpoint ignores; the second linked child appears |
| 14 | `screenshots/api/school-management-system-api-02-authenticated-request.webp` | `portfolio/school-management-system/screenshots/api` | `school-management-system-api-02-authenticated-request` | API | API response: sign in, then an authenticated request | Login response with password and tokens masked | 1600×642, 36 KB | **Shown** |  |
| 15 | `screenshots/engineering/school-management-system-engineering-01-test-results.webp` | `portfolio/school-management-system/screenshots/engineering` | `school-management-system-engineering-01-test-results` | Engineering | Test summary: 550 tests passing | Composed test summary listing test classes | 1600×1170, 284 KB | **Uploaded, not shown** | Drawn from surefire reports; the command title and BUILD SUCCESS line are written by the script |
| 16 | `screenshots/engineering/school-management-system-engineering-02-jacoco-coverage.webp` | `portfolio/school-management-system/screenshots/engineering` | `school-management-system-engineering-02-jacoco-coverage` | Engineering | JaCoCo coverage by feature package | Coverage table, 92.9 percent of lines | 1600×990, 87 KB | **Shown** | Shows 7861/8465 lines; report says 7860/8464 |
| V1 | `demo/school-management-system-demo.mp4` | `portfolio/school-management-system/demo` | `school-management-system-demo` | Video | 74 s walkthrough | Silent walkthrough of diagrams and API output | 1920×1080, 74 s, 1.43 MB | **Shown** | Includes held frames |

## Local only

| Local path | Purpose |
|---|---|
| `covers/school-management-system-cover-light.webp` | Project cover, 1920×1080, light theme |
| `demo/school-management-system-demo-poster.webp` | Poster taken from the video at 0:50 (administrator dashboard) |

## Missing

| # | Cloudinary folder | Expected file name | Needed |
|---|---|---|---|
| 17 | `portfolio/school-management-system/screenshots/api` | `school-management-system-api-01-swagger-overview.webp` | Swagger UI listing the endpoint groups |
| 18 | `portfolio/school-management-system/screenshots/api` | `school-management-system-api-03-postman-workflow.webp` | Postman collection run |
| 19 | `portfolio/school-management-system/screenshots/engineering` | `school-management-system-engineering-03-docker-containers.webp` | `docker compose ps` with healthy services |
| 20 | `portfolio/school-management-system/screenshots/engineering` | `school-management-system-engineering-04-actuator-or-ci.webp` | Actuator health UP or a green GitHub Actions run |

Also absent compared with CashCompass and ResumeCraft: a dark cover (`school-management-system-cover-dark.webp`), a PNG cover (`school-management-system-cover.png`) and a demo GIF (`school-management-system-demo.gif`, optional). Mobile screenshots do not apply to a backend.

## Limits

The full ERD was 5771×14310 (82.6 MP). The [Cloudinary pricing page](https://cloudinary.com/documentation/pricing.md) lists 25 MP and 10 MB per image on the free plan, so the upload copy is 3100×7687 (23.8 MP). The original is in `docs/school-management-system/diagram-sources/originals/`.

## Old to new names

| Old | New |
|---|---|
| `diagram-sources/sms-architecture.dot` | `diagram-sources/school-management-system-diagram-01-architecture.dot` |
| `diagram-sources/sms-architecture.svg` | `diagram-sources/school-management-system-diagram-01-architecture.svg` |
| `diagram-sources/sms-authentication.svg` | `diagram-sources/school-management-system-diagram-04-authentication.svg` |
| `diagram-sources/sms-cover.svg` | `diagram-sources/school-management-system-cover-light.svg` |
| `diagram-sources/sms-erd-full.dot` | `diagram-sources/school-management-system-diagram-03-erd-full.dot` |
| `diagram-sources/sms-erd-full.svg` | `diagram-sources/school-management-system-diagram-03-erd-full.svg` |
| `diagram-sources/sms-erd-overview.dot` | `diagram-sources/school-management-system-diagram-02-erd-overview.dot` |
| `diagram-sources/sms-erd-overview.svg` | `diagram-sources/school-management-system-diagram-02-erd-overview.svg` |
| `diagram-sources/sms-workflow-admission.dot` | `diagram-sources/school-management-system-diagram-05-workflow-admission.dot` |
| `diagram-sources/sms-workflow-admission.svg` | `diagram-sources/school-management-system-diagram-05-workflow-admission.svg` |
| `diagram-sources/sms-workflow-attendance.dot` | `diagram-sources/school-management-system-diagram-06-workflow-attendance.dot` |
| `diagram-sources/sms-workflow-attendance.svg` | `diagram-sources/school-management-system-diagram-06-workflow-attendance.svg` |
| `diagram-sources/sms-workflow-finance.dot` | `diagram-sources/school-management-system-diagram-08-workflow-finance.dot` |
| `diagram-sources/sms-workflow-finance.svg` | `diagram-sources/school-management-system-diagram-08-workflow-finance.svg` |
| `diagram-sources/sms-workflow-grading.dot` | `diagram-sources/school-management-system-diagram-07-workflow-grading.dot` |
| `diagram-sources/sms-workflow-grading.svg` | `diagram-sources/school-management-system-diagram-07-workflow-grading.svg` |
| `covers/sms-cover.webp` | `covers/school-management-system-cover-light.webp` |
| `demo/sms-demo.mp4` | `demo/school-management-system-demo.mp4` |
| `diagrams/sms-architecture.webp` | `diagrams/school-management-system-diagram-01-architecture.webp` |
| `diagrams/sms-authentication.webp` | `diagrams/school-management-system-diagram-04-authentication.webp` |
| `diagrams/sms-erd-full.webp` | `diagrams/school-management-system-diagram-03-erd-full.webp` |
| `diagrams/sms-erd-overview.webp` | `diagrams/school-management-system-diagram-02-erd-overview.webp` |
| `diagrams/sms-workflow-admission.webp` | `diagrams/school-management-system-diagram-05-workflow-admission.webp` |
| `diagrams/sms-workflow-attendance.webp` | `diagrams/school-management-system-diagram-06-workflow-attendance.webp` |
| `diagrams/sms-workflow-finance.webp` | `diagrams/school-management-system-diagram-08-workflow-finance.webp` |
| `diagrams/sms-workflow-grading.webp` | `diagrams/school-management-system-diagram-07-workflow-grading.webp` |
| `screenshots/admin/sms-admin-01-dashboard.webp` | `screenshots/admin/school-management-system-admin-01-dashboard.webp` |
| `screenshots/admin/sms-admin-02-admission-enrollment.webp` | `screenshots/admin/school-management-system-admin-02-admission-enrollment.webp` |
| `screenshots/admin/sms-admin-03-grade-approval.webp` | `screenshots/admin/school-management-system-admin-03-grade-audit-trail.webp` |
| `screenshots/admin/sms-admin-04-invoices-payments.webp` | `screenshots/admin/school-management-system-admin-04-invoice-scholarship-cancellation.webp` |
| `screenshots/api/sms-api-02-authenticated-request.webp` | `screenshots/api/school-management-system-api-02-authenticated-request.webp` |
| `screenshots/engineering/sms-engineering-01-maven-tests.webp` | `screenshots/engineering/school-management-system-engineering-01-test-results.webp` |
| `screenshots/engineering/sms-engineering-02-jacoco-coverage.webp` | `screenshots/engineering/school-management-system-engineering-02-jacoco-coverage.webp` |
| `screenshots/parent/sms-parent-01-child-dashboard.webp` | `screenshots/parent/school-management-system-parent-01-family-dashboard.webp` |
| `screenshots/parent/sms-parent-02-attendance.webp` | `screenshots/parent/school-management-system-parent-02-child-attendance.webp` |
| `screenshots/parent/sms-parent-03-finance.webp` | `screenshots/parent/school-management-system-parent-03-invoices.webp` |
| `screenshots/student/sms-student-01-progress.webp` | `screenshots/student/school-management-system-student-01-progress.webp` |
| `screenshots/student/sms-student-02-submission.webp` | `screenshots/student/school-management-system-student-02-submission-feedback.webp` |
| `screenshots/student/sms-student-03-report-card.webp` | `screenshots/student/school-management-system-student-03-report-card.webp` |
| `screenshots/teacher/sms-teacher-01-schedule.webp` | `screenshots/teacher/school-management-system-teacher-01-todays-lessons.webp` |
| `screenshots/teacher/sms-teacher-02-attendance.webp` | `screenshots/teacher/school-management-system-teacher-02-attendance-records.webp` |
| `screenshots/teacher/sms-teacher-03-submissions.webp` | `screenshots/teacher/school-management-system-teacher-03-assignment-submissions.webp` |
| `diagrams/sms-erd-full.webp` (original pixels) | `diagram-sources/originals/school-management-system-diagram-03-erd-full-original.webp` |
