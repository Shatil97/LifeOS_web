"use client";

export const dynamic = "force-dynamic";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";

// Shared DRD Components
import { SectionHeader, AppBreadcrumb, Sidebar, TasksSubSidebar, SidebarSmartLists, SidebarListTree } from "@/components/shared/layout";
import {
  TextInput,
  TextArea,
  PrioritySelector,
  TagInput,
  DurationInput,
  RecurrencePicker,
  ReminderPicker,
  ColorPicker,
  FileUpload,
  NLPTaskInput,
  NLPPreviewBar,
  TaskDatePickerDialog,
  TaskOptionsMenuPopover,
} from "@/components/shared/inputs";
import {
  PriorityBadge,
  StatusBadge,
  StreakBadge,
  TaskItem,
  HabitItem,
  ProjectCard,
  NoteCard,
  ReviewItem,
  EmptyState,
} from "@/components/shared/data-display";
import { CalendarEventChip, HeatmapGrid, KanbanBoard } from "@/components/shared/calendar-kanban";
import { FocusTimer, PomodoroRing } from "@/components/shared/focus-timer";
import {
  KeyboardShortcutHint,
  Toast,
  CommandPalette,
  Modal,
  DialogBox,
  ConfirmDialog,
} from "@/components/shared/overlays";
import { SubtaskList, AttachmentGallery, TaskDetailPanel } from "@/components/modules/task-components";
import { CourseCard, SpacedRepetitionSchedule, StudyProgressBar } from "@/components/modules/study-components";
import { SocialAccountCard, ContentStatusStepper } from "@/components/modules/content-components";
import { CalendarNavBar, DayTimelineSlots } from "@/components/modules/calendar-components";
import { HabitCard, HabitSummaryBanner, HabitHeatmapMatrix } from "@/components/modules/habit-components";
import { ProjectStatusBadge, ProjectCard as ModuleProjectCard, MilestoneList } from "@/components/modules/project-components";
import { NoteCard as ModuleNoteCard, QuickCaptureComposer } from "@/components/modules/note-components";


import {
  Sparkles,
  ArrowRight,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  ExternalLink,
  Layers,
  Moon,
  Sun,
  LayoutGrid,
  CheckSquare,
  Flame,
  Clock,
  Briefcase,
  BookOpen,
  GraduationCap,
  Share2,
  Calendar as CalendarIcon,
  Flag,
} from "lucide-react";

interface LiveTask {
  id: number;
  title: string;
  dueDate: string;
  priority: "high" | "medium" | "low" | "none";
  listName: string;
}

