"use client";

import React, { useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/shared/layout";
import { NLPTaskInput } from "@/components/shared/inputs";
import { KanbanCard } from "@/components/shared/calendar-kanban";
import { TaskDetailPanel } from "@/components/modules/task-components";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  List,
  Kanban,
  Check,
  Flag,
  Trash2,
  Moon,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  FolderPlus,
  ListPlus,
  X,
} from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";

type ViewMode = "list" | "kanban";

export default function TasksPage() {
  const [smartFilter, setSmartFilter] = useState("today");
  const [selectedListId, setSelectedListId] = useState<string | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);
  const [showSubSidebar, setShowSubSidebar] = useState(true);

  // In-app Modal States
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [showCreateListModal, setShowCreateListModal] = useState(false);
  const [newListFolderId, setNewListFolderId] = useState<string | undefined>();
  const [newListName, setNewListName] = useState("");
  const [newListColor, setNewListColor] = useState("#3B82F6");

  const inputContainerRef = useRef<HTMLDivElement>(null);

  // Convex Live Queries
  const allTasks = useQuery(api.tasks.listAll) || [];
  const todayTasks = useQuery(api.tasks.listToday) || [];
  const tomorrowTasks = useQuery(api.tasks.listTomorrow) || [];
  const next7DaysTasks = useQuery(api.tasks.listNext7Days) || [];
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
      case "all":
        currentTitle = "All";
        displayedTasks = allTasks;
        break;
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
      case "inbox":
        currentTitle = "Inbox";
        displayedTasks = allTasks.filter((t) => !t.listId);
        break;
      default:
        currentTitle = "Today";
        displayedTasks = todayTasks;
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
    } else if (smartFilter === "today") {
      dueTimeMs = Date.now();
    } else if (smartFilter === "tomorrow") {
      dueTimeMs = Date.now() + 24 * 60 * 60 * 1000;
    }

    await createTask({
      title,
      priority: prio,
      dueDate: dueTimeMs,
      listId: selectedListId ? (selectedListId as Id<"lists">) : undefined,
    });
  };

  const handleCreateFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    await createFolder({ name: newFolderName.trim() });
    setNewFolderName("");
    setShowCreateFolderModal(false);
  };

  const handleCreateListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    await createList({
      name: newListName.trim(),
      color: newListColor,
      folderId:
        newListFolderId && newListFolderId !== "unassigned"
          ? (newListFolderId as Id<"folders">)
          : undefined,
    });
    setNewListName("");
    setShowCreateListModal(false);
  };

  // Real folders & lists mapped for SidebarListTree (no dummy items)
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
    ...(lists.some((l) => !l.folderId)
      ? [
          {
            id: "unassigned",
            name: "My Lists",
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

  const selectedListObj = lists.find((l) => l._id === selectedListId);

  const focusInput = () => {
    const el = inputContainerRef.current?.querySelector("input");
    if (el) {
      el.focus();
    }
  };

  const priorityCheckboxBorders = {
    high: "border-rose-500 hover:bg-rose-500/10",
    medium: "border-amber-500 hover:bg-amber-500/10",
    low: "border-blue-500 hover:bg-blue-500/10",
    none: "border-neutral-600 hover:border-neutral-400",
  };

  return (
    <div className="flex h-screen w-full bg-[#121212] text-foreground overflow-hidden">
      {/* 1. Left Sidebar with Clean Smart Lists & Real Lists */}
      <Sidebar
        activeRoute="/tasks"
        showTasksSubSidebar={showSubSidebar}
        tasksSubSidebarProps={{
          smartCounts: {
            all: allTasks.filter((t) => t.status === "open").length,
            today: smartCounts?.today ?? 0,
            tomorrow: smartCounts?.tomorrow ?? 0,
            next7days: smartCounts?.next7Days ?? 0,
            inbox: smartCounts?.inbox ?? 0,
          },
          activeFilter: selectedListId ? undefined : smartFilter,
          onSelectFilter: (f) => {
            setSelectedListId(undefined);
            setSmartFilter(f);
          },
          foldersData: foldersData,
          activeListId: selectedListId,
          onSelectList: (lId) => setSelectedListId(lId),
          onCreateFolder: () => setShowCreateFolderModal(true),
          onCreateList: (fId) => {
            setNewListFolderId(fId);
            setShowCreateListModal(true);
          },
          onDeleteFolder: (fId) =>
            fId !== "unassigned" && removeFolder({ folderId: fId as Id<"folders"> }),
          onDeleteList: (lId) => removeList({ listId: lId as Id<"lists"> }),
        }}
      />

      {/* 2. Main Tasks Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#181818]">
        {/* Clean Header with Sidebar Expand/Collapse Icon */}
        <header className="px-6 py-4 border-b border-[#252525] flex items-center justify-between gap-4 shrink-0 bg-[#181818]">
          <div className="flex items-center gap-3">
            {/* Expand / Collapse Icon beside the title */}
            <button
              onClick={() => setShowSubSidebar(!showSubSidebar)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#252525] transition-colors cursor-pointer"
              title={showSubSidebar ? "Hide sub-sidebar" : "Show sub-sidebar"}
            >
              {showSubSidebar ? (
                <PanelLeftClose className="w-5 h-5" />
              ) : (
                <PanelLeftOpen className="w-5 h-5" />
              )}
            </button>

            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>{currentTitle}</span>
              {openTasks.length > 0 && (
                <span className="text-xs font-mono text-neutral-400 font-normal">
                  ({openTasks.length})
                </span>
              )}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* View Switcher: List vs Kanban only */}
            <div className="inline-flex rounded-lg border border-[#2D2D2D] bg-[#1E1E1E] p-0.5">
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-1.5 rounded-md text-xs transition-all cursor-pointer",
                  viewMode === "list"
                    ? "bg-[#2E3440] text-white shadow-xs"
                    : "text-neutral-400 hover:text-white"
                )}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("kanban")}
                className={cn(
                  "p-1.5 rounded-md text-xs transition-all cursor-pointer",
                  viewMode === "kanban"
                    ? "bg-[#2E3440] text-white shadow-xs"
                    : "text-neutral-400 hover:text-white"
                )}
                title="Kanban View"
              >
                <Kanban className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Tasks Body */}
        <div className="flex-1 flex overflow-hidden">
          <main className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6">
            {/* Pre-built NLP Task Input Bar */}
            <div className="max-w-3xl" ref={inputContainerRef}>
              <NLPTaskInput onSubmit={handleCreateTask} />
            </div>

            {/* View Mode 1: List View */}
            {viewMode === "list" && (
              <div className="max-w-3xl space-y-4">
                {/* Active Open Tasks */}
                <div className="space-y-1.5">
                  {openTasks.map((task) => (
                    <div
                      key={task._id}
                      onClick={() => setSelectedTaskId(task._id)}
                      className={cn(
                        "group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border bg-[#1E1E1E] border-[#2A2A2A] hover:border-primary/50 transition-all cursor-pointer select-none",
                        selectedTaskId === task._id && "border-primary ring-1 ring-primary/40"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {/* Square Checkbox with Priority Border */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            completeTask({ taskId: task._id });
                          }}
                          className={cn(
                            "w-4.5 h-4.5 rounded-[4px] border-2 flex items-center justify-center transition-all shrink-0 cursor-pointer",
                            priorityCheckboxBorders[task.priority] || priorityCheckboxBorders.none
                          )}
                        />
                        <span className="text-xs sm:text-sm font-medium text-neutral-200 truncate">
                          {task.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {task.dueDate && (
                          <span className="text-[11px] font-mono text-neutral-500">
                            {new Date(task.dueDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        )}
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
                          className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-rose-400 p-1 rounded transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Clean Centered Empty State matching user reference */}
                  {openTasks.length === 0 && completedTasks.length === 0 && (
                    <div className="py-20 flex flex-col items-center justify-center text-center space-y-4 select-none">
                      <div className="w-24 h-24 rounded-full bg-[#1E1E1E] border border-[#2D2D2D] flex items-center justify-center shadow-inner relative">
                        <Moon className="w-10 h-10 text-primary/80" />
                        <Sparkles className="w-4 h-4 text-amber-400 absolute top-4 right-4 animate-pulse" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-white">
                          No tasks {smartFilter === "today" ? "today" : `in ${currentTitle}`}
                        </h3>
                        <p className="text-xs text-neutral-400">
                          {smartFilter === "today"
                            ? "Enjoy your evening"
                            : "You're all caught up"}
                        </p>
                      </div>
                      <Button
                        variant="link"
                        onClick={focusInput}
                        className="text-primary text-xs font-semibold hover:underline cursor-pointer"
                      >
                        + Add task
                      </Button>
                    </div>
                  )}
                </div>

                {/* Completed Tasks Accordion */}
                {completedTasks.length > 0 && (
                  <div className="pt-4 border-t border-[#252525] space-y-2">
                    <span className="text-xs font-bold text-neutral-400">
                      Completed ({completedTasks.length})
                    </span>
                    <div className="space-y-1 opacity-60">
                      {completedTasks.map((task) => (
                        <div
                          key={task._id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg border border-[#252525] bg-[#1A1A1A] text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => uncompleteTask({ taskId: task._id })}
                              className="w-4 h-4 rounded-[4px] bg-primary text-primary-foreground flex items-center justify-center cursor-pointer"
                            >
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </button>
                            <span className="line-through text-neutral-400">
                              {task.title}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeTask({ taskId: task._id })}
                            className="text-neutral-500 hover:text-rose-400 cursor-pointer"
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl">
                {(["high", "medium", "low", "none"] as const).map((prio) => {
                  const columnTasks = displayedTasks.filter((t) => t.priority === prio);
                  return (
                    <div
                      key={prio}
                      className="rounded-xl border border-[#282828] bg-[#1E1E1E] p-3 space-y-3 min-h-[320px]"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-[#2D2D2D]">
                        <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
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

                        {columnTasks.length === 0 && (
                          <div className="py-8 text-center text-neutral-500 text-xs border border-dashed border-[#2D2D2D] rounded-lg">
                            No {prio} tasks
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>

          {/* 3. TaskDetailPanel Matching User Screenshot */}
          {selectedTaskId && singleTaskDetails && (
            <TaskDetailPanel
              isOpen={Boolean(selectedTaskId)}
              onClose={() => setSelectedTaskId(null)}
              title={singleTaskDetails.title}
              notes={singleTaskDetails.notes || ""}
              dueDate={singleTaskDetails.dueDate}
              priority={singleTaskDetails.priority}
              listName={selectedListObj?.name || "Inbox"}
              completed={singleTaskDetails.status === "completed"}
              subtasks={(singleTaskDetails.checklistItems || []).map((i) => ({
                id: i._id,
                text: i.text,
                done: i.done,
              }))}
              onToggleComplete={() => {
                if (singleTaskDetails.status === "completed") {
                  uncompleteTask({ taskId: selectedTaskId });
                } else {
                  completeTask({ taskId: selectedTaskId });
                }
              }}
              onDueDateChange={(dueTimestamp) =>
                updateTask({ taskId: selectedTaskId, patch: { dueDate: dueTimestamp } })
              }
              onPriorityChange={(newPriority) =>
                updateTask({ taskId: selectedTaskId, patch: { priority: newPriority } })
              }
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

      {/* In-App Custom Modal: Create Folder */}
      {showCreateFolderModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-[#1E1E1E] border border-[#2D2D2D] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-primary" />
                <span>New Folder</span>
              </h3>
              <button
                onClick={() => setShowCreateFolderModal(false)}
                className="text-neutral-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateFolderSubmit} className="space-y-4">
              <Input
                autoFocus
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Folder name (e.g. Work, Study)"
                className="bg-[#141414] border-[#2D2D2D] text-white"
              />

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowCreateFolderModal(false)}
                  className="text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="text-xs">
                  Create Folder
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* In-App Custom Modal: Create List */}
      {showCreateListModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-[#1E1E1E] border border-[#2D2D2D] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ListPlus className="w-4 h-4 text-primary" />
                <span>New List</span>
              </h3>
              <button
                onClick={() => setShowCreateListModal(false)}
                className="text-neutral-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateListSubmit} className="space-y-4">
              <Input
                autoFocus
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name (e.g. Groceries, Sprint 1)"
                className="bg-[#141414] border-[#2D2D2D] text-white"
              />

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                  List Color
                </label>
                <div className="flex items-center gap-2">
                  {[
                    "#3B82F6",
                    "#10B981",
                    "#F59E0B",
                    "#EF4444",
                    "#8B5CF6",
                    "#EC4899",
                  ].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewListColor(c)}
                      className={cn(
                        "w-6 h-6 rounded-full transition-transform cursor-pointer",
                        newListColor === c && "ring-2 ring-white scale-110"
                      )}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowCreateListModal(false)}
                  className="text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="text-xs">
                  Create List
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
