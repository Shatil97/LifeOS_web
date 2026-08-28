# Life OS — Architecture

## 1. High-Level System Diagram (described)

```
┌─────────────────────────────┐
│  Browser / Web App (client) │
│  Next.js App Router, TS     │
│  Tailwind CSS               │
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
| Auth | Bypassed — dummy seeded user | Convex Auth, full session |
| Frontend hosting | `next dev` locally (or Vercel preview) | Vercel production deployment |
| Env var | `LIFEOS_MODE=dev` | `LIFEOS_MODE=production` |
| Data | Seed/test data, freely resettable | Real personal data, backed up |

Dev and production are **fully isolated Convex deployments** — no shared data, no risk of dev experimentation touching real data.

## 3. Module Boundaries

Each domain owns its own Convex function file (`convex/tasks.ts`, `convex/habits.ts`, etc. — see TRD §3) and its own schema tables. Cross-module references are explicit foreign-key-style fields (e.g. `tasks.projectId`, `notes.convertedToTaskId`) — there is no shared "god table."

Frontend mirrors this: one route group per module under `app/(modules)/tasks`, `app/(modules)/study`, etc., each with its own components, all consuming Convex hooks (`useQuery`, `useMutation`) scoped to that module's functions.

## 4. Data Flow — Example: Completing a Study Topic

1. User clicks "Mark studied" on a topic in the UI.
2. Frontend calls `useMutation(api.study.markTopicStudied)({ topicId })`.
3. Convex mutation: sets `topics.studied=true`, `studiedAt=now`, then calls internal mutation `study.scheduleReviews` which inserts 5 rows into `reviewSchedules` (dueAt = now + 1d/3d/7d/14d/30d).
4. Because Convex queries are reactive, any open "Due for Review" view automatically re-renders once the new schedule rows exist that fall in range.
5. Hourly cron (`checkDueReviews`) later scans for `dueAt <= now && done=false` and fires a notification action when a review becomes due.

## 5. Reactivity Model

Convex queries are live-subscribed: the client automatically re-renders when underlying data changes, with no manual polling or cache invalidation. This is used deliberately for: Today view, Kanban boards, the unified Calendar, and the Due-for-Review dashboard — all update in real time as mutations run (including ones triggered by cron/internal functions).

## 6. File Storage Flow

1. Client requests `attachments.generateUploadUrl` (mutation) → gets a signed upload URL.
2. Client `POST`s the file directly to that URL (bypasses the Convex function runtime for the binary transfer).
3. Client calls `attachments.attachToTask`/`attachToNote` with the returned `storageId` to create the DB record.
4. Reads use `attachments.getUrl` to get a short-lived signed download URL — never a permanent public link.

## 7. Notification Flow

Cron (`fireDueReminders`, `checkDueReviews`) → internal mutation marks records due/fired → **action** (only actions can perform external `fetch` calls) sends a Web Push payload to the browser's push subscription endpoint stored in `pushSubscriptions`.

## 8. Frontend Structure (Next.js)

```
app/
  (modules)/
    tasks/
    calendar/
    habits/
    focus/
    projects/
    notes/
    study/
    content/
  (auth)/
    sign-in/        # production mode only
  layout.tsx         # wraps ConvexAuthProvider conditionally on LIFEOS_MODE
convex/
  schema.ts
  tasks.ts, habits.ts, focus.ts, projects.ts, notes.ts,
  study.ts, content.ts, attachments.ts, calendar.ts,
  reminders.ts, tags.ts, lists.ts, folders.ts, auth.ts, crons.ts
  lib/currentUser.ts
```

## 9. Deployment Pipeline

- `main` branch → Vercel production build + `npx convex deploy` to prod Convex deployment.
- Feature branches → Vercel preview + local/dev Convex deployment (`npx convex dev`).
- No CI test gate specified beyond manual verification against the Test Cases MD (can be added later as a GitHub Actions step running Convex function tests).

## 10. Future: Android

Out of scope for v1 architecture. When started, the plan is a Kotlin/Jetpack Compose client consuming the same Convex backend via the Convex Android/Kotlin client library — no backend changes required, since Convex functions are platform-agnostic.