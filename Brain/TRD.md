# Life OS — Technical Requirements Document (TRD)

## 1. Stack

- **Backend/DB**: Convex (schema, queries, mutations, actions, scheduled functions, file storage, Convex Auth)
- **Frontend**: Next.js (App Router) + TypeScript + Tailwind CSS
- **Auth**: Convex Auth (native) — production mode only
- **Hosting**: Vercel (frontend) + Convex Cloud (backend)
- **Deployment envs**: `dev` (Convex dev deployment, no auth) and `production` (Convex prod deployment, Convex Auth enforced)

## 2. Convex Schema (`convex/schema.ts`)

All tables use Convex's built-in `_id` and `_creationTime`. `userId` is `v.id("users")` in production; in dev mode a single seeded dummy user row is used so the schema does not change between modes.

```ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ---------- AUTH ----------
  users: defineTable({
    name: v.string(),
    email: v.optional(v.string()),
    isDummy: v.optional(v.boolean()), // true for the dev-mode seeded user
  }).index("by_email", ["email"]),

  // ---------- LISTS / FOLDERS ----------
  folders: defineTable({
    userId: v.id("users"),
    name: v.string(),
    order: v.number(),
  }).index("by_user", ["userId"]),

  lists: defineTable({
    userId: v.id("users"),
    folderId: v.optional(v.id("folders")),
    name: v.string(),
    color: v.optional(v.string()),
    order: v.number(),
  }).index("by_user", ["userId"]).index("by_folder", ["folderId"]),

  // ---------- TASKS ----------
  tasks: defineTable({
    userId: v.id("users"),
    listId: v.optional(v.id("lists")),
    projectId: v.optional(v.id("projects")),
    parentTaskId: v.optional(v.id("tasks")), // for subtasks
    title: v.string(),
    notes: v.optional(v.string()),
    priority: v.union(v.literal("none"), v.literal("low"), v.literal("medium"), v.literal("high")),
    status: v.union(v.literal("open"), v.literal("completed")),
    startDate: v.optional(v.number()),
    dueDate: v.optional(v.number()),
    dueTime: v.optional(v.string()), // "HH:mm"
    allDay: v.boolean(),
    durationEstimateMin: v.optional(v.number()),
    recurrenceRule: v.optional(v.string()), // RFC5545-style RRULE string
    tagIds: v.array(v.id("tags")),
    order: v.number(),
    completedAt: v.optional(v.number()),
  }).index("by_user", ["userId"])
    .index("by_list", ["listId"])
    .index("by_project", ["projectId"])
    .index("by_parent", ["parentTaskId"])
    .index("by_user_due", ["userId", "dueDate"]),

  checklistItems: defineTable({
    taskId: v.id("tasks"),
    text: v.string(),
    done: v.boolean(),
    order: v.number(),
  }).index("by_task", ["taskId"]),

  reminders: defineTable({
    taskId: v.id("tasks"),
    triggerAt: v.number(), // epoch ms
    fired: v.boolean(),
  }).index("by_task", ["taskId"]).index("by_trigger", ["triggerAt", "fired"]),

  tags: defineTable({
    userId: v.id("users"),
    name: v.string(),
    color: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  attachments: defineTable({
    taskId: v.optional(v.id("tasks")),
    noteId: v.optional(v.id("notes")),
    storageId: v.id("_storage"),
    fileName: v.string(),
    fileType: v.string(),
  }).index("by_task", ["taskId"]).index("by_note", ["noteId"]),

  savedFilters: defineTable({
    userId: v.id("users"),
    name: v.string(),
    definition: v.string(), // serialized filter JSON
  }).index("by_user", ["userId"]),

  // ---------- HABITS ----------
  habits: defineTable({
    userId: v.id("users"),
    name: v.string(),
    frequencyType: v.union(v.literal("daily"), v.literal("weekly_days"), v.literal("times_per_week")),
    weekdays: v.optional(v.array(v.number())), // 0-6
    timesPerWeek: v.optional(v.number()),
    archived: v.boolean(),
  }).index("by_user", ["userId"]),

  habitCheckins: defineTable({
    habitId: v.id("habits"),
    date: v.string(), // "YYYY-MM-DD"
    done: v.boolean(),
  }).index("by_habit", ["habitId"]).index("by_habit_date", ["habitId", "date"]),

  // ---------- POMODORO / FOCUS ----------
  focusSessions: defineTable({
    userId: v.id("users"),
    taskId: v.optional(v.id("tasks")),
    startedAt: v.number(),
    endedAt: v.optional(v.number()),
    durationSec: v.optional(v.number()),
    type: v.union(v.literal("work"), v.literal("break")),
  }).index("by_user", ["userId"]).index("by_task", ["taskId"]),

  // ---------- PROJECTS ----------
  projects: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("idea"), v.literal("planning"), v.literal("active"),
      v.literal("paused"), v.literal("shipped"), v.literal("archived")
    ),
    startDate: v.optional(v.number()),
    targetDate: v.optional(v.number()),
  }).index("by_user", ["userId"]).index("by_status", ["userId", "status"]),

  milestones: defineTable({
    projectId: v.id("projects"),
    title: v.string(),
    dueDate: v.optional(v.number()),
    done: v.boolean(),
    order: v.number(),
  }).index("by_project", ["projectId"]),

  // ---------- NOTES / IDEAS ----------
  notes: defineTable({
    userId: v.id("users"),
    text: v.string(),
    tagIds: v.array(v.id("tags")),
    convertedToTaskId: v.optional(v.id("tasks")),
    convertedToProjectId: v.optional(v.id("projects")),
  }).index("by_user", ["userId"]),

  // ---------- STUDY MANAGEMENT ----------
  trimesters: defineTable({
    userId: v.id("users"),
    name: v.string(),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    archived: v.boolean(),
  }).index("by_user", ["userId"]),

  courses: defineTable({
    trimesterId: v.id("trimesters"),
    userId: v.id("users"),
    code: v.string(),
    name: v.string(),
    credit: v.number(),
  }).index("by_trimester", ["trimesterId"]),

  exams: defineTable({
    courseId: v.id("courses"),
    type: v.union(v.literal("mid"), v.literal("final"), v.literal("ct")),
    label: v.optional(v.string()), // e.g. "CT-1", "CT-2" when type = ct
    date: v.optional(v.number()),
  }).index("by_course", ["courseId"]),

  topics: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    studied: v.boolean(),
    studiedAt: v.optional(v.number()),
  }).index("by_course", ["courseId"]),

  // many-to-many: which exam(s) a topic belongs to
  examTopics: defineTable({
    examId: v.id("exams"),
    topicId: v.id("topics"),
  }).index("by_exam", ["examId"]).index("by_topic", ["topicId"]),

  reviewSchedules: defineTable({
    topicId: v.id("topics"),
    intervalDays: v.number(), // 1, 3, 7, 14, 30
    dueAt: v.number(),
    done: v.boolean(),
    doneAt: v.optional(v.number()),
  }).index("by_topic", ["topicId"]).index("by_due", ["dueAt", "done"]),

  // ---------- CONTENT MANAGEMENT ----------
  socialAccounts: defineTable({
    userId: v.id("users"),
    platform: v.string(),
    handle: v.string(),
    purpose: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  contentItems: defineTable({
    userId: v.id("users"),
    accountId: v.id("socialAccounts"),
    title: v.string(),
    status: v.union(v.literal("idea"), v.literal("drafting"), v.literal("scheduled"), v.literal("posted")),
    scheduledAt: v.optional(v.number()),
    body: v.optional(v.string()),
  }).index("by_user", ["userId"]).index("by_account", ["accountId"]),
});
```

