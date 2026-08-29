"use client";

import React, { useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/shared/layout";
import { NLPTaskInput } from "@/components/shared/inputs";
import { TaskDetailPanel } from "@/components/modules/task-components";
import { IconPickerPopover, RenderIcon } from "@/components/shared/icon-picker";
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
  ChevronDown,
  ChevronRight,
  Calendar,
  Layers,
  Plus,
} from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";

type ViewMode = "list" | "kanban";

export default function TasksPage() {
  const [smartFilter, setSmartFilter] = useState<string | undefined>("all");
  const [selectedListId, setSelectedListId] = useState<string | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);
  const [showSubSidebar, setShowSubSidebar] = useState(true);

  // Collapsible section map for "All" group view and Kanban columns
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  // In-app Modal States matching user screenshot 1 & 2
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderIcon, setNewFolderIcon] = useState("📁");
  const [newFolderColor, setNewFolderColor] = useState("#3B82F6");
  const [showFolderIconPicker, setShowFolderIconPicker] = useState(false);

  const [showCreateListModal, setShowCreateListModal] = useState(false);
  const [newListFolderId, setNewListFolderId] = useState<string | undefined>();
  const [newListName, setNewListName] = useState("");
  const [newListIcon, setNewListIcon] = useState("💼");
  const [newListColor, setNewListColor] = useState("#3B82F6");
  const [newListViewType, setNewListViewType] = useState<"list" | "kanban" | "timeline">("list");
  const [showListIconPicker, setShowListIconPicker] = useState(false);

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
  let currentTitle = "All";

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
        currentTitle = "All";
        displayedTasks = allTasks;
        break;
    }
  }

  const openTasks = displayedTasks.filter((t) => t.status === "open");
  const completedTasks = displayedTasks.filter((t) => t.status === "completed");

  // Grouping for "All" / Kanban columns matching image 1 & 2
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTomorrow = startOfToday + 86400000;
  const startOfDayAfterTomorrow = startOfTomorrow + 86400000;

  const todayGroupTasks = openTasks.filter(
    (t) => t.dueDate && t.dueDate >= startOfToday && t.dueDate < startOfTomorrow
  );
  const tomorrowGroupTasks = openTasks.filter(
    (t) => t.dueDate && t.dueDate >= startOfTomorrow && t.dueDate < startOfDayAfterTomorrow
  );
  const upcomingGroupTasks = openTasks.filter(
    (t) => t.dueDate && t.dueDate >= startOfDayAfterTomorrow
  );
  const noDateGroupTasks = openTasks.filter((t) => !t.dueDate);

  // Completed groups by section
  const todayCompletedTasks = completedTasks.filter(
    (t) => t.dueDate && t.dueDate >= startOfToday && t.dueDate < startOfTomorrow
  );
  const noDateCompletedTasks = completedTasks.filter((t) => !t.dueDate);
  const tomorrowCompletedTasks = completedTasks.filter(
    (t) => t.dueDate && t.dueDate >= startOfTomorrow && t.dueDate < startOfDayAfterTomorrow
  );
  const upcomingCompletedTasks = completedTasks.filter(
    (t) => t.dueDate && t.dueDate >= startOfDayAfterTomorrow
  );

  const todayFormatted = now.toLocaleDateString("en-US", {
    weekday: "long",
  }) + ", Today";

  const toggleSection = (sectionKey: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const handleCreateTask = async (
    title: string,
    date?: string,
    priority?: string,
    specificDueDate?: number
  ) => {
    let prio: "high" | "medium" | "low" | "none" = "none";
    if (priority === "high" || priority === "medium" || priority === "low") {
      prio = priority;
    }

    let dueTimeMs: number | undefined = specificDueDate;
    if (dueTimeMs === undefined) {
      if (date) {
        dueTimeMs = Date.now();
      } else if (smartFilter === "today") {
        dueTimeMs = Date.now();
      } else if (smartFilter === "tomorrow") {
        dueTimeMs = Date.now() + 86400000;
      }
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
    await createFolder({
      name: newFolderName.trim(),
      icon: newFolderIcon,
      color: newFolderColor,
    });
    setNewFolderName("");
    setShowCreateFolderModal(false);
  };

  const handleCreateListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    await createList({
      name: newListName.trim(),
      icon: newListIcon,
      color: newListColor,
      folderId:
        newListFolderId && newListFolderId !== "none"
          ? (newListFolderId as Id<"folders">)
          : undefined,
    });
    setNewListName("");
    setShowCreateListModal(false);
  };

  // Split lists into folder-nested lists vs root standalone lists (Requirement 6)
  const folderDataMapped = folders.map((f) => ({
    id: f._id,
    name: f.name,
    icon: f.icon || "📁",
    color: f.color,
    lists: lists
      .filter((l) => l.folderId === f._id)
      .map((l) => ({
        id: l._id,
        name: l.name,
        color: l.color,
        icon: l.icon || "📝",
      })),
  }));

  const standaloneListsMapped = lists
    .filter((l) => !l.folderId)
    .map((l) => ({
      id: l._id,
      name: l.name,
      color: l.color,
      icon: l.icon || "📝",
    }));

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

  // Helper to render individual task row matching list images
  const renderTaskRow = (task: Doc<"tasks">) => {
    const taskList = lists.find((l) => l._id === task.listId);
    const isCompleted = task.status === "completed";

    return (
      <div
        key={task._id}
        onClick={() => setSelectedTaskId(task._id)}
        className={cn(
          "group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border bg-[#1E1E1E] border-[#262626] hover:border-primary/50 transition-all cursor-pointer select-none",
          selectedTaskId === task._id && "border-primary ring-1 ring-primary/40",
          isCompleted && "opacity-60 bg-[#171717] border-[#222222]"
        )}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Square Priority-Colored Checkbox */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isCompleted) {
                uncompleteTask({ taskId: task._id });
              } else {
                completeTask({ taskId: task._id });
              }
            }}
            className={cn(
              "w-4.5 h-4.5 rounded-[4px] border-2 flex items-center justify-center transition-all shrink-0 cursor-pointer",
              isCompleted
                ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                : priorityCheckboxBorders[task.priority] || priorityCheckboxBorders.none
            )}
          >
            {isCompleted && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </button>

          <span
            className={cn(
              "text-xs sm:text-sm font-medium truncate",
              isCompleted ? "line-through text-neutral-500" : "text-neutral-200"
            )}
          >
            {task.title}
          </span>
        </div>

        {/* Right side: List Tag & Due Date badge */}
        <div className="flex items-center gap-2 text-xs">
          {/* List badge pill */}
          <span className="text-[11px] font-medium text-neutral-400 flex items-center gap-1">
            {taskList?.icon && <RenderIcon icon={taskList.icon} color={taskList.color} className="text-xs" />}
            <span>{taskList ? taskList.name : "Inbox"}</span>
          </span>

          {/* Due date indicator */}
          {task.dueDate && !isCompleted && (
            <span
              className={cn(
                "text-[11px] font-medium px-1.5 py-0.5 rounded flex items-center gap-1 font-sans",
                task.dueDate < startOfTomorrow
                  ? "text-blue-400"
                  : "text-amber-400"
              )}
            >
              <Calendar className="w-3 h-3" />
              <span>
                {task.dueDate < startOfTomorrow
                  ? "Today"
                  : task.dueDate < startOfDayAfterTomorrow
                  ? "Tomorrow"
                  : new Date(task.dueDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
              </span>
            </span>
          )}

          {/* Quick delete button on hover */}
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
    );
  };

  // Helper to render Kanban Card matching user screenshot 2
  const renderKanbanCard = (task: Doc<"tasks">) => {
    const taskList = lists.find((l) => l._id === task.listId);
    const isCompleted = task.status === "completed";

    return (
      <div
        key={task._id}
        onClick={() => setSelectedTaskId(task._id)}
        className={cn(
          "group rounded-2xl bg-[#1A1A1A] border border-[#262626] p-3.5 space-y-2 hover:border-primary/50 transition-all cursor-pointer select-none",
          selectedTaskId === task._id && "border-primary ring-1 ring-primary/40",
          isCompleted && "opacity-50 bg-[#141414] border-[#222222]"
        )}
      >
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isCompleted) {
                uncompleteTask({ taskId: task._id });
              } else {
                completeTask({ taskId: task._id });
              }
            }}
            className={cn(
              "w-4.5 h-4.5 rounded-[4px] border-2 flex items-center justify-center transition-all shrink-0 cursor-pointer mt-0.5",
              isCompleted
                ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                : priorityCheckboxBorders[task.priority] || priorityCheckboxBorders.none
            )}
          >
            {isCompleted && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </button>

          <div className="min-w-0 flex-1">
            <h4
              className={cn(
                "text-xs sm:text-sm font-semibold tracking-tight leading-snug truncate",
                isCompleted ? "line-through text-neutral-500" : "text-white"
              )}
            >
              {task.title}
            </h4>

            <div className="flex items-center gap-2 pt-1 text-[11px] text-neutral-400">
              {task.dueDate && (
                <span className="text-blue-400 font-medium">
                  {task.dueDate < startOfTomorrow
                    ? "Today"
                    : task.dueDate < startOfDayAfterTomorrow
                    ? "Tomorrow"
                    : new Date(task.dueDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                </span>
              )}
              <span className="text-neutral-500">{taskList ? taskList.name : "Inbox"}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const listColorOptions = [
    { label: "None", value: "none", color: "transparent" },
    { label: "Red", value: "#EF4444", color: "#EF4444" },
    { label: "Orange", value: "#F59E0B", color: "#F59E0B" },
    { label: "Yellow", value: "#EAB308", color: "#EAB308" },
    { label: "Lime", value: "#84CC16", color: "#84CC16" },
    { label: "Green", value: "#10B981", color: "#10B981" },
    { label: "Cyan", value: "#06B6D4", color: "#06B6D4" },
    { label: "Blue", value: "#3B82F6", color: "#3B82F6" },
    { label: "Purple", value: "#8B5CF6", color: "#8B5CF6" },
  ];

  return (
    <div className="flex h-screen w-full bg-[#121212] text-foreground overflow-hidden font-sans">
      {/* 1. Left Sidebar with Secondary neutral active item style and root-level standalone lists */}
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
          activeFilter: selectedListId ? "" : smartFilter,
          onSelectFilter: (f) => {
            setSelectedListId(undefined);
            setSmartFilter(f);
          },
          foldersData: folderDataMapped,
          standaloneLists: standaloneListsMapped,
          activeListId: selectedListId,
          onSelectList: (lId) => {
            setSmartFilter(undefined);
            setSelectedListId(lId);
          },
          onCreateFolder: () => setShowCreateFolderModal(true),
          onCreateList: (fId) => {
            setNewListFolderId(fId);
            setShowCreateListModal(true);
          },
          onDeleteFolder: (fId) => removeFolder({ folderId: fId as Id<"folders"> }),
          onDeleteList: (lId) => removeList({ listId: lId as Id<"lists"> }),
        }}
      />

      {/* 2. Main Tasks Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#181818]">
        {/* Header with Sidebar Expand/Collapse Icon */}
        <header className="px-6 py-4 border-b border-[#252525] flex items-center justify-between gap-4 shrink-0 bg-[#181818]">
          <div className="flex items-center gap-3">
            {/* Sidebar toggle icon matching image 2 [ |> ] */}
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
            {/* View Switcher: List vs Kanban */}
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
            {/* Quick Add Bar */}
            <div className="max-w-3xl" ref={inputContainerRef}>
              <NLPTaskInput onSubmit={handleCreateTask} />
            </div>

            {/* View Mode 1: List View with Collapsible Groups (Matching Image 1) */}
            {viewMode === "list" && (
              <div className="max-w-3xl space-y-5">
                {/* 1. Today Group Section */}
                {todayGroupTasks.length > 0 && (
                  <div className="space-y-2">
                    <button
                      onClick={() => toggleSection("today")}
                      className="flex items-center gap-2 text-xs font-bold text-neutral-300 hover:text-white cursor-pointer select-none"
                    >
                      {collapsedSections["today"] ? (
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                      )}
                      <span>{todayFormatted}</span>
                      <span className="text-neutral-500 font-mono text-[11px] font-normal">
                        {todayGroupTasks.length}
                      </span>
                    </button>

                    {!collapsedSections["today"] && (
                      <div className="space-y-1.5 pl-1">
                        {todayGroupTasks.map(renderTaskRow)}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Tomorrow Group Section */}
                {tomorrowGroupTasks.length > 0 && (
                  <div className="space-y-2">
                    <button
                      onClick={() => toggleSection("tomorrow")}
                      className="flex items-center gap-2 text-xs font-bold text-neutral-300 hover:text-white cursor-pointer select-none"
                    >
                      {collapsedSections["tomorrow"] ? (
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                      )}
                      <span>Tomorrow</span>
                      <span className="text-neutral-500 font-mono text-[11px] font-normal">
                        {tomorrowGroupTasks.length}
                      </span>
                    </button>

                    {!collapsedSections["tomorrow"] && (
                      <div className="space-y-1.5 pl-1">
                        {tomorrowGroupTasks.map(renderTaskRow)}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. Upcoming Group Section */}
                {upcomingGroupTasks.length > 0 && (
                  <div className="space-y-2">
                    <button
                      onClick={() => toggleSection("upcoming")}
                      className="flex items-center gap-2 text-xs font-bold text-neutral-300 hover:text-white cursor-pointer select-none"
                    >
                      {collapsedSections["upcoming"] ? (
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                      )}
                      <span>Upcoming</span>
                      <span className="text-neutral-500 font-mono text-[11px] font-normal">
                        {upcomingGroupTasks.length}
                      </span>
                    </button>

                    {!collapsedSections["upcoming"] && (
                      <div className="space-y-1.5 pl-1">
                        {upcomingGroupTasks.map(renderTaskRow)}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. No Date Group Section (Inbox tasks) */}
                {noDateGroupTasks.length > 0 && (
                  <div className="space-y-2">
                    <button
                      onClick={() => toggleSection("nodate")}
                      className="flex items-center gap-2 text-xs font-bold text-neutral-300 hover:text-white cursor-pointer select-none"
                    >
                      {collapsedSections["nodate"] ? (
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                      )}
                      <span>No Date</span>
                      <span className="text-neutral-500 font-mono text-[11px] font-normal">
                        {noDateGroupTasks.length}
                      </span>
                    </button>

                    {!collapsedSections["nodate"] && (
                      <div className="space-y-1.5 pl-1">
                        {noDateGroupTasks.map(renderTaskRow)}
                      </div>
                    )}
                  </div>
                )}

                {/* Empty State */}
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

                {/* 5. Completed Tasks Section (Collapsible) */}
                {completedTasks.length > 0 && (
                  <div className="pt-4 border-t border-[#252525] space-y-2">
                    <button
                      onClick={() => toggleSection("completed")}
                      className="flex items-center gap-2 text-xs font-bold text-neutral-400 hover:text-white cursor-pointer select-none"
                    >
                      {collapsedSections["completed"] ? (
                        <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                      )}
                      <span>Completed</span>
                      <span className="text-neutral-500 font-mono text-[11px] font-normal">
                        {completedTasks.length}
                      </span>
                    </button>

                    {!collapsedSections["completed"] && (
                      <div className="space-y-1.5 pl-1">
                        {completedTasks.map(renderTaskRow)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* View Mode 2: Kanban View (Matching User Screenshot 2) */}
            {viewMode === "kanban" && (
              <div className="flex items-start gap-4 overflow-x-auto custom-scrollbar pb-6">
                {/* Column 1: Saturday, Today */}
                <div className="w-72 shrink-0 space-y-3">
                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white tracking-tight">
                        {todayFormatted}
                      </span>
                      <span className="text-neutral-500 font-mono text-[11px]">
                        {todayGroupTasks.length}
                      </span>
                    </div>
                    <button
                      onClick={() => handleCreateTask("New Task", undefined, undefined, Date.now())}
                      className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] transition-colors cursor-pointer"
                      title="Add task to Today"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Active Cards */}
                  <div className="space-y-2.5">
                    {todayGroupTasks.map(renderKanbanCard)}
                  </div>

                  {/* Collapsible Completed in Today column */}
                  {todayCompletedTasks.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <button
                        onClick={() => toggleSection("kanban-today-completed")}
                        className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white cursor-pointer select-none"
                      >
                        {collapsedSections["kanban-today-completed"] ? (
                          <ChevronRight className="w-3 h-3 text-neutral-500" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-neutral-500" />
                        )}
                        <span>Completed</span>
                        <span className="text-neutral-500 font-mono text-[10px]">
                          {todayCompletedTasks.length}
                        </span>
                      </button>

                      {!collapsedSections["kanban-today-completed"] && (
                        <div className="space-y-2">
                          {todayCompletedTasks.map(renderKanbanCard)}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Column 2: No Date (Inbox) */}
                <div className="w-72 shrink-0 space-y-3">
                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white tracking-tight">
                        No Date
                      </span>
                      <span className="text-neutral-500 font-mono text-[11px]">
                        {noDateGroupTasks.length}
                      </span>
                    </div>
                    <button
                      onClick={() => handleCreateTask("New Task", undefined, undefined, undefined)}
                      className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] transition-colors cursor-pointer"
                      title="Add task with No Date"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Active Cards */}
                  <div className="space-y-2.5">
                    {noDateGroupTasks.map(renderKanbanCard)}
                  </div>

                  {/* Collapsible Completed in No Date column */}
                  {noDateCompletedTasks.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <button
                        onClick={() => toggleSection("kanban-nodate-completed")}
                        className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white cursor-pointer select-none"
                      >
                        {collapsedSections["kanban-nodate-completed"] ? (
                          <ChevronRight className="w-3 h-3 text-neutral-500" />
                        ) : (
                          <ChevronDown className="w-3 h-3 text-neutral-500" />
                        )}
                        <span>Completed</span>
                        <span className="text-neutral-500 font-mono text-[10px]">
                          {noDateCompletedTasks.length}
                        </span>
                      </button>

                      {!collapsedSections["kanban-nodate-completed"] && (
                        <div className="space-y-2">
                          {noDateCompletedTasks.map(renderKanbanCard)}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Column 3: Tomorrow (if any) */}
                {(tomorrowGroupTasks.length > 0 || tomorrowCompletedTasks.length > 0) && (
                  <div className="w-72 shrink-0 space-y-3">
                    <div className="flex items-center justify-between pb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white tracking-tight">
                          Tomorrow
                        </span>
                        <span className="text-neutral-500 font-mono text-[11px]">
                          {tomorrowGroupTasks.length}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCreateTask("New Task", undefined, undefined, Date.now() + 86400000)}
                        className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] transition-colors cursor-pointer"
                        title="Add task to Tomorrow"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {tomorrowGroupTasks.map(renderKanbanCard)}
                    </div>

                    {tomorrowCompletedTasks.length > 0 && (
                      <div className="pt-2 space-y-2">
                        <button
                          onClick={() => toggleSection("kanban-tomorrow-completed")}
                          className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white cursor-pointer select-none"
                        >
                          {collapsedSections["kanban-tomorrow-completed"] ? (
                            <ChevronRight className="w-3 h-3 text-neutral-500" />
                          ) : (
                            <ChevronDown className="w-3 h-3 text-neutral-500" />
                          )}
                          <span>Completed</span>
                          <span className="text-neutral-500 font-mono text-[10px]">
                            {tomorrowCompletedTasks.length}
                          </span>
                        </button>

                        {!collapsedSections["kanban-tomorrow-completed"] && (
                          <div className="space-y-2">
                            {tomorrowCompletedTasks.map(renderKanbanCard)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Column 4: Upcoming (if any) */}
                {(upcomingGroupTasks.length > 0 || upcomingCompletedTasks.length > 0) && (
                  <div className="w-72 shrink-0 space-y-3">
                    <div className="flex items-center justify-between pb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white tracking-tight">
                          Upcoming
                        </span>
                        <span className="text-neutral-500 font-mono text-[11px]">
                          {upcomingGroupTasks.length}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCreateTask("New Task", undefined, undefined, Date.now() + 2 * 86400000)}
                        className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] transition-colors cursor-pointer"
                        title="Add task to Upcoming"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {upcomingGroupTasks.map(renderKanbanCard)}
                    </div>

                    {upcomingCompletedTasks.length > 0 && (
                      <div className="pt-2 space-y-2">
                        <button
                          onClick={() => toggleSection("kanban-upcoming-completed")}
                          className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white cursor-pointer select-none"
                        >
                          {collapsedSections["kanban-upcoming-completed"] ? (
                            <ChevronRight className="w-3 h-3 text-neutral-500" />
                          ) : (
                            <ChevronDown className="w-3 h-3 text-neutral-500" />
                          )}
                          <span>Completed</span>
                          <span className="text-neutral-500 font-mono text-[10px]">
                            {upcomingCompletedTasks.length}
                          </span>
                        </button>

                        {!collapsedSections["kanban-upcoming-completed"] && (
                          <div className="space-y-2">
                            {upcomingCompletedTasks.map(renderKanbanCard)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </main>

          {/* 3. TaskDetailPanel Matching User Screenshot 1 (Appears in both List and Kanban view) */}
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

      {/* In-App Custom Modal: Edit / New List Dialog (Matching Image 1) */}
      {showCreateListModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-[380px] rounded-2xl bg-[#1A1A1A] border border-[#2D2D2D] p-5 shadow-2xl space-y-4 select-none">
            <h3 className="text-center text-sm font-bold text-white tracking-wide">
              {newListFolderId ? "New List in Folder" : "New List"}
            </h3>

            <form onSubmit={handleCreateListSubmit} className="space-y-4">
              {/* Top Name Row with Icon Button Trigger */}
              <div className="relative flex items-center gap-2 p-1.5 rounded-xl bg-[#121212] border border-[#2D2D2D] focus-within:border-blue-500/80">
                <button
                  type="button"
                  onClick={() => setShowListIconPicker(!showListIconPicker)}
                  className="w-9 h-9 rounded-lg bg-[#222222] border border-[#333333] hover:bg-[#2A2A2A] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
                  title="Pick Icon"
                >
                  <RenderIcon icon={newListIcon} color={newListColor} className="text-lg" />
                </button>

                <input
                  autoFocus
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="List name (e.g. Work, Groceries)"
                  className="w-full bg-transparent border-none outline-none text-xs sm:text-sm font-medium text-white placeholder:text-neutral-600 pr-2"
                />

                {/* Floating IconPickerPopover */}
                {showListIconPicker && (
                  <div className="absolute left-0 top-full mt-2 z-50">
                    <IconPickerPopover
                      selectedIcon={newListIcon}
                      selectedColor={newListColor}
                      onSelect={(ic) => {
                        setNewListIcon(ic);
                        setShowListIconPicker(false);
                      }}
                      onClose={() => setShowListIconPicker(false)}
                    />
                  </div>
                )}
              </div>

              {/* 1. List Color Row */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-400 font-medium shrink-0">List Color</span>
                <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                  {listColorOptions.map((co) => (
                    <button
                      key={co.value}
                      type="button"
                      onClick={() => setNewListColor(co.value)}
                      className={cn(
                        "w-5 h-5 rounded-full transition-transform cursor-pointer flex items-center justify-center shrink-0",
                        newListColor === co.value && "ring-2 ring-blue-500 ring-offset-2 ring-offset-[#1A1A1A] scale-110"
                      )}
                      style={{
                        backgroundColor: co.value === "none" ? "#333333" : co.color,
                      }}
                      title={co.label}
                    >
                      {co.value === "none" && <X className="w-3 h-3 text-neutral-500" />}
                    </button>
                  ))}
                  {/* Rainbow Gradient Swatch */}
                  <button
                    type="button"
                    onClick={() => setNewListColor("rainbow")}
                    className={cn(
                      "w-5 h-5 rounded-full transition-transform cursor-pointer shrink-0",
                      newListColor === "rainbow" && "ring-2 ring-blue-500 ring-offset-2 ring-offset-[#1A1A1A] scale-110"
                    )}
                    style={{
                      background: "linear-gradient(135deg, #FF6B6B, #4ECDC4, #FFE66D)",
                    }}
                    title="Rainbow Gradient"
                  />
                </div>
              </div>

              {/* 2. View Type Row */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-400 font-medium shrink-0">View Type</span>
                <div className="flex items-center gap-1 bg-[#121212] p-1 rounded-lg border border-[#282828]">
                  <button
                    type="button"
                    onClick={() => setNewListViewType("list")}
                    className={cn(
                      "p-1.5 rounded-md transition-all cursor-pointer",
                      newListViewType === "list"
                        ? "bg-[#252525] text-blue-400 border border-blue-500/40 shadow-xs"
                        : "text-neutral-500 hover:text-white"
                    )}
                    title="List View"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewListViewType("kanban")}
                    className={cn(
                      "p-1.5 rounded-md transition-all cursor-pointer",
                      newListViewType === "kanban"
                        ? "bg-[#252525] text-blue-400 border border-blue-500/40 shadow-xs"
                        : "text-neutral-500 hover:text-white"
                    )}
                    title="Kanban View"
                  >
                    <Kanban className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewListViewType("timeline")}
                    className={cn(
                      "p-1.5 rounded-md transition-all cursor-pointer",
                      newListViewType === "timeline"
                        ? "bg-[#252525] text-blue-400 border border-blue-500/40 shadow-xs"
                        : "text-neutral-500 hover:text-white"
                    )}
                    title="Timeline View"
                  >
                    <Layers className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 3. Folder Row (Standalone vs Nested) */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-400 font-medium shrink-0">Folder</span>
                <select
                  value={newListFolderId || "none"}
                  onChange={(e) =>
                    setNewListFolderId(e.target.value === "none" ? undefined : e.target.value)
                  }
                  className="bg-[#121212] border border-[#2D2D2D] text-neutral-200 text-xs rounded-lg px-3 py-1.5 outline-none cursor-pointer min-w-[150px] text-right"
                >
                  <option value="none">None (Standalone)</option>
                  {folders.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.icon || "📁"} {f.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 4. List Type Row */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-400 font-medium shrink-0">List Type</span>
                <div className="text-neutral-300 bg-[#121212] border border-[#2D2D2D] px-3 py-1.5 rounded-lg text-xs">
                  Task List
                </div>
              </div>

              {/* 5. Show in Smart List Row */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-400 font-medium shrink-0">Show in Smart List</span>
                <div className="text-neutral-300 bg-[#121212] border border-[#2D2D2D] px-3 py-1.5 rounded-lg text-xs">
                  All tasks
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#282828]">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowCreateListModal(false);
                    setShowListIconPicker(false);
                  }}
                  className="text-xs text-neutral-400 hover:text-white px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 rounded-lg shadow-sm"
                >
                  Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* In-App Custom Modal: Edit / New Folder Dialog */}
      {showCreateFolderModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-[360px] rounded-2xl bg-[#1A1A1A] border border-[#2D2D2D] p-5 shadow-2xl space-y-4 select-none">
            <h3 className="text-center text-sm font-bold text-white tracking-wide">
              New Folder
            </h3>

            <form onSubmit={handleCreateFolderSubmit} className="space-y-4">
              {/* Folder Name Row with Icon Button */}
              <div className="relative flex items-center gap-2 p-1.5 rounded-xl bg-[#121212] border border-[#2D2D2D] focus-within:border-blue-500/80">
                <button
                  type="button"
                  onClick={() => setShowFolderIconPicker(!showFolderIconPicker)}
                  className="w-9 h-9 rounded-lg bg-[#222222] border border-[#333333] hover:bg-[#2A2A2A] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
                  title="Pick Icon"
                >
                  <RenderIcon icon={newFolderIcon} color={newFolderColor} className="text-lg" />
                </button>

                <input
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name (e.g. Academic, Work)"
                  className="w-full bg-transparent border-none outline-none text-xs sm:text-sm font-medium text-white placeholder:text-neutral-600 pr-2"
                />

                {/* Floating IconPickerPopover */}
                {showFolderIconPicker && (
                  <div className="absolute left-0 top-full mt-2 z-50">
                    <IconPickerPopover
                      selectedIcon={newFolderIcon}
                      selectedColor={newFolderColor}
                      onSelect={(ic) => {
                        setNewFolderIcon(ic);
                        setShowFolderIconPicker(false);
                      }}
                      onClose={() => setShowFolderIconPicker(false)}
                    />
                  </div>
                )}
              </div>

              {/* Folder Color Row */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-400 font-medium shrink-0">Folder Color</span>
                <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                  {listColorOptions.map((co) => (
                    <button
                      key={co.value}
                      type="button"
                      onClick={() => setNewFolderColor(co.value)}
                      className={cn(
                        "w-5 h-5 rounded-full transition-transform cursor-pointer flex items-center justify-center shrink-0",
                        newFolderColor === co.value && "ring-2 ring-blue-500 ring-offset-2 ring-offset-[#1A1A1A] scale-110"
                      )}
                      style={{
                        backgroundColor: co.value === "none" ? "#333333" : co.color,
                      }}
                      title={co.label}
                    >
                      {co.value === "none" && <X className="w-3 h-3 text-neutral-500" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#282828]">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowCreateFolderModal(false);
                    setShowFolderIconPicker(false);
                  }}
                  className="text-xs text-neutral-400 hover:text-white px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 rounded-lg shadow-sm"
                >
                  Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
