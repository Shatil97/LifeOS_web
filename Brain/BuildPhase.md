# Life OS — Build Phases

## Phase 0 — Foundation
- Scaffold Next.js (App Router, TypeScript, Tailwind) + Convex project.
- Define full `convex/schema.ts` (all tables from TRD §2) up front.
- Implement `getCurrentUserId(ctx)` dev-mode/production-mode branching (TRD §5).
- Seed dummy user for dev deployment (`seedDummyUser` mutation).
- Base layout, nav shell, empty module route stubs.

**Exit criteria:** app boots in dev mode with no login, shows empty Today view.

## Phase 1 — Tasks + Calendar Core
- `convex/tasks.ts`, `convex/lists.ts`, `convex/folders.ts`, `convex/tags.ts`, `convex/reminders.ts`.
- Quick-add with NL parsing, subtasks, checklist items, recurrence.
- Smart lists (Today/Tomorrow/Next 7 Days/Overdue), saved filters.
- List / Kanban / Calendar / Timeline views.
- `convex/calendar.ts` unified range query + month/week/day/year-heatmap views.
- `fireDueReminders` cron.

**Exit criteria:** can fully replace TickTick for daily task use.

## Phase 2 — Habits + Pomodoro/Focus
- `convex/habits.ts` (streaks, check-ins, stats).
- `convex/focus.ts` (sessions linked to tasks, daily stats).
- Habit and Focus surfaced on unified calendar/dashboard.

**Exit criteria:** habit streaks and focus stats visibly tracked day to day.

## Phase 3 — Projects + Notes/Ideas
- `convex/projects.ts` (projects, milestones, Kanban board).
- `convex/notes.ts` (quick capture, convert-to-task, convert-to-project).
- Link tasks to projects.

**Exit criteria:** an idea can be dropped as a note and walked all the way to a project with tasks.

## Phase 4 — Study Management + Spaced Repetition
- `convex/study.ts` full hierarchy: trimesters → courses → exams (mid/final/ct) → topics → examTopics.
- `markTopicStudied` → `scheduleReviews` (1d/3d/7d/14d/30d).
- `listDueReviews` dashboard, `getCourseProgress`.
- `checkDueReviews` hourly cron.

**Exit criteria:** marking a topic studied reliably produces correct, independently-firing review reminders; course progress % is accurate.

## Phase 5 — Content Management (Completed)
- [x] `convex/content.ts` (social accounts, content items, status pipeline).
- [x] Multi-platform channel management (X/Twitter, LinkedIn, YouTube, Instagram, GitHub, Threads, TikTok, Substack).
- [x] Deep Caption/Script editor with live character limits, hashtag suggestions, and 1-click copy.
- [x] 4-Stage Publishing Kanban Pipeline (Idea → Drafting → Scheduled → Posted) with interactive stage transition and list view.
- [x] Scheduled items surfaced on unified calendar.

**Exit criteria:** content plan visible alongside tasks/exams on one calendar. (Passed)

## Phase 6 — Production Auth Cutover (Completed)
- [x] Wire Convex Auth (native) provider, `/sign-in` route, session handling.
- [x] Route guards for production mode; verify dev-mode assertion blocks prod deploy misconfiguration (`convex/init.ts` & TRD §8).
- [x] Environment configuration setup (`LIFEOS_MODE=dev` vs `LIFEOS_MODE=production`).
- [x] Auto-provisioning & data seed for production user accounts (`seedRealUser` & `getCurrentUserId`).

**Exit criteria:** production app requires real login; dev app remains login-free and fully isolated in data. (Passed)

## Phase 7 — Polish
- Notifications (Web Push wiring for reminders + review-due).
- Theming/personalization pass.
- Full pass against Test Cases MD — fix any failing cases.

**Exit criteria:** every test case in Test Cases MD passes in both dev and production modes (auth cases only apply to their respective mode).

## Phase 8 — Later (out of this build's scope)
- Android app (Kotlin/Jetpack Compose) against the same Convex backend — see Architecture MD §10.