## 3. Convex Functions — Full API Surface

Convention: `list.ts` files per module under `convex/`. All queries/mutations take `ctx` first arg implicitly. In production, `userId` is resolved via `ctx.auth.getUserIdentity()`; in dev mode, a helper `getCurrentUserId(ctx)` returns the seeded dummy user's `_id` (see §5).

### 3.1 `convex/tasks.ts`
| Function | Type | Args | Returns | Notes |
|---|---|---|---|---|
| `create` | mutation | `{ title, listId?, projectId?, notes?, priority, dueDate?, dueTime?, allDay, recurrenceRule?, tagIds? }` | `Id<"tasks">` | Also creates `reminders` rows if provided |
| `update` | mutation | `{ taskId, patch: Partial<Task> }` | `null` | Generic patch |
| `complete` | mutation | `{ taskId }` | `null` | Sets status=completed, completedAt=now; if recurrenceRule present, spawns next occurrence via `spawnNextRecurrence` internal mutation |
| `uncomplete` | mutation | `{ taskId }` | `null` | |
| `remove` | mutation | `{ taskId }` | `null` | Cascades: deletes checklistItems, reminders, attachments where taskId matches |
| `move` | mutation | `{ taskId, listId }` | `null` | |
| `reorder` | mutation | `{ taskId, newOrder }` | `null` | |
| `bulkUpdate` | mutation | `{ taskIds: Id<"tasks">[], patch }` | `null` | |
| `get` | query | `{ taskId }` | `Task \| null` | |
| `listByList` | query | `{ listId }` | `Task[]` | |
| `listByProject` | query | `{ projectId }` | `Task[]` | |
| `listToday` | query | `{}` | `Task[]` | dueDate == today, status=open |
| `listOverdue` | query | `{}` | `Task[]` | dueDate < today, status=open |
| `listNext7Days` | query | `{}` | `Task[]` | |
| `listByFilter` | query | `{ filterDefinition }` | `Task[]` | Interprets saved-filter JSON |
| `search` | query | `{ text }` | `Task[]` | Title/notes substring search |
| `addChecklistItem` | mutation | `{ taskId, text }` | `Id<"checklistItems">` | |
| `toggleChecklistItem` | mutation | `{ itemId }` | `null` | |
| `removeChecklistItem` | mutation | `{ itemId }` | `null` | |

