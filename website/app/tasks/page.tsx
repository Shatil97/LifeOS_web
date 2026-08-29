"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
  List,
  Kanban,
  Calendar as CalendarIcon,
  Search,
  Plus,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  ListTodo,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MainSidebar } from "@/components/shared/main-sidebar";
import { TasksSidebar, SmartFilterType } from "@/components/tasks/tasks-sidebar";
import { TaskQuickAdd } from "@/components/tasks/task-quick-add";
import { TaskItem } from "@/components/tasks/task-item";
import { TaskDetailModal } from "@/components/tasks/task-detail-modal";
import { TaskKanbanView } from "@/components/tasks/task-kanban-view";
import { TaskCalendarView } from "@/components/tasks/task-calendar-view";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";

type ViewMode = "list" | "kanban" | "calendar";

export default function TasksPage() {
  const [smartFilter, setSmartFilter] = useState<SmartFilterType>("today");
  const [selectedListId, setSelectedListId] = useState<Id<"lists"> | undefined>();
  const [selectedTagId, setSelectedTagId] = useState<Id<"tags"> | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);

  // Convex data hooks
  const allTasks = useQuery(api.tasks.listAll) || [];
  const todayTasks = useQuery(api.tasks.listToday) || [];
  const tomorrowTasks = useQuery(api.tasks.listTomorrow) || [];
  const next7DaysTasks = useQuery(api.tasks.listNext7Days) || [];
  const overdueTasks = useQuery(api.tasks.listOverdue) || [];
  const searchResults = useQuery(
    api.tasks.search,
    searchQuery.trim() ? { text: searchQuery.trim() } : "skip"
  );

  const lists = useQuery(api.lists.listLists) || [];
  const tags = useQuery(api.tags.list) || [];
  const listMap = new Map(lists.map((l) => [l._id, l]));
  const tagMap = new Map(tags.map((t) => [t._id, t]));

  // Determine active task set
  let displayedTasks: Doc<"tasks">[] = [];
  let pageTitle = "Today";

  if (searchQuery.trim()) {
    displayedTasks = searchResults || [];
    pageTitle = `Search: "${searchQuery}"`;
  } else if (selectedListId) {
    const list = listMap.get(selectedListId);
    pageTitle = list ? list.name : "Custom List";
    displayedTasks = allTasks.filter((t) => t.listId === selectedListId);
  } else if (selectedTagId) {
    const tag = tagMap.get(selectedTagId);
    pageTitle = tag ? `#${tag.name}` : "Tagged Tasks";
    displayedTasks = allTasks.filter((t) => t.tagIds.includes(selectedTagId));
  } else {
    switch (smartFilter) {
      case "today":
        pageTitle = "Today";
        displayedTasks = todayTasks;
        break;
      case "tomorrow":
        pageTitle = "Tomorrow";
        displayedTasks = tomorrowTasks;
        break;
      case "next7days":
        pageTitle = "Next 7 Days";
        displayedTasks = next7DaysTasks;
        break;
      case "overdue":
        pageTitle = "Overdue";
        displayedTasks = overdueTasks;
        break;
      case "inbox":
        pageTitle = "Inbox";
        displayedTasks = allTasks.filter((t) => !t.listId);
        break;
      case "all":
      default:
        pageTitle = "All Tasks";
        displayedTasks = allTasks;
        break;
    }
  }

  const openTasks = displayedTasks.filter((t) => t.status === "open");
  const completedTasks = displayedTasks.filter((t) => t.status === "completed");

  return (
    <div className="flex h-screen w-full bg-[#0D0D0D] text-[#F3F3F3] overflow-hidden">
      {/* 1. Primary Global Navigation Sidebar */}
      <MainSidebar />

      {/* 2. Tasks Module Sub-Sidebar */}
      <TasksSidebar
        activeSmartFilter={smartFilter}
        onSelectSmartFilter={(f) => {
          setSearchQuery("");
          setSelectedListId(undefined);
          setSelectedTagId(undefined);
          setSmartFilter(f);
        }}
        activeListId={selectedListId}
        onSelectList={(lId) => {
          setSearchQuery("");
          setSelectedTagId(undefined);
          setSelectedListId(lId);
        }}
        activeTagId={selectedTagId}
        onSelectTag={(tId) => {
          setSearchQuery("");
          setSelectedListId(undefined);
          setSelectedTagId(tId);
        }}
      />

      {/* 3. Main Tasks Workspace Area */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-background">
        {/* Top bar header */}
        <header className="h-14 border-b border-border/80 bg-card/40 backdrop-blur-md px-6 flex items-center justify-between gap-4 shrink-0 select-none">
          <div className="flex items-center gap-3">
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground flex items-center gap-2">
              <span>{pageTitle}</span>
              <span className="px-2 py-0.5 rounded-full bg-muted/60 text-xs font-mono font-medium text-muted-foreground">
                {openTasks.length}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative w-48 sm:w-64">
              <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="w-full h-8 pl-8 pr-3 rounded-lg border border-border/60 bg-muted/40 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 font-sans"
              />
            </div>

            {/* View Switcher: List / Kanban / Calendar */}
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
        </header>

        {/* Content Body Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-5">
          {/* Quick-Add Bar */}
          <div className="max-w-4xl mx-auto">
            <TaskQuickAdd
              defaultListId={selectedListId}
              onTaskCreated={(taskId) => {
                // Focus newly created task if needed
              }}
            />
          </div>

          {/* Views Rendering */}
          <div className="max-w-4xl mx-auto">
            {viewMode === "list" && (
              <div className="space-y-4">
                {/* Open Tasks List */}
                <div className="space-y-1.5">
                  {openTasks.map((task) => {
                    const taskList = task.listId
                      ? listMap.get(task.listId)
                      : undefined;
                    const taskTags = task.tagIds
                      .map((id) => tagMap.get(id))
                      .filter(Boolean) as Doc<"tags">[];

                    return (
                      <TaskItem
                        key={task._id}
                        task={task}
                        listName={taskList?.name}
                        listColor={taskList?.color}
                        tags={taskTags}
                        selected={selectedTaskId === task._id}
                        onSelect={(id) => setSelectedTaskId(id)}
                      />
                    );
                  })}

                  {openTasks.length === 0 && (
                    <div className="py-12 text-center rounded-xl border border-dashed border-border/60 space-y-2 bg-card/20">
                      <CheckCircle2 className="w-8 h-8 text-muted-foreground/40 mx-auto" />
                      <p className="text-sm font-medium text-muted-foreground">
                        All clear! No pending tasks in this view.
                      </p>
                    </div>
                  )}
                </div>

                {/* Completed Tasks Accordion */}
                {completedTasks.length > 0 && (
                  <div className="pt-4 border-t border-border/40 space-y-2">
                    <button
                      onClick={() => setShowCompleted(!showCompleted)}
                      className="flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {showCompleted ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      <span>Completed ({completedTasks.length})</span>
                    </button>

                    {showCompleted && (
                      <div className="space-y-1.5 pl-2">
                        {completedTasks.map((task) => {
                          const taskList = task.listId
                            ? listMap.get(task.listId)
                            : undefined;
                          const taskTags = task.tagIds
                            .map((id) => tagMap.get(id))
                            .filter(Boolean) as Doc<"tags">[];

                          return (
                            <TaskItem
                              key={task._id}
                              task={task}
                              listName={taskList?.name}
                              listColor={taskList?.color}
                              tags={taskTags}
                              selected={selectedTaskId === task._id}
                              onSelect={(id) => setSelectedTaskId(id)}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {viewMode === "kanban" && (
              <TaskKanbanView
                tasks={displayedTasks}
                tags={tags}
                lists={lists}
                onSelectTask={(id) => setSelectedTaskId(id)}
              />
            )}

            {viewMode === "calendar" && (
              <TaskCalendarView
                tasks={displayedTasks}
                onSelectTask={(id) => setSelectedTaskId(id)}
              />
            )}
          </div>
        </div>
      </main>

      {/* Task Detail Edit Drawer Modal */}
      <TaskDetailModal
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
