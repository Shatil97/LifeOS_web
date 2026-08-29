"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  TopBar,
  SectionHeader,
  AppBreadcrumb,
} from "@/components/shared/layout";
import {
  NLPTaskInput,
  NLPPreviewBar,
  PrioritySelector,
  TagInput,
  RecurrencePicker,
  ReminderPicker,
} from "@/components/shared/inputs";
import { KanbanCard, HeatmapGrid } from "@/components/shared/calendar-kanban";
import {
  SubtaskList,
  AttachmentGallery,
  TaskDetailPanel,
} from "@/components/modules/task-components";
import { CalendarNavBar } from "@/components/modules/calendar-components";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  List,
  Kanban,
  Calendar as CalendarIcon,
  Check,
  Flag,
  Trash2,
  ListTodo,
  Tag as TagIcon,
  Sparkles,
} from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";

type ViewMode = "list" | "kanban" | "calendar";

export default function TasksPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);

  // Convex Data Hooks
  const tasks = useQuery(api.tasks.listAll) || [];
  const createTask = useMutation(api.tasks.create);
  const completeTask = useMutation(api.tasks.complete);
  const uncompleteTask = useMutation(api.tasks.uncomplete);
  const removeTask = useMutation(api.tasks.remove);

  const openTasks = tasks.filter((t) => t.status === "open");
  const completedTasks = tasks.filter((t) => t.status === "completed");

  const handleCreateTask = async (
    title: string,
    date?: string,
    priority?: string
  ) => {
    let prio: "high" | "medium" | "low" | "none" = "none";
    if (priority === "high" || priority === "medium" || priority === "low") {
      prio = priority;
    }

    await createTask({
      title,
      priority: prio,
      dueDate: date ? Date.now() : undefined,
    });
  };

  const selectedTask = tasks.find((t) => t._id === selectedTaskId);

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Pre-built Primary Sidebar + Sub-Sidebar */}
      <Sidebar activeRoute="/tasks" showTasksSubSidebar={true} />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Pre-built TopBar */}
        <TopBar
          title="Tasks Workspace"
          breadcrumbs={[
            { label: "Life OS", href: "/" },
            { label: "Tasks", href: "/tasks" },
          ]}
        />

        {/* Action Header with View Switcher */}
        <div className="px-6 py-3 border-b border-border bg-card/40 flex items-center justify-between gap-4 shrink-0">
          <SectionHeader
            title="All Tasks"
            count={openTasks.length}
            className="border-none py-0 flex-1"
          />

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-border bg-card/60 p-0.5">
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-1.5 rounded-md text-xs transition-all cursor-pointer",
                  viewMode === "list"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title="List View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode("kanban")}
                className={cn(
                  "p-1.5 rounded-md text-xs transition-all cursor-pointer",
                  viewMode === "kanban"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title="Kanban View"
              >
                <Kanban className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode("calendar")}
                className={cn(
                  "p-1.5 rounded-md text-xs transition-all cursor-pointer",
                  viewMode === "calendar"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
                title="Calendar View"
              >
                <CalendarIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Tasks Body */}
        <div className="flex-1 flex overflow-hidden">
          <main className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6">
            {/* Pre-built NLP Task Input Bar with floating date/priority popovers */}
            <div className="max-w-4xl">
              <NLPTaskInput onSubmit={handleCreateTask} />
            </div>

            {/* View Mode 1: List View */}
            {viewMode === "list" && (
              <div className="max-w-4xl space-y-4">
                <div className="space-y-2">
                  {openTasks.map((task) => (
                    <div
                      key={task._id}
                      onClick={() => setSelectedTaskId(task._id)}
                      className={cn(
                        "group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border bg-card hover:border-primary/50 transition-all cursor-pointer select-none",
                        selectedTaskId === task._id && "border-primary ring-1 ring-primary/40"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            completeTask({ taskId: task._id });
                          }}
                          className="w-4.5 h-4.5 rounded-[4px] border border-border hover:border-primary flex items-center justify-center transition-all shrink-0 cursor-pointer"
                        />
                        <span className="text-xs sm:text-sm font-medium text-foreground truncate">
                          {task.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {task.priority !== "none" && (
                          <Flag
                            className={cn(
                              "w-3.5 h-3.5",
                              task.priority === "high"
                                ? "text-rose-500 fill-rose-500"
                                : task.priority === "medium"
                                ? "text-amber-500 fill-amber-500"
                                : "text-blue-500 fill-blue-500"
                            )}
                          />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeTask({ taskId: task._id });
                          }}
                          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-rose-400 p-1 rounded transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {openTasks.length === 0 && (
                    <div className="py-12 text-center border border-dashed border-border rounded-xl text-muted-foreground text-xs">
                      No open tasks. Use the input bar above to add tasks.
                    </div>
                  )}
                </div>

                {/* Completed Tasks */}
                {completedTasks.length > 0 && (
                  <div className="pt-4 border-t border-border space-y-2">
                    <span className="text-xs font-bold text-muted-foreground">
                      Completed ({completedTasks.length})
                    </span>
                    <div className="space-y-1.5 opacity-60">
                      {completedTasks.map((task) => (
                        <div
                          key={task._id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg border border-border/40 bg-card/40 text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => uncompleteTask({ taskId: task._id })}
                              className="w-4 h-4 rounded-[4px] bg-primary text-primary-foreground flex items-center justify-center cursor-pointer"
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </button>
                            <span className="line-through text-muted-foreground">
                              {task.title}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeTask({ taskId: task._id })}
                            className="text-muted-foreground hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* View Mode 2: Kanban View using Pre-built KanbanCard */}
            {viewMode === "kanban" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(["high", "medium", "low", "none"] as const).map((prio) => {
                  const columnTasks = tasks.filter((t) => t.priority === prio);
                  return (
                    <div
                      key={prio}
                      className="rounded-xl border border-border bg-card/40 p-3 space-y-3 min-h-[300px]"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-border/60">
                        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          {prio} Priority
                        </span>
                        <Badge variant="secondary" className="text-[10px] font-mono">
                          {columnTasks.length}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        {columnTasks.map((t) => (
                          <div key={t._id} onClick={() => setSelectedTaskId(t._id)}>
                            <KanbanCard
                              title={t.title}
                              priority={t.priority}
                              completed={t.status === "completed"}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* View Mode 3: Calendar View */}
            {viewMode === "calendar" && (
              <div className="space-y-4">
                <CalendarNavBar />
                <HeatmapGrid />
              </div>
            )}
          </main>

          {/* Pre-built TaskDetailPanel */}
          {selectedTaskId && (
            <TaskDetailPanel
              isOpen={Boolean(selectedTaskId)}
              onClose={() => setSelectedTaskId(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
