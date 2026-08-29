# Life OS — Design Requirements Document (DRD)

> **Scope:** This document enumerates every screen and every UI component for the **Life OS** web app (Next.js) and the **mobile app** (React Native / Expo — future phase). It is the single source of truth for frontend design and implementation planning.

---

## Table of Contents

1. [Platform Overview](#1-platform-overview)
2. [Web App — Screens](#2-web-app--screens)
3. [Mobile App — Screens](#3-mobile-app--screens)
4. [Shared Components (Design System)](#4-shared-components-design-system)
5. [Web-Only Components](#5-web-only-components)
6. [Mobile-Only Components](#6-mobile-only-components)
7. [Module-Specific Components](#7-module-specific-components)
8. [Screen Type Tags](#8-screen-type-tags)

---

## 1. Platform Overview

| Platform | Framework | Screen Type |
|---|---|---|
| Web App | Next.js + TypeScript + Tailwind CSS | Desktop Only (v1) |
| Mobile App | React Native / Expo | Mobile Only (future phase) |

**Modes:**
- **Dev Mode** — No auth screen. App boots directly into Today view.
- **Production Mode** — Full auth flow before accessing any module.

---

## 2. Web App — Screens

> All web screens are **Desktop Only** in v1.

### 2.1 Auth Screens *(Production Mode Only)*

| # | Screen Name | Route | Description |
|---|---|---|---|
| A-01 | **Sign In** | `/sign-in` | Email/password login. Entry gate for production mode. |
| A-02 | **Sign Up** | `/sign-up` | Account creation screen (if self-registration is enabled). |

---

### 2.2 Global / Shell

| # | Screen Name | Route | Description |
|---|---|---|---|
| S-01 | **App Shell / Root Layout** | `/` | Persistent sidebar + topbar wrapper. All module screens render inside this shell. |
| S-02 | **Today View** *(Home)* | `/today` | Default landing screen. Shows tasks due today, habit check-ins, active focus session, upcoming exams, and content items due today — all in one unified dashboard. |

---

### 2.3 Tasks Module

| # | Screen Name | Route | Description |
|---|---|---|---|
| T-01 | **Inbox / All Tasks** | `/tasks` | Flat list of all tasks across all lists. Default view. |
| T-02 | **Smart List — Today** | `/tasks/today` | Tasks with due date = today. |
| T-03 | **Smart List — Tomorrow** | `/tasks/tomorrow` | Tasks with due date = tomorrow. |
| T-04 | **Smart List — Next 7 Days** | `/tasks/next7days` | Tasks due in the next 7 days. |
| T-05 | **Smart List — Overdue** | `/tasks/overdue` | Tasks past their due date, not completed. |
| T-06 | **Smart List — No Date** | `/tasks/nodate` | Tasks with no due date assigned. |
| T-07 | **Smart List — Completed** | `/tasks/completed` | All completed tasks. |
| T-08 | **List View** | `/tasks/list/[listId]` | Tasks within a specific list. Supports List, Kanban, and Timeline view toggle. |
| T-09 | **Folder View** | `/tasks/folder/[folderId]` | All lists inside a folder, collapsed/expanded. |
| T-10 | **Tag Detail Page** | `/tasks/tag/[tagName]` | All tasks tagged with a specific tag. |
| T-11 | **Task Detail / Edit Panel** | Side panel (or modal) | Full task editor: title, notes, subtasks, checklists, due date/time, recurrence, reminders, priority, tags, attachments, duration, focus time. |
| T-12 | **Custom Filter View** | `/tasks/filter/[filterId]` | Tasks matching a user-saved filter (tag + priority + list + date range). |
| T-13 | **Kanban Board View** | `/tasks/list/[listId]?view=kanban` | Kanban columns for a specific list (toggle from List View). |
| T-14 | **Timeline View** | `/tasks/list/[listId]?view=timeline` | Horizontal timeline showing tasks by date within a list. |

---

### 2.4 Calendar Module

| # | Screen Name | Route | Description |
|---|---|---|---|
| C-01 | **Calendar — Day View** | `/calendar?view=day` | All events for a single day: tasks, habits, exams, milestones, content. |
| C-02 | **Calendar — Week View** | `/calendar?view=week` | 7-column week grid with time slots. |
| C-03 | **Calendar — Month View** | `/calendar?view=month` | Month grid with event dots/chips per day. |
| C-04 | **Calendar — Year View** | `/calendar?view=year` | 12-month mini calendars in a grid for high-level navigation. |
| C-05 | **Year Heatmap View** | `/calendar?view=heatmap` | GitHub-style activity heatmap. Color density = number of completed tasks/habits per day. |

---

### 2.5 Habits Module

| # | Screen Name | Route | Description |
|---|---|---|---|
| H-01 | **Habits List** | `/habits` | All habits with today's check-in status, current streak, and completion indicator. |
| H-02 | **Habit Detail** | `/habits/[habitId]` | Individual habit: full check-in history calendar, streak stats, completion rates (7/30/90 day), and edit form. |
| H-03 | **Add / Edit Habit** | Modal or inline panel | Form: name, frequency (daily / specific weekdays / N times per week), color/icon. |

---

### 2.6 Focus / Pomodoro Module

| # | Screen Name | Route | Description |
|---|---|---|---|
| F-01 | **Focus Dashboard** | `/focus` | Active timer display, session config (work/break durations), task selector, and today's focus summary. |
| F-02 | **Focus History** | `/focus/history` | Log of all past focus sessions. Filterable by date, task, tag, or list. |
| F-03 | **Focus Stats** | `/focus/stats` | Charts: time spent per day/week, time per tag, time per list/project. |

---

### 2.7 Projects Module

| # | Screen Name | Route | Description |
|---|---|---|---|
| P-01 | **Projects List** | `/projects` | All projects grouped by status (Idea / Planning / Active / Paused / Shipped / Archived). |
| P-02 | **Project Detail** | `/projects/[projectId]` | Project header (name, status, description, dates), tabs: Tasks, Milestones, Notes/Log, Kanban. |
| P-03 | **Project Kanban** | `/projects/[projectId]?tab=kanban` | Kanban board scoped to a project: Backlog / In Progress / Review / Done. |
| P-04 | **Project Tasks** | `/projects/[projectId]?tab=tasks` | Task list filtered to this project. Reuses Task List component. |
| P-05 | **Project Milestones** | `/projects/[projectId]?tab=milestones` | List of milestones with dates and completion status. |
| P-06 | **Project Log / Notes** | `/projects/[projectId]?tab=log` | Free-text notes/log entries for the project, in reverse chronological order. |
| P-07 | **Add / Edit Project** | Modal or side panel | Form: name, description, status, start date, target date. |

---

### 2.8 Notes / Ideas Module

| # | Screen Name | Route | Description |
|---|---|---|---|
| N-01 | **Notes Inbox** | `/notes` | All notes in a flat list, sorted by creation date. Searchable. Shows status badges (Converted to Task / Converted to Project). |
| N-02 | **Note Detail / Editor** | `/notes/[noteId]` | Full note editor: text body, tags, linked project, action buttons (Convert to Task / Convert to Project). |
| N-03 | **Add Note (Quick Capture)** | Modal (global shortcut) | Minimal form — just a text field. Zero friction. Optionally add tags. |

---

### 2.9 Study Management Module

| # | Screen Name | Route | Description |
|---|---|---|---|
| ST-01 | **Study Home / Due for Review** | `/study` | Dashboard: list of all topics with a spaced-repetition review due today or overdue. |
| ST-02 | **Trimesters List** | `/study/trimesters` | All trimesters (active, archived). |
| ST-03 | **Trimester Detail** | `/study/trimesters/[trimesterId]` | All courses inside a trimester, with progress bars per course. |
| ST-04 | **Course Detail** | `/study/trimesters/[trimesterId]/courses/[courseId]` | Mid Exam topics, Final Exam topics, and all CTs — each with progress %. Allows adding/editing topics. |
| ST-05 | **Topic Detail / Review Panel** | Side panel | Topic info: name, which exams it belongs to, studied status, review schedule (next review dates). Mark studied / reset buttons. |
| ST-06 | **Add / Edit Trimester** | Modal | Name, start date, end date. |
| ST-07 | **Add / Edit Course** | Modal | Course code, course name, credit hours, mid exam date, final exam date. |
| ST-08 | **Add / Edit CT** | Modal | CT name/number, date, topic list. |
| ST-09 | **Add / Edit Topic** | Modal | Topic name, link to Mid / Final (checkboxes). |
| ST-10 | **Review History** | `/study/reviews` | Full log of past review completions per topic. |

---

### 2.10 Content Management Module

| # | Screen Name | Route | Description |
|---|---|---|---|
| CM-01 | **Content Dashboard** | `/content` | All content items across accounts, grouped by status (Idea / Drafting / Scheduled / Posted). |
| CM-02 | **Social Accounts Manager** | `/content/accounts` | List of configured social accounts (platform, handle, purpose). Add/edit/delete accounts. |
| CM-03 | **Content Item Detail / Editor** | `/content/[contentId]` | Full content editor: platform, account, status, scheduled date, body/caption draft, notes. |
| CM-04 | **Content Calendar View** | `/content/calendar` | Calendar scoped to content items only. Planned posts shown on their scheduled dates. |
| CM-05 | **Add / Edit Content Item** | Modal or side panel | Form: platform, account, title/caption, status, scheduled date. |

---

### 2.11 Settings

| # | Screen Name | Route | Description |
|---|---|---|---|
| SE-01 | **General Settings** | `/settings` | App preferences: date/time format, week start day, default reminder timing. |
| SE-02 | **Pomodoro Settings** | `/settings/pomodoro` | Work interval, short break, long break, cycles before long break. |
| SE-03 | **Notification Settings** | `/settings/notifications` | Browser push subscription toggle, reminder defaults. |
| SE-04 | **Tags Manager** | `/settings/tags` | View, rename, merge, or delete tags. |
| SE-05 | **Lists & Folders Manager** | `/settings/lists` | Create, rename, reorder, or delete lists and folders. |
| SE-06 | **Account / Auth Settings** | `/settings/account` | Change email / password (production mode only). |

---

## 3. Mobile App — Screens

> All mobile screens are **Mobile Only**. Offline-first is a requirement for mobile.
> The mobile app consumes the same Convex backend as the web app.

### 3.1 Auth Screens

| # | Screen Name | Description |
|---|---|---|
| MA-01 | **Splash / Onboarding** | App logo, short value-prop slides, Get Started CTA. |
| MA-02 | **Sign In** | Email/password login screen. |
| MA-03 | **Sign Up** | Account creation (if applicable). |

---

### 3.2 Global / Shell

| # | Screen Name | Description |
|---|---|---|
| MS-01 | **Bottom Navigation** | Persistent tab bar: Today, Tasks, Calendar, Habits, More. |
| MS-02 | **Today Screen** *(Home Tab)* | Same as web Today View — today's tasks, habits, focus session status, upcoming reviews. |
| MS-03 | **"More" / Drawer** | Access to: Projects, Notes, Study, Content, Focus, Settings. |

---

### 3.3 Tasks Module (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MT-01 | **Tasks List Screen** | Lists overview — folders + lists sidebar/drawer, task list on the right (or stacked on mobile). |
| MT-02 | **Smart Lists Screen** | Today / Tomorrow / Next 7 Days / Overdue / No Date / Completed. |
| MT-03 | **Task Detail Screen** | Full-screen task editor (same fields as web: subtasks, checklists, reminders, recurrence, attachments). |
| MT-04 | **Quick Add Task** | Bottom sheet: fast text input with NLP parsing. Minimal UI. |
| MT-05 | **Tag Tasks Screen** | All tasks with a given tag. |
| MT-06 | **Kanban Board Screen** | Horizontal scroll kanban columns. |

---

### 3.4 Calendar Module (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MC-01 | **Calendar Screen** | Month strip + day detail below. Toggle Day / Week / Month. |
| MC-02 | **Heatmap Screen** | Year heatmap view for activity overview. |

---

### 3.5 Habits Module (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MH-01 | **Habits Screen** | List of habits with today's check-in toggle, streak badge. |
| MH-02 | **Habit Detail Screen** | Full-screen: check-in history calendar, streak, stats, edit option. |
| MH-03 | **Add / Edit Habit Bottom Sheet** | Minimal form as a bottom sheet. |

---

### 3.6 Focus / Pomodoro Module (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MF-01 | **Focus Screen** | Full-screen timer: work/break ring, task picker, session controls. |
| MF-02 | **Focus History Screen** | Past sessions log. |
| MF-03 | **Focus Stats Screen** | Charts: time per day, per tag. |

---

### 3.7 Projects Module (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MP-01 | **Projects List Screen** | All projects by status. |
| MP-02 | **Project Detail Screen** | Tabs: Tasks, Milestones, Log, Kanban. |
| MP-03 | **Project Kanban Screen** | Horizontal scroll kanban. |

---

### 3.8 Notes / Ideas Module (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MN-01 | **Notes List Screen** | Searchable list of all notes. |
| MN-02 | **Note Detail Screen** | Full-screen note editor. |
| MN-03 | **Quick Capture Bottom Sheet** | Single text field, global FAB trigger. Minimal friction. |

---

### 3.9 Study Management Module (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MST-01 | **Study Home Screen** | Due for Review list. |
| MST-02 | **Trimesters Screen** | List of all trimesters. |
| MST-03 | **Trimester Detail Screen** | Courses list with progress. |
| MST-04 | **Course Detail Screen** | Mid, Final, CTs — each with topic lists and progress bars. |
| MST-05 | **Topic Detail Bottom Sheet** | Topic info, exam links, study status, review schedule. |

---

### 3.10 Content Management Module (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MCM-01 | **Content List Screen** | All content items by status. |
| MCM-02 | **Content Calendar Screen** | Mini calendar with content items. |
| MCM-03 | **Content Item Detail Screen** | Full editor: platform, account, caption, status, scheduled date. |

---

### 3.11 Settings (Mobile)

| # | Screen Name | Description |
|---|---|---|
| MSE-01 | **Settings Screen** | General, Pomodoro, Notifications, Tags, Account. |
| MSE-02 | **Notification Settings Screen** | Push notification preferences. |
| MSE-03 | **Pomodoro Settings Screen** | Timer durations config. |

---

## 4. Shared Components (Design System)

> These components exist in both web and mobile (or have an equivalent counterpart). They form the core design system.

### 4.1 Layout & Shell Components

| Component | Description |
|---|---|
| `AppShell` | Root wrapper: sidebar (web) or bottom tab bar (mobile) + content area. |
| `Sidebar` | *(Web only)* Collapsible left sidebar with module navigation, lists tree, and quick add button. |
| `TopBar` | Page title, breadcrumbs, view toggle buttons, and contextual action buttons. |
| `BottomTabBar` | *(Mobile only)* Persistent 5-tab navigation bar. |
| `PageContainer` | Constrains content width, handles padding, provides scroll context. |
| `SectionHeader` | Section label + optional count badge + optional action button (e.g., "Add"). |

---

### 4.2 Navigation Components

| Component | Description |
|---|---|
| `NavItem` | Single navigation link with icon, label, and active state. |
| `NavGroup` | Collapsible group of `NavItem`s (e.g., folder containing lists). |
| `Breadcrumb` | Hierarchical path display (e.g., Trimester > Course > CT). |
| `TabBar` | Horizontal tab switcher (e.g., Day / Week / Month / Year on Calendar). |
| `ViewToggle` | Icon-button group to switch between views (List / Kanban / Timeline). |
| `ContextMenu` | Right-click (web) / long-press (mobile) contextual action menu. |

---

### 4.3 Form & Input Components

| Component | Description |
|---|---|
| `TextInput` | Single-line text field with label, placeholder, error state. |
| `TextArea` | Multi-line text input for notes and descriptions. |
| `RichTextEditor` | Block-style editor (for Note body and Project log entries). |
| `DatePicker` | Calendar-based date selector. |
| `TimePicker` | Time wheel / input for setting due times. |
| `DateTimePicker` / `TaskDatePickerDialog` | TickTick-style exact date & time picker dialog with Date/Duration segmented tabs, quick preset icons (Today ☀️, Tomorrow 🌅, +7 📅, Evening 🌙), `< ○ >` month navigation, single-letter 7-day grid, and Time/Reminder/Repeat sub-menu rows with Clear & OK actions. |
| `RecurrencePicker` | Rule builder: daily / weekly / monthly / custom interval / after-completion. |
| `ReminderPicker` | Add multiple reminders per task (relative: N minutes/hours/days before). |
| `PrioritySelector` | 4-option toggle with Flag icons: High (rose), Medium (amber), Low (blue), None (neutral). |
| `TagInput` | Multi-tag input with autocomplete from existing tags. |
| `DurationInput` | Numeric input with unit selector (minutes/hours) for task duration estimate. |
| `SelectDropdown` | Standard select component with search support. |
| `CheckboxInput` | Styled checkbox for standalone use. |
| `Toggle` | Binary on/off switch. |
| `ColorPicker` | Swatch grid for picking a color (used in habits, lists). |
| `IconPicker` | Emoji/icon selector grid (for habits, lists). |
| `SearchInput` | Search field with clear button and debounced input. |
| `NLPTaskInput` | TickTick-style integrated task input bar with inline text field (`+ Add task`), quick date pill trigger connecting to `TaskDatePickerDialog`, and 3-dot options menu trigger for priority flags, reminders, and tags. |
| `FileUpload` | Drag-and-drop (web) / file picker (mobile) for task attachments. |

---

### 4.4 Data Display Components

| Component | Description |
|---|---|
| `TaskItem` | Single task row: interactive square checkbox with priority-colored border, title with completion strike-through, list badge, tag chips, calendar due date chip, and options trigger. |
| `TaskItemCompact` | Condensed task row for calendar and summary views. |
| `HabitItem` | Habit row with check-in toggle, streak badge, frequency label. |
| `ProjectCard` | Project summary card: name, status badge, target date, task count. |
| `NoteCard` | Note preview card: text truncated, tags, creation date, conversion badge. |
| `ContentItemCard` | Content item card: platform icon, account, status badge, scheduled date. |
| `MilestoneItem` | Milestone row: title, date, completion checkbox. |
| `TopicItem` | Study topic row: name, exam links, studied status badge, next review date. |
| `ReviewItem` | Due-for-review row: topic name, course, days overdue, Mark Done button. |
| `FocusSessionItem` | Focus session log row: task name, duration, date. |
| `TagBadge` | Small pill showing a tag name with optional color. |
| `PriorityBadge` | Colored flag icon indicating priority level (High: rose, Medium: amber, Low: blue, None: muted). |
| `StatusBadge` | Generic status indicator (Idea / Active / Shipped / Posted, etc.). |
| `StreakBadge` | Flame icon + current streak count (for habits). |
| `ProgressBar` | Horizontal fill bar with percentage label (for study progress). |
| `ProgressRing` | Circular progress indicator (for focus timer and study summary). |
| `EmptyState` | Illustrated empty state with title, description, and optional CTA. |
| `ErrorState` | Error display with message and retry action. |
| `LoadingState` | Skeleton loaders and spinner for async content. |

---

### 4.5 Calendar & Time Components

| Component | Description |
|---|---|
| `CalendarGrid` | Full month/week/day grid that renders unified events. |
| `CalendarDayCell` | Single day cell: date number + event dots/chips. |
| `CalendarEventChip` | Small colored chip for an event on the calendar grid. |
| `ScheduleTimelineCard` | Time-blocked schedule card supporting tasks (interactive checkbox + strike-through) and events (category icon), default neutral card background with optional ultra-low opacity color tints (`emerald`, `purple`, `sky`, `amber`, `rose`, `indigo`), title, time range, subtitle, location with map pin, subtask bullet list, category pill badge, and file attachment chip. |
| `HeatmapGrid` | GitHub-style contribution heatmap grid (year view). |
| `HabitCheckinCalendar` | Per-habit check-in history shown as a monthly calendar. |
| `TimelineBar` | Horizontal gantt-style bar for the Timeline task view. |
| `WeekStrip` | Horizontal 7-day strip used in mobile calendar for quick navigation. |

---

### 4.6 Kanban Components

| Component | Description |
|---|---|
| `KanbanBoard` | Container for the kanban column layout (horizontal scroll on mobile). |
| `KanbanColumn` | A single status column: header + task card list + add-task button. |
| `KanbanCard` | Draggable task card inside a kanban column. |

---

### 4.7 Focus / Timer Components

| Component | Description |
|---|---|
| `FocusTimer` | Countdown ring + time display + work/break label. |
| `FocusControls` | Start / Pause / Stop / Skip buttons for the timer. |
| `FocusTaskSelector` | Dropdown / sheet to pick which task the session is attached to. |
| `FocusSessionSummary` | End-of-session card: total focus time, task, and quick complete option. |

---

### 4.8 Feedback & Overlay Components

| Component | Description |
|---|---|
| `Modal` | Centered overlay dialog with header, body, and footer actions. |
| `BottomSheet` | *(Mobile)* Slide-up panel for forms and pickers. |
| `SidePanel` | *(Web)* Right-side slide-in panel for task/note/topic detail. |
| `Toast` | Non-blocking notification: success, error, info variants. |
| `ConfirmDialog` | Destructive-action confirmation with cancel/confirm buttons. |
| `Tooltip` | Hover (web) / long-press (mobile) label for icon buttons. |
| `Popover` | Floating contextual panel (e.g., date picker anchor, filter builder). |
| `Dropdown` | Floating menu anchored to a trigger element. |

---

### 4.9 Action Components

| Component | Description |
|---|---|
| `Button` | Primary / Secondary / Ghost / Destructive variants with loading state. |
| `IconButton` | Square button with only an icon, with tooltip. |
| `FAB` | *(Mobile)* Floating Action Button — global quick add trigger. |
| `QuickAddButton` | *(Web sidebar)* Prominent "+ Add Task" or global quick add button. |
| `BulkActionBar` | Appears when tasks are multi-selected: complete / delete / move / tag actions. |
| `SortControl` | Sort button with dropdown: by due date / priority / creation date / manual. |
| `FilterControl` | Filter button with popover: filter by tag / priority / list / date range. |

---

## 5. Web-Only Components

| Component | Description |
|---|---|
| `SidebarListTree` | Nested tree of Folders > Lists with drag-to-reorder. |
| `SidebarSmartLists` | Pinned smart list links (Today, Tomorrow, Next 7, Overdue, etc.) in sidebar. |
| `SidebarSection` | Collapsible section header inside the sidebar (e.g., "LISTS", "PROJECTS"). |
| `DragDropProvider` | Context provider wrapping the app for @dnd-kit or similar drag support. |
| `ResizablePanel` | Adjustable split-pane layout for list + detail side-by-side. |
| `CommandPalette` | Cmd+K / Ctrl+K search bar: find tasks, notes, projects, navigate screens. |
| `KeyboardShortcutHint` | Small kbd pill showing keyboard shortcut hints in tooltips and empty states. |
| `AppBreadcrumb` | Top-of-page path navigator reflecting current module + sub-page. |
| `NLPPreviewBar` | Parses the typed quick-add text in real time and shows extracted fields (date, time, tag) below the input. |

---

## 6. Mobile-Only Components

| Component | Description |
|---|---|
| `SwipeableTaskRow` | Task item with left/right swipe gestures (swipe right = complete, swipe left = delete/reschedule). |
| `HapticFeedbackWrapper` | Provides haptic feedback triggers on check-in, task complete, timer end. |
| `OfflineBanner` | Banner shown at the top when the device is offline (offline-first indicator). |
| `PullToRefresh` | Pull-down gesture to force-sync data. |
| `StickyDateHeader` | Floating date group header that sticks to the top as the list scrolls. |
| `BottomSheetHandle` | Drag handle bar at the top of every bottom sheet. |
| `GestureDetector` | Unified wrapper for swipe, tap, long-press gestures across list items. |

---

## 7. Module-Specific Components

### 7.1 Tasks Module

| Component | Description |
|---|---|
| `TaskDetailPanel` | Full task editor: all fields + subtask list + checklist + attachment gallery. |
| `SubtaskList` | Nested subtask items (min 2 levels deep) with add/complete/delete controls. |
| `ChecklistItem` | Individual checklist row inside a task (not a subtask — flat list of checklist steps). |
| `TaskRecurrenceLabel` | Human-readable recurrence summary ("Every weekday", "Monthly on the 1st"). |
| `TaskReminderList` | List of set reminders for a task with add/remove controls. |
| `AttachmentGallery` | Grid of file thumbnails for task attachments with download/delete. |
| `FocusTimeLabel` | Cumulative focus time logged against a task ("3h 20m focused"). |
| `SmartListHeader` | Dynamic header for smart lists showing count + contextual description. |
| `ListHeader` | Custom list header: list color/icon, name, task count, view toggle. |
| `FolderAccordion` | Expandable/collapsible folder item in the sidebar tree. |

---

### 7.2 Calendar Module

| Component | Description |
|---|---|
| `UnifiedEventRenderer` | Renders different event types (task / habit / exam / milestone / content) with distinct colors and icons on the calendar. |
| `CalendarEventDetail` | Popover/panel showing event details on click (opens the relevant detail panel). |
| `CalendarNavBar` | Previous / Next arrows + "Today" button + date range label for the calendar header. |
| `YearCalendarGrid` | 12 mini monthly calendars in a 3x4 or 4x3 grid. |
| `DayTimelineSlots` | Vertical daily schedule timeline with left-hand hour markers (`07:00`, `08:00`, ...), guideline tracks, and schedule cards (`ScheduleTimelineCard`). |
| `ScheduleTimelineCard` | Time-blocked schedule card supporting tasks (with checkbox) vs events (with icon), default neutral card background with optional ultra-low opacity color themes, location, subtasks, tags, and attachment chips. |

---

### 7.3 Habits Module

| Component | Description |
|---|---|
| `HabitCheckinButton` | Large tap/click target to mark a habit done for today. Animates on completion. |
| `HabitStreakDisplay` | Flame icon + "X day streak" + longest streak stat. |
| `HabitFrequencyLabel` | Human-readable frequency ("Daily", "Mon / Wed / Fri", "3x per week"). |
| `HabitCompletionStats` | Rate display for 7-day, 30-day, 90-day windows as bar or number. |
| `HabitCheckinHistoryCalendar` | Monthly calendar grid with colored dots per check-in day. |

---

### 7.4 Focus / Pomodoro Module

| Component | Description |
|---|---|
| `PomodoroRing` | Animated SVG/canvas ring showing time remaining in the current interval. |
| `SessionTypeLabel` | "Work" or "Short Break" or "Long Break" indicator above the timer. |
| `FocusStatsChart` | Bar/line chart: daily/weekly focus hours. |
| `FocusTagBreakdown` | Horizontal stacked bar: focus time split by tag/list. |
| `SessionHistoryList` | Chronological list of past sessions: task, duration, date. |

---

### 7.5 Projects Module

| Component | Description |
|---|---|
| `ProjectStatusSelector` | Segmented control or dropdown: Idea / Planning / Active / Paused / Shipped / Archived. |
| `ProjectDateRange` | Start date + target date display with optional edit. |
| `MilestoneList` | Ordered list of milestones with dates, completion toggle, and add button. |
| `ProjectLogEntry` | Single log entry: timestamp, text body, edit/delete controls. |
| `ProjectTasksTab` | Embedded TaskList component filtered to the current project. |
| `ProjectKanbanTab` | Embedded KanbanBoard filtered to the current project. |

---

### 7.6 Notes / Ideas Module

| Component | Description |
|---|---|
| `NoteEditor` | Full rich-text body editor for note content. |
| `NoteActionBar` | Bar with: Convert to Task, Convert to Project, Link to Project, Delete. |
| `ConversionBadge` | "To Task" or "To Project" badge with a link to the converted item. |
| `QuickCaptureModal` | Minimal modal with single text area, auto-focus, and submit on Enter. |
| `LinkedProjectChip` | Chip showing the linked project name, clickable to navigate. |

---

### 7.7 Study Management Module

| Component | Description |
|---|---|
| `TrimesterCard` | Card: trimester name, date range, active/archived badge, course count. |
| `CourseCard` | Card: course code, name, credits, mid/final dates, progress summary. |
| `ExamTopicList` | Ordered list of topics for a Mid or Final exam with studied/not-studied status. |
| `CTList` | List of Class Tests for a course with date, topic count, and expand toggle. |
| `CTTopicList` | Topics inside a CT with links to their Mid/Final counterparts. |
| `TopicRow` | Single topic: name, exam-link badges (Mid / Final / CT), studied toggle, next review date. |
| `SpacedRepetitionSchedule` | Visual ladder of review intervals: 1d / 3d / 7d / 14d / 30d with each interval's status (pending / done / overdue). |
| `DueReviewList` | Filtered list of ReviewItem components due today or overdue. |
| `ReviewDoneButton` | Single large action button to mark a review as complete. |
| `StudyProgressBar` | Course-level % bars: "Mid: 7/10 studied", "Final: 4/10 studied", "CTs: 12/20 studied". |

---

### 7.8 Content Management Module

| Component | Description |
|---|---|
| `ContentStatusColumn` | Kanban-style column for Idea / Drafting / Scheduled / Posted. |
| `PlatformIcon` | Icon for a social platform (Instagram, X/Twitter, LinkedIn, YouTube, etc.). |
| `AccountSelector` | Dropdown to select which social account the content item is for. |
| `ContentCaptionEditor` | Text editor for writing captions/scripts with character count. |
| `ScheduledDateDisplay` | Date + time display for a scheduled post, editable inline. |
| `ContentStatusStepper` | Step-through component: Idea > Drafting > Scheduled > Posted. |
| `SocialAccountCard` | Account management card: platform icon, handle, purpose label, edit/delete actions. |

---

## 8. Screen Type Tags

Every screen in this document is tagged with one of:

| Tag | Meaning |
|---|---|
| **Desktop Only** | Web app screens — no mobile layout required in v1. |
| **Mobile Only** | Mobile app screens — not present in web. |
| **Any Screen (Responsive)** | Not applicable in v1 (web is desktop-only; mobile is its own app). |

> **Note:** The web app in v1 is desktop-only. The mobile app is a separate future-phase React Native / Expo application targeting mobile only. Responsive web layout is not required unless explicitly scoped into a future phase.

---

*Last updated: 2026-08-27 | Author: Shetu | Document type: Design Requirements Document (DRD)*
