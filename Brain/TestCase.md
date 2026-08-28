# Life OS — Test Cases

Format: ID | Description | Steps | Expected Result

## Tasks

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-T01 | Create task via quick add with NL date | Type "Call vendor tomorrow 4pm" and confirm | Task created with dueDate=tomorrow, dueTime=16:00 |
| TC-T02 | Complete a non-recurring task | Tap complete on an open task | status=completed, completedAt set, disappears from open smart lists |
| TC-T03 | Complete a recurring task | Complete a daily-recurring task | Current instance completed; a new instance exists for the next scheduled date |
| TC-T04 | Subtask nesting | Add a subtask to a task, then a subtask to that subtask | 2 levels of nesting render correctly; parent's subtask count updates |
| TC-T05 | Bulk complete | Multi-select 3 tasks, bulk complete | All 3 marked completed in one action |
| TC-T06 | Tag filter | Create tag "agency", tag 2 tasks, open tag filter | Only the 2 tagged tasks show |
| TC-T07 | Cascading delete | Delete a task with checklist items, reminders, and an attachment | All child records removed, no orphans left in DB |
| TC-T08 | Overdue smart list | Set a task's dueDate to yesterday, leave open | Task appears in "Overdue" smart list |

## Calendar

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-C01 | Unified month view | Open Calendar month view for a month with tasks, a habit check-in, and an exam | All three item types render on their correct dates |
| TC-C02 | Drag to reschedule | Drag a task from one day to another | Task's dueDate updates to the new day, reflected immediately |
| TC-C03 | Year heatmap density | Complete tasks on 5 different days in a month | Heatmap cells for those days show non-zero activity count |

## Habits

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-H01 | Daily streak increments | Check in on a daily habit 3 days in a row | Current streak = 3 |
| TC-H02 | Streak breaks on miss | Check in day 1, skip day 2, check in day 3 | Current streak resets to 1 on day 3; longest streak remains 1 (from day 1) |
| TC-H03 | Weekly-days frequency | Set habit to Mon/Wed/Fri only, check in on a Tuesday | Tuesday check-in still records, but stats exclude it from "expected" days |

## Focus / Pomodoro

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-F01 | Session linked to task | Start focus session on a task, complete it | `focusSessions` row has correct taskId and durationSec |
| TC-F02 | Daily stats aggregation | Run 2 sessions on different tasks same day | `getDailyStats` returns correct totalSec sum |

## Projects

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-P01 | Create project and link tasks | Create project, create task with that projectId | Task appears in project's Kanban/task list |
| TC-P02 | Delete project unlinks tasks | Delete a project that has linked tasks | Tasks are NOT deleted, but projectId cleared (unlinked) |
| TC-P03 | Milestone toggle | Add milestone, mark done | done=true, reflected in project progress indicator |

## Notes / Ideas

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-N01 | Quick note capture | Drop a note with only text, no other fields | Note saves successfully with just `text` populated |
| TC-N02 | Convert note to task | Convert a note to a task | Task created; note.convertedToTaskId set; note still visible with badge |
| TC-N03 | Convert note to project | Convert a note to a project | Project created; note.convertedToProjectId set |

## Study Management

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-S01 | Create full hierarchy | Create trimester → course → mid exam → final exam → 3 topics | All records created and correctly linked by IDs |
| TC-S02 | Topic linked to multiple exams | Create a topic, link it to both Mid and CT-1 | `examTopics` has 2 rows for that topic, one per exam; topic appears under both exam topic lists |
| TC-S03 | Mark topic studied triggers reviews | Mark a topic studied | Exactly 5 `reviewSchedules` rows created at +1/+3/+7/+14/+30 days from now |
| TC-S04 | Due review surfaces | Fast-forward/mock time to +1 day after marking studied | Topic's +1d review appears in `listDueReviews` |
| TC-S05 | Complete a review doesn't cancel later ones | Complete the +1d review | +1d row done=true; +3d/+7d/+14d/+30d rows remain scheduled independently |
| TC-S06 | Unmark studied clears schedule | Mark a topic studied, then mark unstudied before any review fires | All pending `reviewSchedules` for that topic removed |
| TC-S07 | Course progress calculation | Study 2 of 4 Mid topics | `getCourseProgress.midPct` = 50 |
| TC-S08 | Cascading course delete | Delete a course with exams/topics/examTopics | All descendant records removed |

## Content Management

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-CM01 | Status transition | Move a content item idea → drafting → scheduled → posted | Status updates correctly at each step; scheduled sets scheduledAt |
| TC-CM02 | Scheduled item on calendar | Schedule a content item for a future date | Item appears on unified calendar on that date |

## Auth / Dev vs Production

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-A01 | Dev mode skips login | Run app with `LIFEOS_MODE=dev` | No login screen shown; app boots straight to Today view using dummy user |
| TC-A02 | Production requires auth | Run app with `LIFEOS_MODE=production`, no session | Redirected to `/sign-in`; no data accessible |
| TC-A03 | Production data isolation | Sign in as the real user in production | Only that user's data is ever returned by any query |
| TC-A04 | Dev/prod data isolation | Create data in dev deployment | Data does not appear in production deployment (separate Convex projects) |
| TC-A05 | Dev mode guard on prod deploy | Attempt to build/run with `LIFEOS_MODE=dev` against the prod Convex deployment | Startup assertion in `convex/init.ts` throws and blocks startup |

## Reminders / Notifications

| ID | Description | Steps | Expected Result |
|---|---|---|---|
| TC-R01 | Task reminder fires | Set a reminder 1 minute in the future | Cron picks it up within the next minute, `fired=true`, push notification sent |
| TC-R02 | Review-due notification | Have a review become due | Hourly cron detects it, triggers notification action |