### 3.2 `convex/reminders.ts`
| Function | Type | Args | Returns |
|---|---|---|---|
| `create` | mutation | `{ taskId, triggerAt }` | `Id<"reminders">` |
| `remove` | mutation | `{ reminderId }` | `null` |
| `listUpcoming` | query | `{}` | `Reminder[]` (fired=false, triggerAt in next 24h) |
| `internal.fireDueReminders` | internal mutation (cron) | `{}` | Marks due reminders fired, enqueues push notification action |

### 3.3 `convex/tags.ts`
`create({name, color?})`, `rename({tagId, name})`, `remove({tagId})`, `list()` — all straightforward CRUD (mutation/mutation/mutation/query).

### 3.4 `convex/lists.ts` / `convex/folders.ts`
`createFolder`, `renameFolder`, `removeFolder`, `listFolders`; `createList`, `renameList`, `moveListToFolder`, `removeList`, `listLists` — CRUD + reorder mutation each.

### 3.5 `convex/habits.ts`
| Function | Type | Args | Returns |
|---|---|---|---|
| `create` | mutation | `{ name, frequencyType, weekdays?, timesPerWeek? }` | `Id<"habits">` |
| `update` | mutation | `{ habitId, patch }` | `null` |
| `archive` | mutation | `{ habitId }` | `null` |
| `checkIn` | mutation | `{ habitId, date }` | `null` | Upserts `habitCheckins` row done=true |
| `undoCheckIn` | mutation | `{ habitId, date }` | `null` |
| `list` | query | `{}` | `Habit[]` |
| `getStreak` | query | `{ habitId }` | `{ current: number, longest: number }` | Computed from `habitCheckins` |
| `getStats` | query | `{ habitId, rangeDays }` | `{ completionRate: number }` |

### 3.6 `convex/focus.ts`
| Function | Type | Args | Returns |
|---|---|---|---|
| `startSession` | mutation | `{ taskId?, type }` | `Id<"focusSessions">` |
| `endSession` | mutation | `{ sessionId }` | `null` | Sets endedAt, durationSec |
| `listByTask` | query | `{ taskId }` | `FocusSession[]` |
| `getDailyStats` | query | `{ date }` | `{ totalSec: number, byTag: Record<string, number> }` |

