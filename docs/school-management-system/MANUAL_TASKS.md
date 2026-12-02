# Manual Tasks

Only tasks that are genuinely unfinished.

| # | Priority | Task | Why | Commands / URL | Expected result |
|---|---|---|---|---|---|
| 1 | High | Run the full build | Only an offline reduced build ran here; Actuator tests (3) and the packaged jar were not run | `./mvnw clean verify` | BUILD SUCCESS, 553 tests, 0 failures |
| 2 | High | Check the jar | `scripts/check-jar.sh` needs the real executable jar | `bash scripts/check-jar.sh` | script reports OK |
| 3 | High | Review and commit the source fix and doc edits | 406 instead of 500 for the receipt endpoint, plus docs. Not committed (needs your approval) | `git status`, `git diff`, commit on a branch | 2 Java files and docs changed |
| 4 | High | Confirm GitHub Actions on `main` | Not checked | https://github.com/Am-CheaChamroeun/School-Management-System-Spring/actions | Green run |
| 5 | Medium | Image 19: containers | Docker not available here | `cp .env.example .env && docker compose up -d && docker compose ps` | Services healthy; capture; save as `screenshots/engineering/school-management-system-engineering-03-docker-containers.webp` |
| 6 | Medium | Image 20: Actuator or CI | Not available here | `curl localhost:8080/actuator/health` (app running) or the Actions run page | `UP` or green run; save as `school-management-system-engineering-04-actuator-or-ci.webp` |
| 7 | Medium | Image 17: Swagger | No browser reached the app here | run with `PUBLIC_API_DOCS=true`, open http://localhost:8080/swagger-ui/index.html | Endpoint groups visible; save as `school-management-system-api-01-swagger-overview.webp` |
| 8 | Medium | Image 18: Postman | Needs the Postman app | import `postman/school-management-system.postman_collection.json`, run a workflow | Passing requests; save as `school-management-system-api-03-postman-workflow.webp` |
| 9 | Medium | Dependency check | No network here | `./mvnw org.owasp:dependency-check-maven:check` (or Dependabot alerts) | No unresolved high findings |
| 10 | Low | Cloudinary upload | Needs your approval and account | see CLOUDINARY_ASSETS.md | Fill the public IDs |
| 11 | Low | Run year rollover live | Execution only covered by automated tests | demo DB, `POST /api/rollover/execute` | Students promoted or graduated |
| 12 | High | Re-capture images 6 and 13 | Their URLs show a `studentId` filter that does not exist | call without the parameter | URL and rows agree; keep the same file names |
| 13 | High | Replace image 15 with a real terminal capture | Current one is composed by a script | `./mvnw clean verify` (task 1) | Real summary; keep `school-management-system-engineering-01-test-results.webp` |
| 14 | Medium | Replace image 10 or drop it | Endpoint returns a PDF | download the report card PDF and capture it | Visible report card; keep `school-management-system-student-03-report-card.webp` |
| 15 | Medium | Re-record the video after tasks 12 and 13 | It includes those frames | | New `school-management-system-demo.mp4` |
| 16 | Medium | Tighten the lenient live checks | See PORTFOLIO_HANDOVER.md, caveat 3 | | Each check has one expected outcome |
| 17 | Medium | Review the backend repo's public files | `main` tracks `Claude outputs/` (including copies of these internal documents) and `CLAUDE.md` | in the backend repo | Only intended files are public |

Task 3: the 406 handler is present in public `main` at `cc5a855`; confirm the rest of that task yourself.

Convert a PNG to WebP with `magick in.png out.webp`.
