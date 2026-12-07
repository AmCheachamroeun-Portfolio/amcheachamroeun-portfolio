# Cloudinary Assets: StackBoard

**Status on 7 December 2026:** all 35 Cloudinary assets the site references exist and load. Nothing is missing, so there is no manual upload to do.

Your account uses Dynamic folders, so the **public ID is the file name without its extension**; the folder (`screenshots/`, `mobile/`, `diagrams/`, `videos/`) is only for organisation. URLs are built by `src/lib/cloudinary.ts` (cloud `df3cyznc`); `src/data/projectMedia.ts` stores only the IDs.

## Naming differences from the other projects

- The video is `stack-board-product-demo` (the other projects use `{project}-demo`). `projectMedia.ts` points at the real ID, so nothing needs renaming.
- There is **no GIF preview**. The video sits behind the local poster and downloads only after Play.
- The cover and poster stay local (`src/assets/projects/stack-board/{covers,demo}/`): one cover (`stack-board-cover.webp`) is used in both themes, and `stack-board-demo-poster.webp` is the video poster.
- The four diagrams are SVG. They are requested **untransformed** (`/image/upload/<id>`), because Cloudinary would turn a resized SVG into a PNG. Screenshots use `f_auto,q_auto,c_limit,w_480/960/1600`.

## What was checked (7 December 2026)

From a browser tab on `res.cloudinary.com` (the sandbox cannot reach it): all 94 image URLs the site can request returned HTTP 200. These are 30 screenshots at widths 480, 960 and 1600, plus the 4 diagrams; the diagrams came back as `image/svg+xml`. The video answered a range request with `206 video/mp4`.

**Not checked:** playing the video start to finish in a real browser, and how the page looks on a real device. Because the sandbox cannot open a local web server in the browser, the built page was rendered to HTML in all three languages instead, and the layout itself was not seen.

## Asset list

| # | Public ID | Resource | Kind |
|---|---|---|---|
| 1 | `stack-board-01-dashboard` | image | desktop screenshot (`.webp`) |
| 2 | `stack-board-02-workspace-projects` | image | desktop screenshot (`.webp`) |
| 3 | `stack-board-03-project-overview` | image | desktop screenshot (`.webp`) |
| 4 | `stack-board-04-workspace-portfolio` | image | desktop screenshot (`.webp`) |
| 5 | `stack-board-05-kanban-board` | image | desktop screenshot (`.webp`) |
| 6 | `stack-board-06-kanban-swimlanes` | image | desktop screenshot (`.webp`) |
| 7 | `stack-board-07-task-details` | image | desktop screenshot (`.webp`) |
| 8 | `stack-board-08-task-table` | image | desktop screenshot (`.webp`) |
| 9 | `stack-board-09-task-list` | image | desktop screenshot (`.webp`) |
| 10 | `stack-board-10-calendar` | image | desktop screenshot (`.webp`) |
| 11 | `stack-board-11-project-timeline` | image | desktop screenshot (`.webp`) |
| 12 | `stack-board-12-workspace-roadmap` | image | desktop screenshot (`.webp`) |
| 13 | `stack-board-13-sprint-backlog` | image | desktop screenshot (`.webp`) |
| 14 | `stack-board-14-sprint-report` | image | desktop screenshot (`.webp`) |
| 15 | `stack-board-15-project-milestones` | image | desktop screenshot (`.webp`) |
| 16 | `stack-board-16-project-analytics` | image | desktop screenshot (`.webp`) |
| 17 | `stack-board-17-team-workload` | image | desktop screenshot (`.webp`) |
| 18 | `stack-board-18-time-tracking` | image | desktop screenshot (`.webp`) |
| 19 | `stack-board-19-time-reports` | image | desktop screenshot (`.webp`) |
| 20 | `stack-board-20-workflow-automation` | image | desktop screenshot (`.webp`) |
| 21 | `stack-board-21-project-templates` | image | desktop screenshot (`.webp`) |
| 22 | `stack-board-22-project-notes` | image | desktop screenshot (`.webp`) |
| 23 | `stack-board-23-personal-productivity` | image | desktop screenshot (`.webp`) |
| 24 | `stack-board-24-dark-mode` | image | desktop screenshot (`.webp`) |
| 25 | `stack-board-mobile-01-dashboard` | image | mobile screenshot (`.webp`) |
| 26 | `stack-board-mobile-02-kanban` | image | mobile screenshot (`.webp`) |
| 27 | `stack-board-mobile-03-task-details` | image | mobile screenshot (`.webp`) |
| 28 | `stack-board-mobile-04-my-tasks` | image | mobile screenshot (`.webp`) |
| 29 | `stack-board-mobile-05-time-tracking` | image | mobile screenshot (`.webp`) |
| 30 | `stack-board-mobile-06-khmer-interface` | image | mobile screenshot (`.webp`) |
| 31 | `stack-board-architecture` | image | diagram (`.svg`, delivered untransformed) |
| 32 | `stack-board-database-architecture` | image | diagram (`.svg`, delivered untransformed) |
| 33 | `stack-board-realtime-flow` | image | diagram (`.svg`, delivered untransformed) |
| 34 | `stack-board-auth-security` | image | diagram (`.svg`, delivered untransformed) |
| 35 | `stack-board-product-demo` | video | demo video (`.mp4`) |

## If an image looks wrong

Check the ID in `projectMedia.ts` against the table above, then open `https://res.cloudinary.com/df3cyznc/image/upload/<id>`. A failing asset shows a small "couldn't be loaded" tile and never breaks the page.
