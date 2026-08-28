# Life OS — Product Requirements Document (PRD)

## 1. Overview

Life OS is a personal productivity system for Shetu that unifies task management, calendar, habits, focus timing, project management (for product-building work), idea/note capture, academic study tracking, and content planning into a single app. It is built to match and exceed TickTick's feature set while adding modules TickTick does not have: Project Management, Notes/Ideas, Study Management (with spaced repetition), and Content Management.

**Single-user personal tool.** No multi-tenant B2B concerns — but the app supports **Dev Mode** (no login, instant access) and **Production Mode** (full authenticated access) as two runtime configurations of the same codebase.

## 2. Goals

- Replace TickTick entirely, with full feature parity, for daily task/calendar/habit/focus management.
- Give a single home for product ideas → structured projects, without losing quick-capture speed.
- Turn academic study into a system: trimester → course → exam → topic, with automatic spaced-repetition review reminders.
- Keep local development frictionless (no auth wall) while production stays fully secured.

## 3. Non-Goals

- No multi-user collaboration, sharing, or team features (TickTick has this; Life OS explicitly drops it — single user only).
- No native iOS app in v1 (Android is a later phase; v1 is web-only).
- No public marketplace, template sharing, or social features.
- No billing/subscription system (personal tool, not a commercial product).

## 4. Modules

### 4.1 Tasks
Full TickTick parity:
- Quick-add with natural language date/time parsing (e.g. "submit report Friday 3pm").
- Lists (grouped into folders), Smart Lists (Today, Tomorrow, Next 7 Days, Overdue, No Date, Completed).
- Custom saved filters (by tag, priority, list, date range).
- Views: List, Kanban board, Calendar, Timeline.
- Subtasks (nested, at least 2 levels), checklists inside a task, notes field, file attachments.
- Due date + due time, start date, all-day toggle.
- Recurrence rules (daily/weekly/monthly/yearly/custom interval, "every N days", "after completion" recurrence).
- Multiple reminders per task (relative: "1 day before", "at time", "N minutes before").
- Priority (None/Low/Medium/High) with color coding.
- Tags (multi-tag, tag-based filtering and tag detail pages showing all tasks with that tag).
- Task duration estimate field.
- Drag-and-drop reordering and cross-list moves.
- Bulk actions (multi-select complete/delete/move/tag).

### 4.2 Calendar
- Day / Week / Month / Year views.
- Year heatmap view (activity density per day, TickTick-style).
- Unified view: tasks with due dates/times, habit check-ins, exam dates, project milestones all appear on one calendar.
- Drag task to reschedule directly on calendar.

### 4.3 Habits
- Habit list with custom frequency (daily, specific weekdays, N times per week).
- Streak tracking (current streak, longest streak).
- Check-in history calendar per habit.
- Habit stats (completion rate over 7/30/90 days).

### 4.4 Pomodoro / Focus
- Configurable work/break intervals.
- Attach a focus session to a specific task (time logged against that task).
- Focus history log and stats (time spent per day/task/tag/list).

### 4.5 Project Management
- Projects (separate from simple Lists) with: description, status (Idea / Planning / Active / Paused / Shipped / Archived), start/target dates.
- Milestones within a project.
- Tasks linked to a project (reuses the Tasks module, filtered by project).
- Kanban board per project (Backlog / In Progress / Review / Done).
- Simple project-level notes/log.

### 4.6 Notes / Ideas
- Fast-capture inbox: drop an idea/thought with zero required fields beyond the text.
- Optional: tag a note, link a note to a Project (promote idea → project).
- Note list with search, and a "convert to task" / "convert to project" action.

### 4.7 Study Management
This is the most structurally complex module. Hierarchy:

```
Trimester
 └─ Course (code, name, credit)
     ├─ Mid Exam
     │    └─ Topics[]
     ├─ Final Exam
     │    └─ Topics[]
     └─ Class Tests (CTs)
          └─ Topics[] (each CT topic can reference/overlap with Mid and/or Final topics — many-to-many)
```

Requirements:
- Create/edit/archive Trimesters (name, start date, end date).
- Each Trimester holds multiple Courses (course code, course name, credit hours).
- Each Course has a Mid Exam and a Final Exam, each with a date and an ordered Topic list.
- Each Course can have multiple CTs (class tests), each with a date and a Topic list.
- **Topic linking**: a CT topic can be marked as "also appears in Mid" and/or "also appears in Final" — this is a many-to-many relationship between topic records (not duplicated data; the same underlying topic can belong to multiple exam topic-lists).
- Mark a topic "studied/complete" → this creates a **spaced repetition review schedule** for that topic.
- **Spaced repetition intervals: 1 day, 3 days, 7 days, 14 days, 30 days after completion.** Each interval generates a review reminder. If a review is marked done, the next interval reminder is scheduled; if skipped/missed, it still moves to the next interval (no re-branching logic — simple fixed-interval ladder).
- A "Due for Review" dashboard view listing all topics with a review reminder due today/overdue.
- Progress view per course: % of Mid topics studied, % of Final topics studied, % of CT topics studied.

### 4.8 Content Management
(Carried over from prior planning — see project memory.) Multi-account social content planning: content items with target platform/account, status (Idea/Drafting/Scheduled/Posted), and scheduled date shown on the unified calendar.

### 4.9 Dev Mode vs Production Mode
- **Dev Mode**: no login screen. App boots directly into a single hardcoded/dummy user session. All data operations run against that dummy user's data. Used purely for local development speed.
- **Production Mode**: full Convex Auth flow (sign up/sign in/sign out, session persistence). All data is scoped to the authenticated user.
- Mode is controlled by environment configuration, not by a UI toggle — switching modes is a deploy-time decision (see TRD).

## 5. Success Criteria

- Every TickTick feature listed in Section 4.1–4.4 has an equivalent in Life OS.
- Study module correctly computes and surfaces due reviews with zero manual scheduling.
- Zero data loss / sync issues between dev and prod environments (they are fully isolated).
- Daily-drivable: Shetu can fully replace TickTick day-to-day without missing a feature.

## 6. Build Phases (summary — full detail in Build Phase MD)

1. Foundation: Convex + Next.js scaffold, dev-mode auth bypass, base schema.
2. Tasks + Calendar core.
3. Habits + Pomodoro/Focus.
4. Projects + Notes/Ideas.
5. Study Management + Spaced Repetition engine.
6. Content Management.
7. Production Auth (Convex Auth) cutover + polish + deploy.
8. (Later phase, out of this build) Android app.

## 7. Open Questions / Assumptions

- Frontend stack assumed as Next.js + TypeScript + Tailwind (Shetu's default stack; only the database is being swapped to Convex for this project).
- Reminders/notifications assumed as in-app + browser push in v1 (no SMS/email in v1).
- No offline-first requirement specified — assumed online-only (Convex is reactive/online by default).
- offline-first is only for mobile app.