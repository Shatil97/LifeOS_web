"use client";

import React, { useState, useRef, useMemo } from "react";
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
  Search,
  SlidersHorizontal,
  Folder,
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
  const [searchQuery, setSearchQuery] = useState("");

  // Collapsible section map for List groups and Kanban columns
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  // List-Scoped Sections (Each List & Inbox has its own isolated sections, defaulting to ["No Section"])
  const [sectionsByList, setSectionsByList] = useState<Record<string, string[]>>({
    inbox: ["No Section"],
  });
  const [taskSectionMap, setTaskSectionMap] = useState<Record<string, string>>({});
  const [editingSectionIdx, setEditingSectionIdx] = useState<number | null>(null);
  const [editingSectionName, setEditingSectionName] = useState("");
  const [newSectionName, setNewSectionName] = useState("");
  const [showAddSectionInput, setShowAddSectionInput] = useState(false);

  // In-app Modal States
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [editingFolderId, setEditingFolderId] = useState<Id<"folders"> | null>(null);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderIcon, setNewFolderIcon] = useState("📁");
  const [newFolderColor, setNewFolderColor] = useState("#3B82F6");
  const [showFolderIconPicker, setShowFolderIconPicker] = useState(false);

  const [showCreateListModal, setShowCreateListModal] = useState(false);
  const [editingListId, setEditingListId] = useState<Id<"lists"> | null>(null);
  const [newListFolderId, setNewListFolderId] = useState<string | undefined>();
  const [newListName, setNewListName] = useState("");
  const [newListIcon, setNewListIcon] = useState("lucide:briefcase");
  const [newListColor, setNewListColor] = useState("#3B82F6");
  const [newListViewType, setNewListViewType] = useState<"list" | "kanban" | "timeline">("list");
  const [showListIconPicker, setShowListIconPicker] = useState(false);

  // Drag-to-Group Modal with Icon Picker
  const [groupModalState, setGroupModalState] = useState<{
    isOpen: boolean;
    draggedListId?: string;
    targetListId?: string;
    folderName: string;
    folderIcon: string;
    folderColor: string;
    showIconPicker: boolean;
  }>({
    isOpen: false,
    folderName: "New Group",
    folderIcon: "📁",
    folderColor: "#3B82F6",
    showIconPicker: false,
  });

  const inputContainerRef = useRef<HTMLDivElement>(null);

  // Client-side exact midnight calculation for timezone synchronization
  const now = new Date();
  const clientStartOfToday = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, []);

  // Convex Live Queries with clientStartOfToday passed for 100% accurate count matching
  const allTasksRaw = useQuery(api.tasks.listAll, {}) || [];
  const todayTasksRaw =
    useQuery(api.tasks.listToday, { clientStartOfToday }) || [];
  const tomorrowTasksRaw =
    useQuery(api.tasks.listTomorrow, { clientStartOfToday }) || [];
  const next7DaysTasksRaw =
    useQuery(api.tasks.listNext7Days, { clientStartOfToday }) || [];
  const smartCounts = useQuery(api.tasks.getSmartCounts, { clientStartOfToday });

  const folders = useQuery(api.folders.listFolders) || [];
  const lists = useQuery(api.lists.listLists) || [];
  const allProjects = useQuery(api.projects.list, {}) || [];

  // Local optimistic overrides map for zero-lag instant UI responsiveness
  const [optimisticOverrides, setOptimisticOverrides] = useState<
    Record<string, Partial<Doc<"tasks">>>
  >({});

  // Convex Live Mutations
  const createTask = useMutation(api.tasks.create);
  const updateTask = useMutation(api.tasks.update);
  const completeTask = useMutation(api.tasks.complete);
  const uncompleteTask = useMutation(api.tasks.uncomplete);
  const removeTask = useMutation(api.tasks.remove);
  const createFolder = useMutation(api.folders.createFolder);
  const removeFolder = useMutation(api.folders.removeFolder);
  const renameFolder = useMutation(api.folders.renameFolder);
  const createList = useMutation(api.lists.createList);
  const updateList = useMutation(api.lists.updateList);
  const removeList = useMutation(api.lists.removeList);

  const addChecklistItem = useMutation(api.tasks.addChecklistItem);
  const toggleChecklistItem = useMutation(api.tasks.toggleChecklistItem);
  const removeChecklistItem = useMutation(api.tasks.removeChecklistItem);

  const singleTaskDetails = useQuery(
    api.tasks.get,
    selectedTaskId ? { taskId: selectedTaskId } : "skip"
  );

  // Apply optimistic overrides on all tasks for immediate frontend feedback
  const allTasks = allTasksRaw.map((t) => ({
    ...t,
    ...(optimisticOverrides[t._id] || {}),
  }));
  const todayTasks = todayTasksRaw.map((t) => ({
    ...t,
    ...(optimisticOverrides[t._id] || {}),
  }));
  const tomorrowTasks = tomorrowTasksRaw.map((t) => ({
    ...t,
    ...(optimisticOverrides[t._id] || {}),
  }));
  const next7DaysTasks = next7DaysTasksRaw.map((t) => ({
    ...t,
    ...(optimisticOverrides[t._id] || {}),
  }));

  // Determine displayed tasks based on filter / list
  let rawTasks: Doc<"tasks">[] = [];
  let currentTitle = "All";

  if (selectedListId) {
    const list = lists.find((l) => l._id === selectedListId);
    currentTitle = list ? list.name : "Custom List";
    rawTasks = allTasks.filter((t) => t.listId === selectedListId);
  } else {
    switch (smartFilter) {
      case "all":
        currentTitle = "All";
        rawTasks = allTasks;
        break;
      case "today":
        currentTitle = "Today";
        rawTasks = todayTasks;
        break;
      case "tomorrow":
        currentTitle = "Tomorrow";
        rawTasks = tomorrowTasks;
        break;
      case "next7days":
        currentTitle = "Next 7 Days";
        rawTasks = next7DaysTasks;
        break;
      case "inbox":
        currentTitle = "Inbox";
        rawTasks = allTasks.filter((t) => !t.listId && !t.dueDate);
        break;
      default:
        currentTitle = "All";
        rawTasks = allTasks;
        break;
    }
  }

  // Current scope key for list-scoped sections (Default strictly to ["No Section"])
  const currentScopeKey = selectedListId ? selectedListId : "inbox";
  const currentSections = sectionsByList[currentScopeKey] || ["No Section"];

  // Filter tasks with Search Query if provided
  const displayedTasks = searchQuery.trim()
    ? rawTasks.filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : rawTasks;

  const openTasks = displayedTasks.filter((t) => t.status === "open");
  const completedTasks = displayedTasks.filter((t) => t.status === "completed");

  // Date boundaries
  const startOfToday = clientStartOfToday;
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

  // Completed groups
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

  // Instant optimistic handlers
  const handleOptimisticComplete = (taskId: Id<"tasks">, willComplete: boolean) => {
    setOptimisticOverrides((prev) => ({
      ...prev,
      [taskId]: { status: willComplete ? "completed" : "open" },
    }));

    if (willComplete) {
      completeTask({ taskId });
    } else {
      uncompleteTask({ taskId });
    }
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
        if (date.toLowerCase().includes("today")) {
          dueTimeMs = clientStartOfToday + 12 * 3600 * 1000;
        } else if (date.toLowerCase().includes("tomorrow")) {
          dueTimeMs = clientStartOfToday + 86400000 + 12 * 3600 * 1000;
        } else {
          dueTimeMs = clientStartOfToday + 12 * 3600 * 1000;
        }
      } else if (smartFilter === "today") {
        dueTimeMs = clientStartOfToday + 12 * 3600 * 1000;
      } else if (smartFilter === "tomorrow") {
        dueTimeMs = clientStartOfToday + 86400000 + 12 * 3600 * 1000;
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

    if (editingFolderId) {
      await renameFolder({
        folderId: editingFolderId,
        name: newFolderName.trim(),
      });
      setEditingFolderId(null);
    } else {
      await createFolder({
        name: newFolderName.trim(),
        icon: newFolderIcon,
        color: newFolderColor,
      });
    }

    setNewFolderName("");
    setShowCreateFolderModal(false);
  };

  const handleCreateListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    if (editingListId) {
      await updateList({
        listId: editingListId,
        name: newListName.trim(),
        icon: newListIcon,
        color: newListColor,
        folderId: newListFolderId && newListFolderId !== "none" ? (newListFolderId as Id<"folders">) : null,
      });
      setEditingListId(null);
    } else {
      await createList({
        name: newListName.trim(),
        icon: newListIcon,
        color: newListColor,
        folderId:
          newListFolderId && newListFolderId !== "none"
            ? (newListFolderId as Id<"folders">)
            : undefined,
      });
    }

    setNewListName("");
    setShowCreateListModal(false);
  };

  // Group 2 lists into a new folder with custom icon and name
  const handleConfirmGroupLists = async () => {
    if (!groupModalState.folderName.trim() || !groupModalState.draggedListId || !groupModalState.targetListId) return;

    const newFolderId = await createFolder({
      name: groupModalState.folderName.trim(),
      icon: groupModalState.folderIcon,
      color: groupModalState.folderColor,
    });

    await updateList({
      listId: groupModalState.draggedListId as Id<"lists">,
      folderId: newFolderId,
    });

    await updateList({
      listId: groupModalState.targetListId as Id<"lists">,
      folderId: newFolderId,
    });

    setGroupModalState({
      isOpen: false,
      folderName: "",
      folderIcon: "📁",
      folderColor: "#3B82F6",
      showIconPicker: false,
    });
  };

  // HTML5 Drag and Drop for Kanban tasks with 0ms optimistic update
  const handleDropTask = async (
    e: React.DragEvent,
    targetType: "today" | "tomorrow" | "nodate" | "specific",
    specificTimestamp?: number
  ) => {
    e.preventDefault();
    const taskIdStr = e.dataTransfer.getData("text/task-id");
    if (!taskIdStr) return;

    const taskId = taskIdStr as Id<"tasks">;
    let newDueDate: number | undefined = undefined;

    if (targetType === "today") {
      newDueDate = clientStartOfToday + 12 * 3600 * 1000;
    } else if (targetType === "tomorrow") {
      newDueDate = clientStartOfToday + 86400000 + 12 * 3600 * 1000;
    } else if (targetType === "specific") {
      newDueDate = specificTimestamp;
    } else if (targetType === "nodate") {
      newDueDate = undefined;
    }

    setOptimisticOverrides((prev) => ({
      ...prev,
      [taskId]: { dueDate: newDueDate },
    }));

    await updateTask({
      taskId,
      patch: { dueDate: newDueDate },
    });
  };

  // Split lists into folder-nested lists vs root standalone lists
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

  // Helper to render individual task row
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
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOptimisticComplete(task._id, !isCompleted);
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

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[11px] font-medium text-neutral-400 flex items-center gap-1">
            {taskList?.icon && <RenderIcon icon={taskList.icon} color={taskList.color} className="text-xs" />}
            <span>{taskList ? taskList.name : "Inbox"}</span>
          </span>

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

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeTask({ taskId: task._id });
            }}
            className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-rose-400 p-1 rounded transition-all cursor-pointer"
            title="Delete task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  // Helper to render Draggable Kanban Card
  const renderKanbanCard = (task: Doc<"tasks">) => {
    const taskList = lists.find((l) => l._id === task.listId);
    const isCompleted = task.status === "completed";

    return (
      <div
        key={task._id}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/task-id", task._id);
        }}
        onClick={() => setSelectedTaskId(task._id)}
        className={cn(
          "group rounded-2xl bg-[#1A1A1A] border border-[#262626] p-3.5 space-y-2 hover:border-primary/50 transition-all cursor-grab active:cursor-grabbing select-none",
          selectedTaskId === task._id && "border-primary ring-1 ring-primary/40",
          isCompleted && "opacity-50 bg-[#141414] border-[#222222]"
        )}
      >
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOptimisticComplete(task._id, !isCompleted);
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

  // Helper to generate Next 7 Days date columns/sections
  const next7DaysArray = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfToday + i * 86400000);
    const dayStart = d.getTime();
    const dayEnd = dayStart + 86400000;
    const label =
      i === 0
        ? todayFormatted
        : i === 1
        ? "Tomorrow"
        : d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    return {
      index: i,
      timestamp: dayStart,
      label,
      openTasks: openTasks.filter((t) => t.dueDate && t.dueDate >= dayStart && t.dueDate < dayEnd),
      completedTasks: completedTasks.filter((t) => t.dueDate && t.dueDate >= dayStart && t.dueDate < dayEnd),
    };
  });

  return (
    <div className="flex h-screen w-full bg-[#121212] text-foreground overflow-hidden font-sans">
      {/* 1. Left Sidebar with Context Menu & Drag-to-Group */}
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
          onCreateFolder: () => {
            setEditingFolderId(null);
            setNewFolderName("");
            setShowCreateFolderModal(true);
          },
          onCreateList: (fId) => {
            setEditingListId(null);
            setNewListName("");
            setNewListFolderId(fId);
            setShowCreateListModal(true);
          },
          onEditFolder: (f) => {
            setEditingFolderId(f.id as Id<"folders">);
            setNewFolderName(f.name);
            setNewFolderIcon(f.icon || "📁");
            setNewFolderColor(f.color || "#3B82F6");
            setShowCreateFolderModal(true);
          },
          onEditList: (l) => {
            setEditingListId(l.id as Id<"lists">);
            setNewListName(l.name);
            setNewListIcon(l.icon || "lucide:briefcase");
            setNewListColor(l.color || "#3B82F6");
            setShowCreateListModal(true);
          },
          onDeleteFolder: (fId) => removeFolder({ folderId: fId as Id<"folders"> }),
          onDeleteList: (lId) => removeList({ listId: lId as Id<"lists"> }),
          onGroupLists: (draggedId, targetId) => {
            setGroupModalState({
              isOpen: true,
              draggedListId: draggedId,
              targetListId: targetId,
              folderName: "New Group",
              folderIcon: "📁",
              folderColor: "#3B82F6",
              showIconPicker: false,
            });
          },
        }}
      />

      {/* 2. Main Tasks Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#181818]">
        {/* Header with Search Bar on the Right side beside View Switcher */}
        <header className="px-6 py-3.5 border-b border-[#252525] flex items-center justify-between gap-4 shrink-0 bg-[#181818]">
          <div className="flex items-center gap-3">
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

          {/* Right Area: Search Bar + View Switcher */}
          <div className="flex items-center gap-3">
            {/* Search Bar positioned directly to the left of view switcher */}
            <div className="relative w-52 sm:w-64">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="w-full bg-[#121212] border border-[#2A2A2A] text-xs text-white placeholder:text-neutral-500 rounded-lg pl-8.5 pr-8 py-1.5 outline-none focus:border-primary/50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* View Switcher: List vs Kanban (Neutral Gray theme, no blue) */}
            <div className="inline-flex rounded-lg border border-[#2D2D2D] bg-[#1E1E1E] p-0.5 shrink-0">
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-1.5 rounded-md text-xs transition-all cursor-pointer",
                  viewMode === "list"
                    ? "bg-[#2A2A2A] text-white shadow-xs"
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
                    ? "bg-[#2A2A2A] text-white shadow-xs"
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

            {/* View Mode 1: List View with Collapsible Groups */}
            {viewMode === "list" && (
              <div className="max-w-3xl space-y-5">
                {/* Special Case: Next 7 Days in List View */}
                {smartFilter === "next7days" ? (
                  next7DaysArray.map((dayItem) => {
                    const isCollapsed = Boolean(collapsedSections[`list-n7d-${dayItem.index}`]);
                    const dayTotal = dayItem.openTasks.length + dayItem.completedTasks.length;
                    if (dayTotal === 0) return null;

                    return (
                      <div key={dayItem.index} className="space-y-2">
                        <button
                          onClick={() => toggleSection(`list-n7d-${dayItem.index}`)}
                          className="flex items-center gap-2 text-xs font-bold text-neutral-300 hover:text-white cursor-pointer select-none"
                        >
                          {isCollapsed ? (
                            <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                          )}
                          <span>{dayItem.label}</span>
                          <span className="text-neutral-500 font-mono text-[11px] font-normal">
                            {dayItem.openTasks.length}
                          </span>
                        </button>

                        {!isCollapsed && (
                          <div className="space-y-1.5 pl-1">
                            {dayItem.openTasks.map(renderTaskRow)}
                            {dayItem.completedTasks.map(renderTaskRow)}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <>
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

                    {/* 5. Completed Tasks Section */}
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
                  </>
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
              </div>
            )}

            {/* View Mode 2: Kanban View (Strict Structure per View Mode) */}
            {viewMode === "kanban" && (
              <div className="flex items-start gap-4 overflow-x-auto custom-scrollbar pb-6">
                {/* Mode A: Today View -> Single Today Column */}
                {smartFilter === "today" && (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDropTask(e, "today")}
                    className="w-80 shrink-0 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white tracking-tight">{todayFormatted}</span>
                        <span className="text-neutral-500 font-mono text-[11px]">{todayGroupTasks.length}</span>
                      </div>
                      <button
                        onClick={() => handleCreateTask("New Task", undefined, undefined, clientStartOfToday + 12 * 3600 * 1000)}
                        className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] cursor-pointer"
                        title="Add task to Today"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-2.5 min-h-[100px]">{todayGroupTasks.map(renderKanbanCard)}</div>
                  </div>
                )}

                {/* Mode B: Tomorrow View -> Single Tomorrow Column */}
                {smartFilter === "tomorrow" && (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDropTask(e, "tomorrow")}
                    className="w-80 shrink-0 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white tracking-tight">Tomorrow</span>
                        <span className="text-neutral-500 font-mono text-[11px]">{tomorrowGroupTasks.length}</span>
                      </div>
                      <button
                        onClick={() => handleCreateTask("New Task", undefined, undefined, clientStartOfToday + 86400000 + 12 * 3600 * 1000)}
                        className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] cursor-pointer"
                        title="Add task to Tomorrow"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-2.5 min-h-[100px]">{tomorrowGroupTasks.map(renderKanbanCard)}</div>
                  </div>
                )}

                {/* Mode C: Next 7 Days View -> 7 Day Columns */}
                {smartFilter === "next7days" &&
                  next7DaysArray.map((dayCol) => (
                    <div
                      key={dayCol.index}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropTask(e, "specific", dayCol.timestamp + 12 * 3600 * 1000)}
                      className="w-72 shrink-0 space-y-3"
                    >
                      <div className="flex items-center justify-between pb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white tracking-tight">{dayCol.label}</span>
                          <span className="text-neutral-500 font-mono text-[11px]">{dayCol.openTasks.length}</span>
                        </div>
                        <button
                          onClick={() => handleCreateTask("New Task", undefined, undefined, dayCol.timestamp + 12 * 3600 * 1000)}
                          className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] cursor-pointer"
                          title={`Add task for ${dayCol.label}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-2.5 min-h-[100px]">{dayCol.openTasks.map(renderKanbanCard)}</div>
                    </div>
                  ))}

                {/* Mode D: Inbox View & Custom List View -> List-Scoped Section-Based Kanban */}
                {(smartFilter === "inbox" || Boolean(selectedListId)) && (
                  <>
                    {currentSections.map((secName, secIdx) => {
                      const colTasks = openTasks.filter(
                        (t) => (taskSectionMap[t._id] || currentSections[0]) === secName
                      );

                      return (
                        <div
                          key={`${secName}-${secIdx}`}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const taskId = e.dataTransfer.getData("text/task-id");
                            if (taskId) {
                              setTaskSectionMap((prev) => ({
                                ...prev,
                                [taskId]: secName,
                              }));
                            }
                          }}
                          className="w-72 shrink-0 space-y-3"
                        >
                          {/* Section Header with Inline Rename & Add Task */}
                          <div className="flex items-center justify-between pb-1 group/sec">
                            {editingSectionIdx === secIdx ? (
                              <input
                                autoFocus
                                value={editingSectionName}
                                onChange={(e) => setEditingSectionName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && editingSectionName.trim()) {
                                    const oldName = currentSections[secIdx];
                                    const updated = [...currentSections];
                                    updated[secIdx] = editingSectionName.trim();
                                    setSectionsByList((prev) => ({
                                      ...prev,
                                      [currentScopeKey]: updated,
                                    }));
                                    setTaskSectionMap((prev) => {
                                      const newMap = { ...prev };
                                      Object.keys(newMap).forEach((id) => {
                                        if (newMap[id] === oldName) {
                                          newMap[id] = editingSectionName.trim();
                                        }
                                      });
                                      return newMap;
                                    });
                                    setEditingSectionIdx(null);
                                  } else if (e.key === "Escape") {
                                    setEditingSectionIdx(null);
                                  }
                                }}
                                onBlur={() => {
                                  if (editingSectionName.trim()) {
                                    const oldName = currentSections[secIdx];
                                    const updated = [...currentSections];
                                    updated[secIdx] = editingSectionName.trim();
                                    setSectionsByList((prev) => ({
                                      ...prev,
                                      [currentScopeKey]: updated,
                                    }));
                                    setTaskSectionMap((prev) => {
                                      const newMap = { ...prev };
                                      Object.keys(newMap).forEach((id) => {
                                        if (newMap[id] === oldName) {
                                          newMap[id] = editingSectionName.trim();
                                        }
                                      });
                                      return newMap;
                                    });
                                  }
                                  setEditingSectionIdx(null);
                                }}
                                className="bg-[#121212] border border-[#2A2A2A] text-xs font-bold text-white px-2 py-0.5 rounded outline-none focus:border-primary max-w-[140px]"
                              />
                            ) : (
                              <div
                                onClick={() => {
                                  setEditingSectionIdx(secIdx);
                                  setEditingSectionName(secName);
                                }}
                                className="flex items-center gap-2 cursor-pointer hover:text-white"
                                title="Click to rename section"
                              >
                                <span className="text-xs font-bold text-white tracking-tight">{secName}</span>
                                <span className="text-neutral-500 font-mono text-[11px]">{colTasks.length}</span>
                              </div>
                            )}

                            <div className="flex items-center gap-1">
                              {currentSections.length > 1 && (
                                <button
                                  onClick={() => {
                                    const updated = currentSections.filter((_, idx) => idx !== secIdx);
                                    setSectionsByList((prev) => ({
                                      ...prev,
                                      [currentScopeKey]: updated,
                                    }));
                                  }}
                                  className="opacity-0 group-hover/sec:opacity-100 text-neutral-500 hover:text-rose-400 p-1 rounded transition-opacity cursor-pointer"
                                  title="Delete Section"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}

                              <button
                                onClick={async () => {
                                  await handleCreateTask(`Task in ${secName}`, undefined, undefined, undefined);
                                }}
                                className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] cursor-pointer"
                                title={`Add task to ${secName}`}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="space-y-2.5 min-h-[80px] rounded-xl border border-transparent hover:border-[#262626]/50 p-1 transition-colors">
                            {colTasks.map(renderKanbanCard)}
                          </div>
                        </div>
                      );
                    })}

                    {/* Add Section Button (Scoped to this specific list / inbox) */}
                    <div className="w-60 shrink-0 pt-1">
                      {showAddSectionInput ? (
                        <div className="space-y-2 p-3 rounded-xl bg-[#1E1E1E] border border-[#2D2D2D]">
                          <Input
                            autoFocus
                            value={newSectionName}
                            onChange={(e) => setNewSectionName(e.target.value)}
                            placeholder="Section name"
                            className="h-8 text-xs bg-[#141414] border-[#2D2D2D] text-white"
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => setShowAddSectionInput(false)}
                              className="text-xs"
                            >
                              Cancel
                            </Button>
                            <Button
                              size="xs"
                              onClick={() => {
                                if (newSectionName.trim()) {
                                  setSectionsByList((prev) => ({
                                    ...prev,
                                    [currentScopeKey]: [...(prev[currentScopeKey] || ["No Section"]), newSectionName.trim()],
                                  }));
                                  setNewSectionName("");
                                  setShowAddSectionInput(false);
                                }
                              }}
                              className="text-xs"
                            >
                              Add Section
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setShowAddSectionInput(true)}
                          className="flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white p-2.5 rounded-xl border border-dashed border-[#2D2D2D] hover:border-neutral-500 w-full justify-center cursor-pointer transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Section</span>
                        </button>
                      )}
                    </div>
                  </>
                )}

                {/* Mode E: All View -> Date-Based Columns only if tasks exist */}
                {smartFilter === "all" && !selectedListId && (
                  <>
                    {/* Saturday, Today Column (Only if tasks exist) */}
                    {todayGroupTasks.length > 0 && (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDropTask(e, "today")}
                        className="w-72 shrink-0 space-y-3"
                      >
                        <div className="flex items-center justify-between pb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white tracking-tight">{todayFormatted}</span>
                            <span className="text-neutral-500 font-mono text-[11px]">{todayGroupTasks.length}</span>
                          </div>
                          <button
                            onClick={() => handleCreateTask("New Task", undefined, undefined, clientStartOfToday + 12 * 3600 * 1000)}
                            className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] cursor-pointer"
                            title="Add task to Today"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="space-y-2.5 min-h-[80px]">{todayGroupTasks.map(renderKanbanCard)}</div>
                      </div>
                    )}

                    {/* No Date Column (Only if tasks exist) */}
                    {noDateGroupTasks.length > 0 && (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDropTask(e, "nodate")}
                        className="w-72 shrink-0 space-y-3"
                      >
                        <div className="flex items-center justify-between pb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white tracking-tight">No Date</span>
                            <span className="text-neutral-500 font-mono text-[11px]">{noDateGroupTasks.length}</span>
                          </div>
                          <button
                            onClick={() => handleCreateTask("New Task", undefined, undefined, undefined)}
                            className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] cursor-pointer"
                            title="Add task with No Date"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="space-y-2.5 min-h-[80px]">{noDateGroupTasks.map(renderKanbanCard)}</div>
                      </div>
                    )}

                    {/* Tomorrow Column (Only if tasks exist) */}
                    {tomorrowGroupTasks.length > 0 && (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDropTask(e, "tomorrow")}
                        className="w-72 shrink-0 space-y-3"
                      >
                        <div className="flex items-center justify-between pb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white tracking-tight">Tomorrow</span>
                            <span className="text-neutral-500 font-mono text-[11px]">{tomorrowGroupTasks.length}</span>
                          </div>
                          <button
                            onClick={() => handleCreateTask("New Task", undefined, undefined, clientStartOfToday + 86400000 + 12 * 3600 * 1000)}
                            className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] cursor-pointer"
                            title="Add task to Tomorrow"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="space-y-2.5 min-h-[80px]">{tomorrowGroupTasks.map(renderKanbanCard)}</div>
                      </div>
                    )}

                    {/* Upcoming Column (Only if tasks exist) */}
                    {upcomingGroupTasks.length > 0 && (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDropTask(e, "specific", clientStartOfToday + 2 * 86400000 + 12 * 3600 * 1000)}
                        className="w-72 shrink-0 space-y-3"
                      >
                        <div className="flex items-center justify-between pb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white tracking-tight">Upcoming</span>
                            <span className="text-neutral-500 font-mono text-[11px]">{upcomingGroupTasks.length}</span>
                          </div>
                          <button
                            onClick={() => handleCreateTask("New Task", undefined, undefined, clientStartOfToday + 2 * 86400000 + 12 * 3600 * 1000)}
                            className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[#252525] cursor-pointer"
                            title="Add task to Upcoming"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="space-y-2.5 min-h-[80px]">{upcomingGroupTasks.map(renderKanbanCard)}</div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </main>

          {/* 3. TaskDetailPanel Matching User Screenshot 1 */}
          {selectedTaskId && singleTaskDetails && (
            <TaskDetailPanel
              isOpen={Boolean(selectedTaskId)}
              onClose={() => setSelectedTaskId(null)}
              title={singleTaskDetails.title}
              notes={singleTaskDetails.notes || ""}
              dueDate={singleTaskDetails.dueDate}
              priority={singleTaskDetails.priority}
              listName={selectedListObj?.name || "Inbox"}
              projectName={
                allProjects.find((p: Doc<"projects">) => p._id === singleTaskDetails.projectId)?.name
              }
              projectId={singleTaskDetails.projectId}
              projectsList={allProjects.map((p: Doc<"projects">) => ({ id: p._id, name: p.name }))}
              onProjectChange={(pid) => {
                setOptimisticOverrides((prev) => ({
                  ...prev,
                  [selectedTaskId]: { projectId: pid ? (pid as Id<"projects">) : undefined },
                }));
                updateTask({
                  taskId: selectedTaskId,
                  patch: { projectId: pid ? (pid as Id<"projects">) : null },
                });
              }}
              completed={singleTaskDetails.status === "completed"}
              subtasks={(singleTaskDetails.checklistItems || []).map((i) => ({
                id: i._id,
                text: i.text,
                done: i.done,
              }))}
              onToggleComplete={() => {
                const willComplete = singleTaskDetails.status !== "completed";
                handleOptimisticComplete(selectedTaskId, willComplete);
              }}
              onDueDateChange={(dueTimestamp) => {
                setOptimisticOverrides((prev) => ({
                  ...prev,
                  [selectedTaskId]: { dueDate: dueTimestamp },
                }));
                updateTask({ taskId: selectedTaskId, patch: { dueDate: dueTimestamp } });
              }}
              onPriorityChange={(newPriority) => {
                setOptimisticOverrides((prev) => ({
                  ...prev,
                  [selectedTaskId]: { priority: newPriority },
                }));
                updateTask({ taskId: selectedTaskId, patch: { priority: newPriority } });
              }}
              onToggleSubtask={(itemId) =>
                toggleChecklistItem({ itemId: itemId as Id<"checklistItems"> })
              }
              onAddSubtask={(text) =>
                addChecklistItem({ taskId: selectedTaskId, text })
              }
              onRemoveSubtask={(itemId) =>
                removeChecklistItem({ itemId: itemId as Id<"checklistItems"> })
              }
              onTitleChange={(newTitle) => {
                setOptimisticOverrides((prev) => ({
                  ...prev,
                  [selectedTaskId]: { title: newTitle },
                }));
                updateTask({ taskId: selectedTaskId, patch: { title: newTitle } });
              }}
              onNotesChange={(newNotes) => {
                setOptimisticOverrides((prev) => ({
                  ...prev,
                  [selectedTaskId]: { notes: newNotes },
                }));
                updateTask({ taskId: selectedTaskId, patch: { notes: newNotes } });
              }}
              onDeleteTask={async () => {
                await removeTask({ taskId: selectedTaskId });
                setSelectedTaskId(null);
              }}
            />
          )}
        </div>
      </div>

      {/* In-App Custom Modal: Edit / New List Dialog */}
      {showCreateListModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-[460px] rounded-2xl bg-[#1A1A1A] border border-[#2D2D2D] p-6 shadow-2xl space-y-5 select-none font-sans">
            <h3 className="text-center text-base font-bold text-white tracking-wide">
              {editingListId ? "Edit List" : "New List"}
            </h3>

            <form onSubmit={handleCreateListSubmit} className="space-y-4">
              <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-[#121212] border border-[#2D2D2D] focus-within:border-primary">
                <button
                  type="button"
                  onClick={() => setShowListIconPicker(!showListIconPicker)}
                  className="w-10 h-10 rounded-lg bg-[#222222] border border-[#333333] hover:bg-[#2A2A2A] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
                  title="Pick Icon"
                >
                  <RenderIcon icon={newListIcon} color={newListColor} className="text-lg" />
                </button>

                <input
                  autoFocus
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="List name (e.g. Work, Groceries)"
                  className="w-full bg-transparent border-none outline-none text-sm font-medium text-white placeholder:text-neutral-600 pr-2"
                />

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
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {listColorOptions.map((co) => (
                    <button
                      key={co.value}
                      type="button"
                      onClick={() => setNewListColor(co.value)}
                      className={cn(
                        "w-5 h-5 rounded-full transition-transform cursor-pointer flex items-center justify-center shrink-0",
                        newListColor === co.value && "ring-2 ring-primary ring-offset-2 ring-offset-[#1A1A1A] scale-110"
                      )}
                      style={{
                        backgroundColor: co.value === "none" ? "#333333" : co.color,
                      }}
                      title={co.label}
                    >
                      {co.value === "none" && <X className="w-3 h-3 text-neutral-500" />}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setNewListColor("rainbow")}
                    className={cn(
                      "w-5 h-5 rounded-full transition-transform cursor-pointer shrink-0",
                      newListColor === "rainbow" && "ring-2 ring-primary ring-offset-2 ring-offset-[#1A1A1A] scale-110"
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
                        ? "bg-[#252525] text-primary border border-primary/40 shadow-xs"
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
                        ? "bg-[#252525] text-primary border border-primary/40 shadow-xs"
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
                        ? "bg-[#252525] text-primary border border-primary/40 shadow-xs"
                        : "text-neutral-500 hover:text-white"
                    )}
                    title="Timeline View"
                  >
                    <Layers className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 3. Folder Row (Label "None") */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-400 font-medium shrink-0">Folder</span>
                <select
                  value={newListFolderId || "none"}
                  onChange={(e) =>
                    setNewListFolderId(e.target.value === "none" ? undefined : e.target.value)
                  }
                  className="bg-[#121212] border border-[#2D2D2D] text-neutral-200 text-xs rounded-lg px-3 py-1.5 outline-none cursor-pointer min-w-[160px] text-right"
                >
                  <option value="none">None</option>
                  {folders.map((f) => (
                    <option key={f._id} value={f._id}>
                      {f.name}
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
                  className="text-xs font-semibold px-6 rounded-xl shadow-xs"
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
          <div className="w-full max-w-[420px] rounded-2xl bg-[#1A1A1A] border border-[#2D2D2D] p-6 shadow-2xl space-y-5 select-none font-sans">
            <h3 className="text-center text-base font-bold text-white tracking-wide">
              {editingFolderId ? "Edit Folder" : "New Folder"}
            </h3>

            <form onSubmit={handleCreateFolderSubmit} className="space-y-4">
              <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-[#121212] border border-[#2D2D2D] focus-within:border-primary">
                <button
                  type="button"
                  onClick={() => setShowFolderIconPicker(!showFolderIconPicker)}
                  className="w-10 h-10 rounded-lg bg-[#222222] border border-[#333333] hover:bg-[#2A2A2A] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
                  title="Pick Icon"
                >
                  <RenderIcon icon={newFolderIcon} color={newFolderColor} className="text-lg" />
                </button>

                <input
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name (e.g. Academic, Work)"
                  className="w-full bg-transparent border-none outline-none text-sm font-medium text-white placeholder:text-neutral-600 pr-2"
                />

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

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-neutral-400 font-medium shrink-0">Folder Color</span>
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {listColorOptions.map((co) => (
                    <button
                      key={co.value}
                      type="button"
                      onClick={() => setNewFolderColor(co.value)}
                      className={cn(
                        "w-5 h-5 rounded-full transition-transform cursor-pointer flex items-center justify-center shrink-0",
                        newFolderColor === co.value && "ring-2 ring-primary ring-offset-2 ring-offset-[#1A1A1A] scale-110"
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
                  className="text-xs font-semibold px-6 rounded-xl shadow-xs"
                >
                  Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drag-to-Group Modal with Full Icon Picker */}
      {groupModalState.isOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-[420px] rounded-2xl bg-[#1A1A1A] border border-[#2D2D2D] p-6 shadow-2xl space-y-4 select-none font-sans">
            <h3 className="text-center text-base font-bold text-white flex items-center justify-center gap-2">
              <FolderPlus className="w-5 h-5 text-primary" />
              <span>Create Group / Folder</span>
            </h3>

            <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-[#121212] border border-[#2D2D2D] focus-within:border-primary">
              <button
                type="button"
                onClick={() =>
                  setGroupModalState((prev) => ({
                    ...prev,
                    showIconPicker: !prev.showIconPicker,
                  }))
                }
                className="w-10 h-10 rounded-lg bg-[#222222] border border-[#333333] hover:bg-[#2A2A2A] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
                title="Pick Icon"
              >
                <RenderIcon
                  icon={groupModalState.folderIcon}
                  color={groupModalState.folderColor}
                  className="text-lg"
                />
              </button>

              <Input
                autoFocus
                value={groupModalState.folderName}
                onChange={(e) =>
                  setGroupModalState((prev) => ({ ...prev, folderName: e.target.value }))
                }
                placeholder="Folder name"
                className="bg-transparent border-none text-white text-sm"
              />

              {groupModalState.showIconPicker && (
                <div className="absolute left-0 top-full mt-2 z-50">
                  <IconPickerPopover
                    selectedIcon={groupModalState.folderIcon}
                    selectedColor={groupModalState.folderColor}
                    onSelect={(ic) => {
                      setGroupModalState((prev) => ({
                        ...prev,
                        folderIcon: ic,
                        showIconPicker: false,
                      }));
                    }}
                    onClose={() =>
                      setGroupModalState((prev) => ({ ...prev, showIconPicker: false }))
                    }
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#282828]">
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  setGroupModalState({
                    isOpen: false,
                    folderName: "",
                    folderIcon: "📁",
                    folderColor: "#3B82F6",
                    showIconPicker: false,
                  })
                }
                className="text-xs text-neutral-400 hover:text-white px-4"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirmGroupLists}
                size="sm"
                className="text-xs font-semibold px-6 rounded-xl"
              >
                Group Lists
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