### 3.7 `convex/projects.ts`
| Function | Type | Args | Returns |
|---|---|---|---|
| `create` | mutation | `{ name, description?, status, startDate?, targetDate? }` | `Id<"projects">` |
| `update` | mutation | `{ projectId, patch }` | `null` |
| `setStatus` | mutation | `{ projectId, status }` | `null` |
| `remove` | mutation | `{ projectId }` | `null` | Cascades tasks (unlink, not delete) + milestones (delete) |
| `list` | query | `{ status? }` | `Project[]` |
| `get` | query | `{ projectId }` | `Project \| null` |
| `addMilestone` | mutation | `{ projectId, title, dueDate? }` | `Id<"milestones">` |
| `toggleMilestone` | mutation | `{ milestoneId }` | `null` |
| `removeMilestone` | mutation | `{ milestoneId }` | `null` |
| `listMilestones` | query | `{ projectId }` | `Milestone[]` |

### 3.8 `convex/notes.ts`
| Function | Type | Args | Returns |
|---|---|---|---|
| `create` | mutation | `{ text, tagIds? }` | `Id<"notes">` |
| `update` | mutation | `{ noteId, text }` | `null` |
| `remove` | mutation | `{ noteId }` | `null` |
| `list` | query | `{}` | `Note[]` |
| `search` | query | `{ text }` | `Note[]` |
| `convertToTask` | mutation | `{ noteId, taskArgs }` | `Id<"tasks">` | Creates task, sets `convertedToTaskId` |
| `convertToProject` | mutation | `{ noteId, projectArgs }` | `Id<"projects">` | Creates project, sets `convertedToProjectId` |

### 3.9 `convex/study.ts`
| Function | Type | Args | Returns |
|---|---|---|---|
| `createTrimester` | mutation | `{ name, startDate?, endDate? }` | `Id<"trimesters">` |
| `archiveTrimester` | mutation | `{ trimesterId }` | `null` |
| `listTrimesters` | query | `{}` | `Trimester[]` |
| `createCourse` | mutation | `{ trimesterId, code, name, credit }` | `Id<"courses">` |
| `updateCourse` | mutation | `{ courseId, patch }` | `null` |
| `removeCourse` | mutation | `{ courseId }` | `null` | Cascades exams, topics, examTopics |
| `listCourses` | query | `{ trimesterId }` | `Course[]` |
| `createExam` | mutation | `{ courseId, type, label?, date? }` | `Id<"exams">` |
| `listExams` | query | `{ courseId }` | `Exam[]` |
| `createTopic` | mutation | `{ courseId, title }` | `Id<"topics">` |
| `linkTopicToExam` | mutation | `{ topicId, examId }` | `Id<"examTopics">` | Enables one topic → many exams (Mid + Final + CT) |
| `unlinkTopicFromExam` | mutation | `{ examTopicId }` | `null` |
| `listTopicsByExam` | query | `{ examId }` | `Topic[]` | Joins `examTopics` |
| `listTopicsByCourse` | query | `{ courseId }` | `Topic[]` |
| `markTopicStudied` | mutation | `{ topicId }` | `null` | Sets studied=true, studiedAt=now; **calls internal `study.scheduleReviews`** |
| `markTopicUnstudied` | mutation | `{ topicId }` | `null` | Also clears any pending `reviewSchedules` for that topic |
| `internal.scheduleReviews` | internal mutation | `{ topicId, studiedAt }` | `null` | Inserts 5 `reviewSchedules` rows at +1d, +3d, +7d, +14d, +30d |
| `completeReview` | mutation | `{ reviewId }` | `null` | Sets done=true, doneAt=now |
| `listDueReviews` | query | `{}` | `ReviewSchedule[]` (joined with topic/course) | dueAt <= now, done=false |
| `getCourseProgress` | query | `{ courseId }` | `{ midPct, finalPct, ctPct }` | Computed from topics/examTopics studied ratio |

### 3.10 `convex/content.ts`
`createAccount`, `listAccounts`, `removeAccount`; `createContentItem({accountId, title, status})`, `updateContentItem`, `setStatus`, `schedule({contentItemId, scheduledAt})`, `listByAccount`, `listByStatus`, `listUpcoming` — CRUD + status transitions, mirrors tasks pattern.

