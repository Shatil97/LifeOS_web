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
  PrioritySelector,
} from "@/components/shared/inputs";
import { KanbanCard, HeatmapGrid } from "@/components/shared/calendar-kanban";
import {
  SubtaskList,
  AttachmentGallery,
  TaskDetailPanel,
} from "@/components/modules/task-components";
import { CalendarNavBar } from "@/components/modules/calendar-components";
import { Badge } from "@/components/ui/badge";
import {
  List,
  Kanban,
  Calendar as CalendarIcon,
  Check,
  Flag,
  Trash2,
} from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";

type ViewMode = "list" | "kanban" | "calendar";

export default function TasksPage() {
  const [smartFilter, setSmartFilter] = useState("today");
  const [selectedListId, setSelectedListId] = useState<string | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);

  // Convex Live Queries
  const allTasks = useQuery(api.tasks.listAll) || [];
  const todayTasks = useQuery(api.tasks.listToday) || [];
  const tomorrowTasks = useQuery(api.tasks.listTomorrow) || [];
  const next7DaysTasks = useQuery(api.tasks.listNext7Days) || [];
  const overdueTasks = useQuery(api.tasks.listOverdue) || [];
  const smartCounts = useQuery(api.tasks.getSmartCounts);

  const folders = useQuery(api.folders.listFolders) || [];
  const lists = useQuery(api.lists.listLists) || [];

  // Convex Live Mutations
  const createTask = useMutation(api.tasks.create);
  const updateTask = useMutation(api.tasks.update);
  const completeTask = useMutation(api.tasks.complete);
  const uncompleteTask = useMutation(api.tasks.uncomplete);
  const removeTask = useMutation(api.tasks.remove);
  const createFolder = useMutation(api.folders.createFolder);
  const removeFolder = useMutation(api.folders.removeFolder);
  const createList = useMutation(api.lists.createList);
  const removeList = useMutation(api.lists.removeList);

  const addChecklistItem = useMutation(api.tasks.addChecklistItem);
  const toggleChecklistItem = useMutation(api.tasks.toggleChecklistItem);
  const removeChecklistItem = useMutation(api.tasks.removeChecklistItem);

  const singleTaskDetails = useQuery(
    api.tasks.get,
    selectedTaskId ? { taskId: selectedTaskId } : "skip"
  );

  // Determine displayed tasks based on filter / list
  let displayedTasks: Doc<"tasks">[] = [];
  let currentTitle = "Today";

  if (selectedListId) {
    const list = lists.find((l) => l._id === selectedListId);
    currentTitle = list ? list.name : "Custom List";
    displayedTasks = allTasks.filter((t) => t.listId === selectedListId);
  } else {
    switch (smartFilter) {
      case "today":
        currentTitle = "Today";
        displayedTasks = todayTasks;
        break;
      case "tomorrow":
        currentTitle = "Tomorrow";
        displayedTasks = tomorrowTasks;
        break;
      case "next7days":
        currentTitle = "Next 7 Days";
        displayedTasks = next7DaysTasks;
        break;
      case "overdue":
        currentTitle = "Overdue";
        displayedTasks = overdueTasks;
        break;
      case "inbox":
        currentTitle = "Inbox";
        displayedTasks = allTasks.filter((t) => !t.listId);
        break;
      default:
        currentTitle = "All Tasks";
        displayedTasks = allTasks;
        break;
    }
  }

  const openTasks = displayedTasks.filter((t) => t.status === "open");
  const completedTasks = displayedTasks.filter((t) => t.status === "completed");

  const handleCreateTask = async (
    title: string,
    date?: string,
    priority?: string
  ) => {
    let prio: "high" | "medium" | "low" | "none" = "none";
    if (priority === "high" || priority === "medium" || priority === "low") {
      prio = priority;
    }

    let dueTimeMs: number | undefined = undefined;
    if (date) {
      dueTimeMs = Date.now();
    }

    await createTask({
      title,
      priority: prio,
      dueDate: dueTimeMs,
      listId: selectedListId ? (selectedListId as Id<"lists">) : undefined,
    });
  };

  // Map folders & lists for pre-built SidebarListTree
  const foldersData = [
    ...folders.map((f) => ({
      id: f._id,
      name: f.name,
      icon: "📁",
      lists: lists
        .filter((l) => l.folderId === f._id)
        .map((l) => ({
          id: l._id,
          name: l.name,
          color: l.color,
          icon: "📝",
        })),
    })),
    // Unassigned lists folder
    ...(lists.some((l) => !l.folderId)
      ? [
          {
            id: "unassigned",
            name: "Lists",
            icon: "📂",
            lists: lists
              .filter((l) => !l.folderId)
              .map((l) => ({
                id: l._id,
                name: l.name,
                color: l.color,
                icon: "📝",
              })),
          },
        ]
      : []),
  ];

  const handleCreateFolderPrompt = async () => {
    if (typeof window === "undefined") return;
    const name = window.prompt("Enter new folder name:");
    if (name?.trim()) {
      await createFolder({ name: name.trim() });
    }
  };

  const handleCreateListPrompt = async (folderId?: string) => {
    if (typeof window === "undefined") return;
    const name = window.prompt("Enter new list name:");
    if (name?.trim()) {
      await createList({
        name: name.trim(),
        folderId:
          folderId && folderId !== "unassigned"
            ? (folderId as Id<"folders">)
            : undefined,
      });
    }
  };

  const selectedListObj = lists.find((l) => l._id === selectedListId);

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* 1. Pre-built Sidebar with dynamic props & live handlers */}
      <Sidebar
        activeRoute="/tasks"
        showTasksSubSidebar={true}
        tasksSubSidebarProps={{
          smartCounts: smartCounts
            ? {
                today: smartCounts.today,
                tomorrow: smartCounts.tomorrow,
                next7days: smartCounts.next7Days,
                overdue: smartCounts.overdue,
                inbox: smartCounts.inbox,
              }
            : undefined,
          activeFilter: selectedListId ? undefined : smartFilter,
          onSelectFilter: (f) => {
            setSelectedListId(undefined);
            setSmartFilter(f);
          },
          foldersData: foldersData.length > 0 ? foldersData : undefined,
          activeListId: selectedListId,
          onSelectList: (lId) => setSelectedListId(lId),
          onCreateFolder: handleCreateFolderPrompt,
          onCreateList: handleCreateListPrompt,
          onDeleteFolder: (fId) =>
            fId !== "unassigned" && removeFolder({ folderId: fId as Id<"folders"> }),
          onDeleteList: (lId) => removeList({ listId: lId as Id<"lists"> }),
        }}
      />

      {/* 2. Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Pre-built TopBar */}
        <TopBar
          title="Tasks Workspace"
          breadcrumbs={[
            { label: "Life OS", href: "/" },
            { label: "Tasks", href: "/tasks" },
            { label: currentTitle },
          ]}
        />

        {/* Section Header with View Switcher */}
        <div className="px-6 py-3 border-b border-border bg-card/40 flex items-center justify-between gap-4 shrink-0">
          <SectionHeader
            title={currentTitle}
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
            {/* Pre-built NLP Task Input with floating date/priority popovers */}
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
                      No open tasks in {currentTitle}. Use the input bar above to add tasks.
                    </div>
                  )}
                </div>

                {/* Completed Tasks Accordion */}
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

            {/* View Mode 2: Kanban View */}
            {viewMode === "kanban" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(["high", "medium", "low", "none"] as const).map((prio) => {
                  const columnTasks = displayedTasks.filter((t) => t.priority === prio);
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

          {/* 3. Pre-built TaskDetailPanel connected with live Convex actions */}
          {selectedTaskId && singleTaskDetails && (
            <TaskDetailPanel
              isOpen={Boolean(selectedTaskId)}
              onClose={() => setSelectedTaskId(null)}
              title={singleTaskDetails.title}
              notes={singleTaskDetails.notes || ""}
              listName={selectedListObj?.name || "Task Details"}
              subtasks={(singleTaskDetails.checklistItems || []).map((i) => ({
                id: i._id,
                text: i.text,
                done: i.done,
              }))}
              onToggleSubtask={(itemId) =>
                toggleChecklistItem({ itemId: itemId as Id<"checklistItems"> })
              }
              onAddSubtask={(text) =>
                addChecklistItem({ taskId: selectedTaskId, text })
              }
              onRemoveSubtask={(itemId) =>
                removeChecklistItem({ itemId: itemId as Id<"checklistItems"> })
              }
              onTitleChange={(newTitle) =>
                updateTask({ taskId: selectedTaskId, patch: { title: newTitle } })
              }
              onNotesChange={(newNotes) =>
                updateTask({ taskId: selectedTaskId, patch: { notes: newNotes } })
              }
              onDeleteTask={async () => {
                await removeTask({ taskId: selectedTaskId });
                setSelectedTaskId(null);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