export default function ComponentsShowcase() {
  const [isDark, setIsDark] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [showSidePanel, setShowSidePanel] = useState(false);
  const [tags, setTags] = useState(["cse327", "architecture"]);
  const [liveTasks, setLiveTasks] = useState<LiveTask[]>([
    { id: 1, title: "Finish CSE327 lab report tomorrow", dueDate: "Tomorrow, 5:00 PM", priority: "high", listName: "CSE327" },
    { id: 2, title: "Review client feedback for Life OS landing", dueDate: "Today", priority: "medium", listName: "Life OS" },
    { id: 3, title: "Update spaced repetition review topics", dueDate: "Friday", priority: "low", listName: "Study" },
  ]);

  const handleAddLiveTask = (title: string, date?: string, priority?: string) => {
    if (!title.trim()) return;
    setLiveTasks((prev) => [
      {
        id: Date.now(),
        title,
        dueDate: date || "No Date",
        priority: (priority as "high" | "medium" | "low" | "none") || "none",
        listName: "Inbox",
      },
      ...prev,
    ]);
  };

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-6 sm:p-12 space-y-16 max-w-7xl mx-auto">
      {/* Header */}
      <div className="space-y-4 border-b border-border pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="default" className="font-mono">
                Life OS DRD
              </Badge>
              <Badge variant="outline">preset: b3lnoKxEG</Badge>
              <Badge variant="secondary" className="gap-1 font-mono">
                {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
                {isDark ? "Dark Theme" : "Light Theme"}
              </Badge>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Life OS Components Catalog
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base mt-1">
              Presented group by group according to <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">Brain/DRD.md</code>.
            </p>
          </div>

          <Button variant="outline" size="sm" onClick={toggleTheme} className="gap-2 shrink-0">
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {isDark ? "Light Mode" : "Dark Mode"}
          </Button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* GROUP 1: 4.1 & 5 LAYOUT & SHELL COMPONENTS                                */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 4.1 & 5: Layout, Shell & Navigation Components" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Primary Collapsible Sidebar + Secondary Tasks Sub-Sidebar */}
          <div className="lg:col-span-1 border border-border rounded-lg overflow-hidden shadow-sm bg-card/80 h-[580px] flex flex-col">
            <div className="p-2.5 bg-muted/40 border-b border-border text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center justify-between shrink-0">
              <span>Sidebar + Tasks Sub-Sidebar</span>
              <Badge variant="outline" className="text-[10px] rounded-md">Independent Scroll</Badge>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <Sidebar activeRoute="/tasks" showTasksSubSidebar={true} className="h-full" />
            </div>
          </div>

          {/* Breadcrumbs, Standalone Sub-Sidebar & Folder Tree with Icons */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-4 space-y-3.5 rounded-lg">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">App Breadcrumb & Top Bar Shell</h4>
              <AppBreadcrumb items={[{ label: "Life OS", href: "#" }, { label: "Tasks", href: "#" }, { label: "CSE327 Architecture" }]} />
              <div className="pt-2 border-t border-border/60">
                <h5 className="text-xs font-semibold text-foreground mb-2">Contextual Tasks Sub-Sidebar (Smart Lists):</h5>
                <div className="h-64 border border-border/50 rounded-lg overflow-hidden bg-card/20">
                  <TasksSubSidebar />
                </div>
              </div>
            </Card>

            <Card className="p-4 space-y-3.5 rounded-lg">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Folders & Lists Tree (with Custom Icons)</h4>
              <SidebarListTree />
            </Card>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 2: 4.3 FORM & INPUT COMPONENTS                                      */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 4.3: Form & Input Components" count={8} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* TickTick Task Input Bar */}
          <Card className="p-4 space-y-3.5 rounded-lg">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                TickTick Style Task Input Bar
              </h4>
              <Badge variant="outline" className="text-[10px] font-mono text-primary">NLP Auto-Date</Badge>
            </div>
            <NLPTaskInput onSubmit={handleAddLiveTask} />

            <div className="space-y-2 pt-2 border-t border-border/50">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                Live Added Tasks ({liveTasks.length})
              </span>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {liveTasks.map((t) => (
                  <TaskItem key={t.id} title={t.title} dueDate={t.dueDate} priority={t.priority} listName={t.listName} />
                ))}
              </div>
            </div>
          </Card>

          {/* TickTick Exact Date & Time Picker Dialog & Options Menu Popover */}
          <Card className="p-4 space-y-3 rounded-lg">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              TickTick Date & Time Picker Dialog
            </h4>
            <div className="flex flex-wrap gap-4 items-start">
              <TaskDatePickerDialog />
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Priority & Options Menu
                </span>
                <TaskOptionsMenuPopover />
              </div>
            </div>
          </Card>

          {/* Tags, Duration & Recurrence */}
          <Card className="p-4 space-y-3.5 rounded-lg">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Tags, Duration & Recurrence</h4>
            <TagInput
              tags={tags}
              onAddTag={(t) => setTags([...tags, t])}
              onRemoveTag={(t) => setTags(tags.filter((x) => x !== t))}
            />
            <DurationInput value={30} />
            <RecurrencePicker value="Weekdays" />
          </Card>

          {/* Reminders, Swatches & Priority Selector */}
          <Card className="p-4 space-y-3.5 rounded-lg">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Reminders, Swatches & Priority Flags</h4>
            <PrioritySelector value="high" />
            <ReminderPicker reminders={["15m before", "1h before"]} />
            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-semibold text-foreground">List Color Swatches</label>
              <ColorPicker />
            </div>
          </Card>

          {/* File Attachment Dropzone */}
          <Card className="p-5 space-y-4 md:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">File Attachment Dropzone</h4>
            <FileUpload />
          </Card>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 3: 4.4 DATA DISPLAY COMPONENTS                                      */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 4.4: Data Display Components" count={6} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Priority-Bordered Task Rows</h4>
            <TaskItem title="Finish CSE327 lab report tomorrow" priority="high" dueDate="Tomorrow, 5:00 PM" tags={["study", "cse327"]} listName="CSE327" />
            <TaskItem title="Review client feedback for Life OS landing" priority="medium" dueDate="Today, 3:00 PM" listName="Life OS" />
            <TaskItem title="Weekly habit sync and reflection" priority="low" dueDate="Sunday" listName="Personal" />
            <TaskItem title="Archived test task with no priority" priority="none" completed={true} />
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Habits, Projects & Study Review Items</h4>
            <HabitItem name="Drink 3L Water Daily" streak={14} completed={true} />
            <ProjectCard
              name="Life OS Web Landing"
              icon="🚀"
              status="Active"
              targetDate="Sep 30"
              tasks={[
                { id: 1, text: "Finalize hero section glow", done: false },
                { id: 2, text: "Wire up task feature picker", done: false },
                { id: 3, text: "Responsive layout tests", done: false },
              ]}
            />
            <ReviewItem topicName="Software Architecture Patterns" courseCode="CSE" daysOverdue={2} />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 4: 4.5 & 4.6 CALENDAR & KANBAN COMPONENTS                           */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 4.5 & 4.6: Calendar & Kanban Components" />
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CalendarNavBar />
            <DayTimelineSlots />
          </div>
          <HeatmapGrid />
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Interactive Kanban Board</h4>
            <KanbanBoard />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 5: 4.7 FOCUS & POMODORO TIMER                                       */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 4.7: Focus & Pomodoro Module" />
        <FocusTimer />
      </section>

      {/* ========================================================================= */}
      {/* GROUP 6: 4.8 & 5 WEB OVERLAYS & DIALOGUES                                 */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 4.8 & 5: Web Overlays, Dialogues & Triggers" />

        {/* Triggers & Toast */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" onClick={() => setShowCmdPalette(true)} className="gap-2">
              <Search className="w-4 h-4" /> Open Command Palette (⌘K)
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowModal(true)}>
              Open Dynamic Modal
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setShowSidePanel(!showSidePanel)}>
              Toggle Task Detail Side Panel
            </Button>
          </div>

          <Toast title="Task 'CSE327 Report' marked completed!" variant="success" />
        </div>

        {/* Inline Dialogue Box & Confirm Dialogue Previews */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Standard Form Dialogue Box</h4>
            <DialogBox />
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Destructive Action Confirm Dialogue</h4>
            <ConfirmDialog />
          </div>
        </div>

        <CommandPalette isOpen={showCmdPalette} onClose={() => setShowCmdPalette(false)} />

        <Modal isOpen={showModal} title="Quick Capture Note Modal" onClose={() => setShowModal(false)}>
          <div className="space-y-3">
            <TextInput label="Note Title" placeholder="Enter note title..." />
            <TextArea label="Note Content" placeholder="Type your idea or note here..." />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button size="sm" onClick={() => setShowModal(false)}>Save Note</Button>
            </div>
          </div>
        </Modal>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 7: 7.1 TASKS MODULE COMPONENTS                                      */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 7.1: Tasks Module Components" />
        <div className="flex flex-col md:flex-row gap-6">
          <Card className="flex-1 p-5 space-y-4">
            <h4 className="text-xs font-bold text-foreground">Task Editor Components</h4>
            <SubtaskList />
            <AttachmentGallery />
          </Card>

          {showSidePanel && <TaskDetailPanel isOpen={true} onClose={() => setShowSidePanel(false)} />}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 8: 7.3 HABITS MODULE                                                */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 7.3: Habits Module Components" />
        <div className="space-y-4">
          <HabitSummaryBanner
            totalActive={5}
            completedToday={3}
            completionRate={60}
            maxStreak={14}
            totalCompletions={42}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <HabitCard
              habit={{
                _id: "sample_habit_1",
                name: "Drink 3L Water Daily",
                frequencyType: "daily",
                color: "#10B981",
                icon: "Droplet",
                currentStreak: 14,
                longestStreak: 30,
                totalCompletions: 42,
                isTodayDone: true,
              }}
              todayStr="2026-09-01"
              recentDays={[
                { dateStr: "2026-08-28", label: "Fri", dayNum: 28, isToday: false },
                { dateStr: "2026-08-29", label: "Sat", dayNum: 29, isToday: false },
                { dateStr: "2026-08-30", label: "Sun", dayNum: 30, isToday: false },
                { dateStr: "2026-08-31", label: "Mon", dayNum: 31, isToday: false },
                { dateStr: "2026-09-01", label: "Tue", dayNum: 1, isToday: true },
              ]}
              onToggleCheckIn={() => {}}
              onSelectHabit={() => {}}
              onEditHabit={() => {}}
              onArchiveHabit={() => {}}
              onDeleteHabit={() => {}}
            />
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 9: 7.5 PROJECTS MODULE                                              */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 7.5: Projects Module Components" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-4 space-y-3.5 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-400">Status:</span>
              <ProjectStatusBadge status="active" />
            </div>
            <MilestoneList
              milestones={[
                { _id: "m1" as any, projectId: "p1" as any, title: "Refactor Convex Architecture", done: true, order: 1 },
                { _id: "m2" as any, projectId: "p1" as any, title: "Domain Hook Layer", done: true, order: 2 },
                { _id: "m3" as any, projectId: "p1" as any, title: "Production Deployment", done: false, order: 3 },
              ]}
              onToggle={() => {}}
              onDelete={() => {}}
            />
          </Card>
          <ModuleProjectCard
            project={{
              _id: "p1" as any,
              name: "Life OS Web Application",
              description: "Complete personal productivity dashboard with habits, notes, and study.",
              status: "active",
              progress: 85,
            }}
            onEdit={() => {}}
            onDelete={() => {}}
          />
        </div>
      </section>


      {/* ========================================================================= */}
      {/* GROUP 10: 7.6 NOTES / IDEAS MODULE                                        */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 7.6: Notes / Ideas Module" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <QuickCaptureComposer onSubmit={() => {}} />
          <ModuleNoteCard
            note={{
              _id: "n1" as any,
              text: "Three-tier architecture with components, domain hooks, and convex backend services.",
              tagIds: [],
              tags: [],
              _creationTime: Date.now(),
            }}
            onEdit={() => {}}
            onDelete={() => {}}
            onConvertToTask={() => {}}
            onConvertToProject={() => {}}
          />
        </div>
      </section>




      {/* ========================================================================= */}
      {/* GROUP 11: 7.7 STUDY MANAGEMENT MODULE                                     */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 7.7: Study Management Module" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CourseCard title="Software Engineering" fullTitle="Software Engineering & Architecture" credits={3} />
          <div className="space-y-4">
            <SpacedRepetitionSchedule />
            <Card className="p-4 space-y-2">
              <StudyProgressBar label="Mid Exam Preparation" studied={7} total={10} />
              <StudyProgressBar label="Class Tests (CTs)" studied={15} total={20} />
            </Card>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 12: 7.8 CONTENT MANAGEMENT MODULE                                   */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="DRD 7.8: Content Management Module" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SocialAccountCard
            account={{
              _id: "demo_acc" as any,
              _creationTime: Date.now(),
              userId: "demo_user" as any,
              platform: "twitter",
              handle: "@ShetuDev",
              purpose: "Tech & Dev",
              totalItems: 12,
              ideasCount: 4,
              draftsCount: 3,
              scheduledCount: 2,
              postedCount: 3,
            }}
          />
          <Card className="p-4 space-y-3">
            <h4 className="text-xs font-bold text-foreground">Content Lifecycle Stepper</h4>
            <ContentStatusStepper status="scheduled" />
          </Card>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* GROUP 13: BASE SHADCN UI PRIMITIVES                                       */}
      {/* ========================================================================= */}
      <section className="space-y-6">
        <SectionHeader title="Official Downloaded shadcn/ui Primitives (preset: b3lnoKxEG)" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-5 space-y-3">
            <h4 className="text-xs font-bold text-foreground">Button Variants</h4>
            <div className="flex flex-wrap gap-2">
              <Button variant="default" size="sm">Default</Button>
              <Button variant="secondary" size="sm">Secondary</Button>
              <Button variant="destructive" size="sm">Destructive</Button>
              <Button variant="outline" size="sm">Outline</Button>
              <Button variant="ghost" size="sm">Ghost</Button>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <h4 className="text-xs font-bold text-foreground">Badge Variants</h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="destructive">Destructive</Badge>
              <Badge variant="outline">Outline</Badge>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <h4 className="text-xs font-bold text-foreground">Input & Progress</h4>
            <Input placeholder="Input Primitive..." className="h-9" />
            <Progress value={65}>
              <ProgressLabel>Task Progress</ProgressLabel>
              <ProgressValue />
            </Progress>
          </Card>
        </div>
      </section>
    </div>
  );
}