### 3.11 `convex/attachments.ts`
| Function | Type | Args | Returns |
|---|---|---|---|
| `generateUploadUrl` | mutation | `{}` | `string` | Convex file-storage upload URL |
| `attachToTask` | mutation | `{ taskId, storageId, fileName, fileType }` | `Id<"attachments">` |
| `attachToNote` | mutation | `{ noteId, storageId, fileName, fileType }` | `Id<"attachments">` |
| `listByTask` | query | `{ taskId }` | `Attachment[]` |
| `remove` | mutation | `{ attachmentId }` | `null` | Also deletes from `_storage` |
| `getUrl` | query | `{ storageId }` | `string \| null` |

### 3.12 `convex/calendar.ts`
| Function | Type | Args | Returns |
|---|---|---|---|
| `getUnifiedRange` | query | `{ startDate, endDate }` | `{ tasks, habitCheckins, exams, milestones, contentItems }` all within range | Single call powering the calendar view |
| `getYearHeatmap` | query | `{ year }` | `{ date: string, count: number }[]` |

### 3.13 `convex/auth.ts` (production only)
Standard Convex Auth exports: `signIn`, `signOut`, `store` (session), `isAuthenticated` — generated by `@convex-dev/auth` config; not hand-written beyond provider config (see §5).

## 4. Scheduled Functions (Convex Cron)

Defined in `convex/crons.ts`:
- `fireDueReminders` — every 1 minute → `internal.reminders.fireDueReminders`
- `checkDueReviews` — every hour → scans `reviewSchedules` where `dueAt <= now && done=false`, triggers a notification action (does not auto-complete them)
- `recurringTaskRollover` — daily at 00:05 local → generates today's occurrences for recurring tasks whose recurrenceRule matches

## 5. Auth: Dev Mode vs Production Mode

- Controlled by env var `LIFEOS_MODE = "dev" | "production"` (Next.js `.env.local` for dev, Vercel env var for prod).
- **Dev mode**: `convex/lib/currentUser.ts` exposes `getCurrentUserId(ctx)` which, when `LIFEOS_MODE=dev`, queries `users` by `isDummy=true` and returns that row (seeded via a one-time `seedDummyUser` mutation run in dev deployment). No `ConvexAuthProvider` wraps the app; all pages render directly, no redirect-to-login.
- **Production mode**: `getCurrentUserId(ctx)` calls `ctx.auth.getUserIdentity()`; if null, throws `ConvexError("Unauthenticated")`. Frontend wraps the app in `ConvexAuthProvider` + route guards that redirect unauthenticated users to `/sign-in`.
- Every query/mutation in every module file above calls `getCurrentUserId(ctx)` first and scopes all reads/writes to that id — this is the only branch point between modes; business logic is otherwise identical.

## 6. Notifications

- In-app: a `notifications` bell fed by `reminders` (fired=true, unseen) and `reviewSchedules` (due today/overdue).
- Browser push (v1): Web Push API subscription stored per user (`pushSubscriptions` table, `endpoint`, `keys`), triggered from `fireDueReminders` and `checkDueReviews` cron actions via an `action` (actions can call `fetch` to a push service, mutations cannot).

## 7. Validation & Error Handling

- All mutation args validated via Convex `v.*` validators at the function boundary (rejects malformed calls before they run).
- Business-rule errors (e.g. completing an already-completed task, linking a topic to an exam from a different course) throw `ConvexError` with a machine-readable `code` field; frontend maps codes to user messages.
- Cascading deletes are implemented explicitly (Convex has no FK cascade) — every `remove` mutation above enumerates child tables it must also delete.

## 8. Security

- Every query/mutation scopes by `userId` derived server-side (never trust a `userId` passed from the client).
- File storage URLs are short-lived signed URLs (`getUrl` query), never public buckets.
- Production auth session cookies are httpOnly, managed by Convex Auth.
- Dev mode is only ever run against the Convex **dev** deployment — the production deployment must never be built/run with `LIFEOS_MODE=dev` (enforced by a startup assertion in `convex/init.ts`).