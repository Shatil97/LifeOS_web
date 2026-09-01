# Life OS — Architecture

## 1. High-Level System Diagram (described)

```
┌─────────────────────────────┐
│  Browser / Web App (client) │
│  Next.js App Router, TS     │
│  Tailwind CSS (v4)          │
│  Custom Hooks Layer         │
└──────────────┬───────────────┘
               │ Convex client (WebSocket, reactive subscriptions)
               ▼
┌─────────────────────────────┐
│        Convex Backend        │
│  - Queries (reactive reads)  │
│  - Mutations (writes)        │
│  - Actions (external calls:  │
│    push notifications)       │
│  - Scheduled functions/cron  │
│  - File storage              │
│  - Convex Auth (prod only)   │
└──────────────┬───────────────┘
               │
               ▼
      ┌─────────────────┐
      │  Convex Database │
      │  (document store,│
      │  defined schema) │
      └─────────────────┘

External: Web Push service (browser notifications), triggered from Convex actions.
```

## 2. Environments

| | Dev | Production |
|---|---|---|
| Convex deployment | `dev` deployment | `prod` deployment (separate project/data) |
| Auth | Bypassed — dummy seeded user | Convex Auth, full session (Phase 6) |
| Frontend hosting | `next dev` locally (or Vercel preview) | Vercel production deployment |
| Env var | `LIFEOS_MODE=dev` | `LIFEOS_MODE=production` |
| Data | Seed/test data, freely resettable | Real personal data, backed up |

Dev and production are **fully isolated Convex deployments** — no shared data, no risk of dev experimentation touching real data.

## 3. Module Boundaries & Layering

The system follows a strict three-tier architecture:
1. **Backend / Convex Domain Layer (`convex/`)**: Each domain owns its function file (`convex/tasks.ts`, `convex/habits.ts`, `convex/study.ts`, etc.) and database tables. Cross-module references use explicit IDs (`tasks.projectId`, `notes.convertedToTaskId`).
2. **Frontend Custom Domain Hooks Layer (`hooks/`)**: Reusable React hooks (`useTasks`, `useCalendar`, `useStudy`, etc.) that encapsulate queries, optimistic mutations, search/filtering, and business logic.
3. **Frontend UI & Component Layer (`components/` & `app/`)**: Modular, single-responsibility UI components partitioned into `components/ui/` (primitives), `components/shared/` (cross-cutting layout/inputs), and `components/modules/` (domain-specific components).

## 4. Data Flow — Example: Completing a Study Topic

1. User clicks "Mark studied" on a topic in the UI.
2. Frontend calls `markTopicStudied({ topicId, studied: true })` from `useStudy()` hook.
3. Convex mutation: sets `topics.studied=true`, `studiedAt=now`, and inserts 5 spaced repetition rows into `reviewSchedules` (dueAt = now + 1d/3d/7d/14d/30d).
4. Because Convex queries are reactive, any open "Due for Review" view automatically re-renders once the new schedule rows exist that fall in range.
5. Hourly cron (`check-due-reviews`) in `convex/crons.ts` scans for `dueAt <= now && done=false` for reminders/notifications.

## 5. Reactivity Model

Convex queries are live-subscribed: the client automatically re-renders when underlying data changes, with no manual polling or cache invalidation. This is used deliberately for: Today view, Kanban boards, the unified Calendar, and the Due-for-Review dashboard — all update in real time as mutations run (including ones triggered by cron/internal functions).

## 6. File Storage Flow

1. Client requests `attachments.generateUploadUrl` (mutation in `convex/attachments.ts`) → gets a signed upload URL.
2. Client `POST`s the file directly to that URL (bypasses the Convex function runtime for the binary transfer).
3. Client calls `attachments.attachToTask`/`attachToNote` with the returned `storageId` to create the DB record.
4. Reads use `attachments.getUrl` (or `listByTask` / `listByNote`) to get a signed download URL.

## 7. Notification Flow

Cron (`fire-due-reminders`, `check-due-reviews`) in `convex/crons.ts` → internal mutation marks records due/fired → **action** (only actions can perform external `fetch` calls) sends a Web Push payload to the browser's push subscription endpoint stored in `pushSubscriptions` (Phase 7).

## 8. Frontend & Backend File Structure

```
app/
  tasks/            # Task management & Kanban board
  calendar/         # Unified calendar with categories & multi-view grid
  habits/           # Habit tracking & 14-day heatmap matrix
  focus/            # Pomodoro timer, ambient sounds & focus stats
  projects/         # Project tracking & milestone pipeline
    [projectId]/
  notes/            # Quick-capture notes & conversion engine
  study/            # Academic trimester, courses & syllabus tracking
    [courseId]/
  content/          # Multi-channel content creation & status pipeline
  components/       # Design system and component playground
  layout.tsx        # Root layout with ConvexClientProvider
hooks/
  useTasks.ts       # Task queries, optimistic updates, smart filters
  useCalendar.ts    # Range queries, multi-source aggregation, event scheduling
  useHabits.ts      # Habit check-ins, streaks, matrix calculations
  useStudy.ts       # Trimesters, syllabus progress, spaced repetition
  useContent.ts     # Social accounts, pipeline stages, scheduling
  useFocus.ts       # Timer tick loop, audio engine, session analytics
  useNotes.ts       # Tag filtering, quick-capture hotkey, note conversions
  useProjects.ts    # Project lifecycle & milestone tracking
components/
  ui/               # Primitives (button, card, badge, input, progress)
  shared/           # Shared cross-domain components (layout, inputs, icon-picker, etc.)
  modules/          # Modularized domain sub-components (tasks, calendar, study, etc.)
lib/
  nl-parser.ts      # Natural language task parser (dates, times, priorities, tags)
  utils.ts          # Styling utilities (cn)
convex/
  schema.ts         # Full database schema
  tasks.ts, habits.ts, focus.ts, projects.ts, notes.ts,
  study.ts, content.ts, attachments.ts, calendar.ts,
  categories.ts, reminders.ts, tags.ts, lists.ts, folders.ts,
  seed.ts, crons.ts
  lib/currentUser.ts
```

## 9. Deployment Pipeline

- `main` branch → Vercel production build + `npx convex deploy` to prod Convex deployment.
- Feature branches → Vercel preview + local/dev Convex deployment (`npx convex dev`).
- No CI test gate specified beyond manual verification against the Test Cases MD (can be added later as a GitHub Actions step running Convex function tests).

## 10. Future: Android

Out of scope for v1 architecture. When started, the plan is a Kotlin/Jetpack Compose client consuming the same Convex backend via the Convex Android/Kotlin client library — no backend changes required, since Convex functions are platform-agnostic.