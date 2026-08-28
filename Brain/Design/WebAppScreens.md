# Life OS — Web App Screens & UI Component Specification

> **Document Purpose:** Detailed UX/UI design specification for every web application screen and component in **Life OS**, built using Next.js, TypeScript, and Tailwind CSS.
> **Design Language:** Modern Dark Glassmorphic Interface (anchored by deep dark tones `#000000`/`#060B19`, glass surfaces with high-density borders, subtle glow accents `#3C78AA` & `#C2A633`, DM Sans typography, and micro-interactions).
> **Methodology:** Generated following UX Research & UI Design principles (cognitive load optimization, visual hierarchy, spatial consistency, clear affordances, and keyboard-first accessibility).

---

## Table of Contents

1. [UX Design System & Layout Foundations](#1-ux-design-system--layout-foundations)
2. [Global Layout & Shell UI Specification](#2-global-layout--shell-ui-specification)
3. [Module 1: Authentication & Entry Flow](#module-1-authentication--entry-flow)
4. [Module 2: Today View (Home Dashboard)](#module-2-today-view-home-dashboard)
5. [Module 3: Tasks Management Module](#module-3-tasks-management-module)
6. [Module 4: Unified Calendar Module](#module-4-unified-calendar-module)
7. [Module 5: Habits Tracking Module](#module-5-habits-tracking-module)
8. [Module 6: Focus & Pomodoro Module](#module-6-focus--pomodoro-module)
9. [Module 7: Project Management Module](#module-7-project-management-module)
10. [Module 8: Notes & Quick Ideas Module](#module-8-notes--quick-ideas-module)
11. [Module 9: Academic Study & Spaced Repetition Module](#module-9-academic-study--spaced-repetition-module)
12. [Module 10: Content Management Module](#module-10-content-management-module)
13. [Module 11: Settings & System Preferences](#module-11-settings--system-preferences)
14. [UX Component UI & Interaction State Matrix](#14-ux-component-ui--interaction-state-matrix)

---

## 1. UX Design System & Layout Foundations

### 1.1 Color Palette & Tokens
- **Background Base (`#000000`):** Ultra-dark obsidian background field with WebGL ambient noise/pulse.
- **Surface Elevation 1 (`#0A141C` / 25% opacity glass):** Container cards, panels, list items with `backdrop-blur-md` and `border: 1px solid rgba(255, 255, 255, 0.1)`.
- **Surface Elevation 2 (`#060B19` / 45% opacity glass):** Floating popovers, modals, side panels, hover states.
- **Primary Accent (`#3C78AA` / `#060B19`):** Interactive highlights, active navigation indicators, primary CTA buttons.
- **Accent Highlight (`#C2A633`):** Priority markers, streak badges, due review alerts, exam countdown tags.
- **Priority Colors:**
  - *High Priority:* Crimson Glow (`#EF4444`)
  - *Medium Priority:* Amber Warmth (`#F59E0B`)
  - *Low Priority:* Cyan Spark (`#06B6D4`)
  - *None / Normal:* Muted Slate (`#64748B`)

### 1.2 Layout Grid & Geometry
- **Grid Unit:** 4px baseline cadence.
- **Card Radii:** `12px` (sub-elements, pills), `16px` (standard card containers), `24px` (outer modal/panel shells).
- **Layout Structure:** Fixed 240px Left Navigation Sidebar + Flexible Canvas Content Area + Optional 380px Right Utility Panel (Task/Topic/Note details).

---

## 2. Global Layout & Shell UI Specification

### S-01: App Shell / Root Layout (`/`)
- **UX Goal:** Provide instantaneous, low-friction navigation across all productivity modules while maintaining continuous awareness of global status (active focus timer, due review count, search).
- **Layout Blueprint:**
  - **Left Sidebar (240px, fixed):**
    - *Top Brand Header:* Life OS logo mark + mode indicator pill (`DEV MODE` in emerald green or `PROD` in muted cyan).
    - *Global Quick Add Button:* Full-width button `+ Quick Task (Q)` with keyboard shortcut badge.
    - *Primary Navigation Stack:* Icons + Labels with item counts for Today, Tasks, Calendar, Habits, Focus, Projects, Notes, Study, Content.
    - *Smart Lists Tree:* Collapsible section (`Smart Lists`) containing Today, Tomorrow, Next 7 Days, Overdue, No Date, Completed.
    - *User Custom Lists & Folders Tree:* Drag-and-drop list hierarchy (`SidebarListTree`) with color swatches and task count badges.
    - *Bottom User Profile Bar:* Avatar, user email/name, settings icon, sign-out button (Prod Mode).
  - **Top Navigation Bar (60px height):**
    - *Left:* Sidebar Toggle button (`Cmd+\`), Breadcrumbs (`AppBreadcrumb`), Page Title (`h1` with uppercase DM Sans typography).
    - *Center:* Global Command Palette Trigger `Search or type a command... (Cmd+K)`.
    - *Right:* Active Pomodoro Mini Bar (live countdown widget if active), Quick Note Capture icon (`N`), Web Push Notification Bell badge.
  - **Main Viewport Canvas:** Scrollable area hosting the active module view.
  - **Right Utility Side Panel (380px, slide-over):** Dynamic panel that slides in smoothly when a Task, Topic, or Note is selected for inspection.

---

## Module 1: Authentication & Entry Flow

### A-01: Sign In Screen (`/sign-in`) *(Production Mode Only)*
- **UX Goal:** Provide a secure, sleek entry point with high visual polish using dark glassmorphism.
- **Layout & Structure:** Centered 440px glass card floating over WebGL ambient background grid.
- **Components & UI:**
  - `LogoHeader`: Life OS brand mark with subtle cyan glow effect.
  - `TextInput (Email)`: Floating label input with email validation state.
  - `TextInput (Password)`: Keyhole icon, password toggle visibility button.
  - `Button (Primary)`: "Sign In to Life OS" full-width glass pill button with hover brightness pulse.
  - `ErrorMessageBanner`: Aniline red alert bar if auth fails.
- **Dev Mode Behavior:** Bypassed completely; direct route redirect to `/today`.

---

## Module 2: Today View (Home Dashboard)

### S-02: Today View (`/today`)
- **UX Goal:** Give Shetu a single 360-degree cockpit of their entire day — combining urgent tasks, habit check-ins, active focus status, upcoming study reviews, and scheduled content.
- **Layout Blueprint:** 3-column asymmetric responsive grid.
  - **Column 1: Day Priorities & Tasks (Width: 50%):**
    - *Section Header:* "Today's Agenda" + date badge + completion meter.
    - `NLPTaskInput`: Inline task creation input box with natural language parsing preview bar.
    - `TaskList (Today)`: Interactive task rows grouped by Priority (High → Low). Checkbox click triggers confetti spark and instant streak update.
  - **Column 2: Habits & Study Reviews (Width: 28%):**
    - `HabitCheckinWidget`: Compact grid of active habits with quick circular check-in buttons and current streak count (`StreakBadge`).
    - `DueReviewWidget`: Header "Spaced Repetition Due (3)" + list of `ReviewItem` cards with quick "Mark Studied" CTA.
  - **Column 3: Focus & Calendar Widget (Width: 22%):**
    - `MiniFocusWidget`: Displays active/last Pomodoro timer, target task, and "Start Session" button.
    - `TodayCalendarAgenda`: Vertical timeline of scheduled events, exam dates, and content posts for the current day.

---

## Module 3: Tasks Management Module

### T-01 to T-07: Task List & Smart List Views (`/tasks/*`)
- **UX Goal:** Complete TickTick feature parity — fast scanning, multi-attribute filtering, drag-and-drop sorting, and instant task completion.
- **Layout Blueprint:** Header bar (Title + View Switcher + Filter/Sort Controls) + Main Task Canvas.
- **UI Components:**
  - `ViewToggle`: Toggle group for `List View`, `Kanban Board`, and `Timeline View`.
  - `FilterControl`: Popover to filter tasks by Tag, Priority, Folder/List, and Due Date range.
  - `SortControl`: Dropdown for sorting by Due Date, Priority, Title, or Manual Order.
  - `TaskItem`:
    - Custom colored priority checkbox (Crimson/Amber/Cyan/Slate).
    - Task title with inline markdown support.
    - Subtask progress indicator `3/5`.
    - Due Date & Due Time chip (Red text if overdue).
    - Tag pills (`#agency`, `#study`).
    - List label swatch.
    - Right actions: Focus icon, edit drawer trigger, delete button.
  - `BulkActionBar`: Bottom floating bar appearing when multiple tasks are selected (Multi-select checkbox). Actions: *Complete All*, *Change Due Date*, *Add Tag*, *Move List*, *Delete*.

### T-11: Task Detail Side Panel (`SidePanel`)
- **UX Goal:** In-depth task configuration without losing navigation context in the main list.
- **Layout & Components:**
  - *Header:* Complete checkbox, priority selector dropdown, close button (`Esc`).
  - *Title & Note:* Large auto-expanding textarea for title, rich text block editor for notes.
  - *Attributes Matrix:*
    - `DateTimePicker`: Set Due Date, Due Time, and All-Day toggle.
    - `RecurrencePicker`: Recurrence rules ("Every weekday", "Every 3 days", "After completion").
    - `ReminderPicker`: Relative reminders ("15 min before", "1 day before").
    - `DurationInput`: Estimated duration input (`45 min`).
    - `FocusTimeLabel`: Time spent badge ("Focus time logged: 1h 30m").
  - *Subtask Manager (`SubtaskList`):* Nested checklist items (2 levels deep) with drag handles and completion progress bar.
  - *Checklist (`ChecklistItem`):* Simple flat checklist items.
  - *Attachment Section (`AttachmentGallery`):* Dropzone for images/PDFs, thumbnail previews with signed URL download.

### T-13: Kanban Board View (`/tasks/list/[listId]?view=kanban`)
- **UX Goal:** Visual workflow management for project lists.
- **UI Structure:** Horizontal columns (`KanbanColumn`) with headers (e.g., *To Do*, *In Progress*, *Waiting*, *Done*). Draggable `KanbanCard` items with smooth placement animations.

---

## Module 4: Unified Calendar Module

### C-01 to C-04: Day, Week, Month, Year Views (`/calendar?view=*`)
- **UX Goal:** Synthesize Tasks, Habits, Study Exams, Project Milestones, and Content Posts into one clean, interactive schedule.
- **UI Components:**
  - `CalendarNavBar`: Navigation arrows (`< Today >`), View Switcher tabs (Day, Week, Month, Year, Heatmap).
  - `UnifiedEventRenderer`: Custom colored event chips per domain:
    - *Tasks:* Solid pill with priority color border.
    - *Habits:* Circular dot with habit color swatch.
    - *Exams:* Golden amber banner (`#C2A633`) with graduation cap icon.
    - *Project Milestones:* Purple diamond chip.
    - *Content Posts:* Platform-colored chip (e.g., Instagram pink, Twitter cyan).
  - `CalendarGrid`: Drag-and-drop task rescheduling directly onto date cells. Click on any date opens `QuickAddModal` anchored to that date.

### C-05: Year Heatmap View (`/calendar?view=heatmap`)
- **UX Goal:** Provide visual motivation through habit/task completion density across the entire year (TickTick/GitHub style).
- **UI Structure:** 52-week horizontal grid of square cells. Color gradient shifts from dark glass `#0A141C` (0 actions) to vibrant cyan `#3C78AA` (10+ completed actions per day). Hover tooltip shows exact completed breakdown.

---

## Module 5: Habits Tracking Module

### H-01 & H-02: Habits List & Detail View (`/habits`, `/habits/[habitId]`)
- **UX Goal:** Build consistency through clear habit frequency visualization and streak retention mechanics.
- **UI Components:**
  - `HabitItem`:
    - Habit icon/emoji + habit name.
    - Frequency badge ("Daily", "Mon, Wed, Fri").
    - Interactive `HabitCheckinButton`: Circular progress fill ring that turns emerald on click.
    - `StreakBadge`: Fire icon + current streak count (`🔥 14 days`).
  - `HabitDetail`:
    - `HabitCheckinHistoryCalendar`: Monthly grid view highlighting checked-in days.
    - `HabitCompletionStats`: Stat cards for 7-day, 30-day, and 90-day completion rates.

---

## Module 6: Focus & Pomodoro Module

### F-01: Focus Dashboard (`/focus`)
- **UX Goal:** Deep work execution center with distraction-free timer and task duration tracking.
- **Layout Blueprint:** Centered focus display with task selector and session statistics footer.
- **UI Components:**
  - `FocusTimer`: Circular SVG progress ring (`PomodoroRing`) with digital countdown timer in DM Sans font (`25:00`).
  - `FocusTaskSelector`: Dropdown to attach session to a specific task from Today's list.
  - `FocusControls`: Glass buttons for *Start Session*, *Pause*, *Stop*, and *Skip Break*.
  - `SessionTypeLabel`: Segmented pill badge: `Work (25m)` | `Short Break (5m)` | `Long Break (15m)`.

---

## Module 7: Project Management Module

### P-01 & P-02: Projects List & Project Detail (`/projects`, `/projects/[projectId]`)
- **UX Goal:** Bridge raw product ideas into structured execution phases (Idea → Planning → Active → Shipped).
- **UI Components:**
  - `ProjectsList`: Card grid grouped by Status headers.
  - `ProjectCard`: Shows project name, status badge, target date countdown, task progress bar, and linked notes count.
  - `ProjectDetailHeader`: Title, status selector dropdown, start/target date range picker, description area.
  - `ProjectTabs`: Navigation tabs for *Tasks*, *Kanban*, *Milestones*, *Log / Notes*.
  - `MilestoneList`: Ordered checklist of project milestones with target dates and completion status.
  - `ProjectLogEntry`: Reverse-chronological timeline of project updates with rich text content.

---

## Module 8: Notes & Quick Ideas Module

### N-01 to N-03: Notes Inbox & Quick Capture (`/notes`, `/notes/[noteId]`)
- **UX Goal:** Lightning-fast idea capture with frictionless conversion to formal Tasks or Projects.
- **UI Components:**
  - `QuickCaptureModal` (Triggered via `N` key or floating FAB): Centered modal containing a zero-chrome text area. Submitting instantly saves to Notes Inbox.
  - `NoteCard`: Grid/List card with preview snippet, tags, and conversion status badge.
  - `NoteEditor`: Full-canvas note editor with title and body text.
  - `NoteActionBar`: Toolbar featuring *Convert to Task*, *Convert to Project*, *Link to Project*, and *Delete*.

---

## Module 9: Academic Study & Spaced Repetition Module

### ST-01: Study Home / Due for Review (`/study`)
- **UX Goal:** Automate academic review management using fixed spaced-repetition intervals (1, 3, 7, 14, 30 days) to guarantee exam readiness.
- **UI Components:**
  - `DueReviewWidget`: Prominent summary card showing "X Topics Due for Review Today".
  - `ReviewItem`: Topic row displaying Course Code, Topic Title, Days Overdue alert, and primary CTA button "Mark Reviewed".
  - `SpacedRepetitionSchedule`: Visual 5-step ladder widget:
    - `Step 1 (Day 1)` → `Step 2 (Day 3)` → `Step 3 (Day 7)` → `Step 4 (Day 14)` → `Step 5 (Day 30)`
    - Each step pill displays status: *Completed (Green)*, *Due Today (Amber)*, or *Upcoming (Slate)*.

### ST-03 & ST-04: Trimester & Course Detail (`/study/trimesters/[id]`, `/study/.../courses/[id]`)
- **UI Components:**
  - `TrimesterHeader`: Trimester title, dates, and course grid.
  - `CourseCard`: Course Code (`CSE327`), Name, Credits (`3.0`), and Progress percentage bars for Mid, Final, and CTs.
  - `ExamTopicList`: Section blocks for *Mid Exam Topics*, *Final Exam Topics*, and *Class Tests (CTs)*.
  - `TopicRow`: Interactive row showing topic name, exam membership pills (`Mid`, `Final`, `CT-1`), "Studied" toggle switch, and review schedule details. Allows linking CT topics to Mid/Final exam topics (many-to-many topic mapping).

---

## Module 10: Content Management Module

### CM-01 to CM-04: Content Dashboard & Calendar (`/content`)
- **UX Goal:** Multi-account social content pipeline tracking from concept to publishing.
- **UI Components:**
  - `SocialAccountsManager`: Card bar listing connected accounts (e.g., Instagram, X/Twitter, YouTube) with platform icons and handles.
  - `ContentStatusColumn`: Kanban columns for *Idea*, *Drafting*, *Scheduled*, and *Posted*.
  - `ContentItemCard`: Preview card with platform badge, account label, scheduled date/time, and post text snippet.
  - `ContentCaptionEditor`: Text editor with platform-specific character count indicators and hashtag parser.

---

## Module 11: Settings & System Preferences

### SE-01 to SE-06: Settings Screens (`/settings/*`)
- **UI Structure:** Vertical tabbed settings layout:
  - *General Settings:* Timezone, date/time format, week start day (Sunday/Monday).
  - *Pomodoro Settings:* Work duration (25m), Short Break (5m), Long Break (15m), Auto-start breaks toggle.
  - *Notification Settings:* Web Push notification toggle, reminder sound selector, test push action.
  - *Tags Manager:* Table of all tags with count of linked tasks/notes, color editor, merge tags action.
  - *Lists & Folders Manager:* Reorderable list of folders and task lists with color swatches and delete controls.

---

## 14. UX Component UI & Interaction State Matrix

| Component | Default Visual State | Hover / Focus State | Active / Selected State | Empty / Disabled State | Keyboard Shortcut |
|---|---|---|---|---|---|
| `TaskItem` | Glass row, muted text, priority border | Subtle background highlight, actions fade in | High-contrast border, checkbox ring highlight | Strikethrough text, 50% opacity | `Space` (Complete), `Enter` (Edit) |
| `NLPTaskInput` | Single-line dark glass input with placeholder | Glowing cyan border ring | Active cursor, NLP parse preview bar expands | Grayed out placeholder | `Q` (Quick Add) |
| `HabitCheckinButton` | Circular ring border with habit icon | Ring glow, 110% scale transform | Emerald fill animation with checkmark | Muted outline | `C` (Check-in) |
| `FocusTimer` | 240px SVG ring with countdown text | Subtle pulse on play button | Animated ring glow during active countdown | Dimmed slate ring when paused | `Space` (Play/Pause) |
| `QuickCaptureModal` | Invisible backdrop, centered modal | Focused border on textarea | Active typing with auto-resize | "Type your idea..." hint | `N` (Quick Note), `Esc` (Close) |
| `ReviewDoneButton` | Amber outline button with check icon | Golden hover fill (`#C2A633`) | Instant checkmark transition to green | "Reviewed" checkmark text | `R` (Mark Reviewed) |
| `CommandPalette` | Floating search bar with backdrop blur | Row hover highlight | Active search result selected | "No results found" empty card | `Cmd+K` / `Ctrl+K` |

---

*Specification complete. File generated for Life OS codebase.*
