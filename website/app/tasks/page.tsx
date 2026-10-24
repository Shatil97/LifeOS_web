"use client";

import React, { useState, useRef, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/shared/layout";
import { TaskDetailPanel } from "@/components/modules/task-components";
import { IconPickerPopover, RenderIcon } from "@/components/shared/icon-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Menu,
  SlidersHorizontal,
  Calendar,
  Flag,
  Hash,
  Repeat,
  ChevronDown,
  ChevronRight,
  Plus,
  Check,
  Trash2,
  X,
  List,
  Kanban,
  Search,
  Sparkles,
  Moon,
  Folder,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";
import { useTasks } from "@/hooks";

type ViewMode = "list" | "kanban";
type GroupByMode = "list" | "dueDate" | "priority" | "none";

export default function TasksPage() {
  const {
    smartFilter,
    setSmartFilter,
    selectedListId,
    setSelectedListId,
    viewMode,
    setViewMode,
    selectedTaskId,
    setSelectedTaskId,
    showSubSidebar,
    setShowSubSidebar,
    searchQuery,
    setSearchQuery,
    collapsedSections,
    setCollapsedSections,
    currentTitle,
    allTasks,
    displayedTasks,
    openTasks,
    completedTasks,
    todayGroupTasks,
    tomorrowGroupTasks,
    upcomingGroupTasks,
    noDateGroupTasks,
    folders,
    lists,
    allProjects,
    singleTaskDetails,
    showCreateFolderModal,
    setShowCreateFolderModal,
    editingFolderId,
    setEditingFolderId,
    newFolderName,
    setNewFolderName,
    newFolderIcon,
    setNewFolderIcon,
    newFolderColor,
    setNewFolderColor,
    showFolderIconPicker,
    setShowFolderIconPicker,
    showCreateListModal,
    setShowCreateListModal,
    editingListId,
    setEditingListId,
    newListFolderId,
    setNewListFolderId,
    newListName,
    setNewListName,
    newListIcon,
    setNewListIcon,
    newListColor,
    setNewListColor,
    newListViewType,
    setNewListViewType,
    showListIconPicker,
    setShowListIconPicker,
    groupModalState,
    setGroupModalState,
    handleCreateTask,
    handleOptimisticComplete,
    createTask,
    updateTask,
    removeTask,
    createFolder,
    removeFolder,
    renameFolder,
    createList,
    updateList,
    removeList,
    addChecklistItem,
    toggleChecklistItem,
    removeChecklistItem,
    clientStartOfToday,
    optimisticOverrides,
    setOptimisticOverrides,
  } = useTasks();

  const allTags = useQuery(api.tags.list) || [];

  // Group By State & Filter State
  const [groupBy, setGroupBy] = useState<GroupByMode>("list");
  const [showCompleted, setShowCompleted] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [showListSelector, setShowListSelector] = useState(false);

  // Quick Add State (List View top bar)
  const [quickAddText, setQuickAddText] = useState("");
  const [quickAddDueDate, setQuickAddDueDate] = useState<number | undefined>(undefined);
  const [quickAddPriority, setQuickAddPriority] = useState<"none" | "low" | "medium" | "high">("none");
  const [quickAddListId, setQuickAddListId] = useState<string | undefined>(undefined);
  const [showQuickDatePicker, setShowQuickDatePicker] = useState(false);
  const [showQuickPriorityPicker, setShowQuickPriorityPicker] = useState(false);
  const [showQuickListPicker, setShowQuickListPicker] = useState(false);

  // Popover references for outside clicks
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const listSelectorRef = useRef<HTMLDivElement>(null);
  const quickDateRef = useRef<HTMLDivElement>(null);
  const quickPriorityRef = useRef<HTMLDivElement>(null);
  const quickListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target as Node)) {
        setShowFilterMenu(false);
      }
      if (listSelectorRef.current && !listSelectorRef.current.contains(e.target as Node)) {
        setShowListSelector(false);
      }
      if (quickDateRef.current && !quickDateRef.current.contains(e.target as Node)) {
        setShowQuickDatePicker(false);
      }
      if (quickPriorityRef.current && !quickPriorityRef.current.contains(e.target as Node)) {
        setShowQuickPriorityPicker(false);
      }
      if (quickListRef.current && !quickListRef.current.contains(e.target as Node)) {
        setShowQuickListPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Format Due Date matching the exact styles from user design images
  const getDueDateInfo = (dueDate?: number, isKanban: boolean = false) => {
    if (!dueDate) return null;
    const startOfToday = clientStartOfToday;
    const startOfTomorrow = startOfToday + 86400000;
    const startOfYesterday = startOfToday - 86400000;
    const startOfDayAfterTomorrow = startOfTomorrow + 86400000;

    const isToday = dueDate >= startOfToday && dueDate < startOfTomorrow;
    const isYesterday = dueDate >= startOfYesterday && dueDate < startOfToday;
    const isTomorrow = dueDate >= startOfTomorrow && dueDate < startOfDayAfterTomorrow;

    const d = new Date(dueDate);
    const day = d.getDate();
    const month = d.toLocaleDateString("en-US", { month: "short" });

    if (isToday) {
      return {
        text: "Today",
        colorClass: isKanban ? "text-sky-400" : "text-[#f59e0b]",
      };
    }
    if (isYesterday) {
      return {
        text: "Yesterday",
        colorClass: "text-[#f87171]",
      };
    }
    if (isTomorrow) {
      return {
        text: "Tomorrow",
        colorClass: isKanban ? "text-sky-400" : "text-[#f59e0b]",
      };
    }

    return {
      text: `${day} ${month}`,
      colorClass: "text-[#f87171]",
    };
  };

  // Toggle collapsible sections
  const toggleSection = (sectionKey: string) => {
    setCollapsedSections((prev: Record<string, boolean>) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  // Target list name for placeholder and quick add
  const currentSelectedList = lists.find((l: Doc<"lists">) => l._id === selectedListId);
  const quickAddTargetName = selectedListId
    ? currentSelectedList?.name || "List"
    : quickAddListId
    ? lists.find((l: Doc<"lists">) => l._id === quickAddListId)?.name || "Inbox"
    : "Inbox";

  // Handle Quick Add Submit
  const handleQuickAddSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!quickAddText.trim()) return;

    const targetList = selectedListId || quickAddListId;
    await handleCreateTask(
      quickAddText.trim(),
      undefined,
      quickAddPriority !== "none" ? quickAddPriority : undefined,
      quickAddDueDate,
      undefined,
      undefined,
      targetList
    );

    setQuickAddText("");
    setQuickAddDueDate(undefined);
    setQuickAddPriority("none");
    setQuickAddListId(undefined);
    setShowQuickDatePicker(false);
    setShowQuickPriorityPicker(false);
    setShowQuickListPicker(false);
  };

  const handleQuickAddKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleQuickAddSubmit();
    }
  };

  // Drag and drop task between columns (Kanban view)
  const handleDropOnColumn = async (e: React.DragEvent, targetListId?: string) => {
    e.preventDefault();
    const taskIdStr = e.dataTransfer.getData("text/task-id");
    if (!taskIdStr) return;

    const taskId = taskIdStr as Id<"tasks">;
    const targetIdVal = targetListId ? (targetListId as Id<"lists">) : null;

    setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
      ...prev,
      [taskId]: { listId: targetIdVal || undefined },
    }));

    await updateTask({
      taskId,
      patch: { listId: targetIdVal },
    });
  };

  interface TaskGroupItem {
    id: string;
    title: string;
    icon?: string;
    tasks: Doc<"tasks">[];
    listId?: string;
  }

  // Grouping computation for List and Board views
  const groups: TaskGroupItem[] = useMemo(() => {
    if (groupBy === "list") {
      // 1. Inbox group
      const inboxList = lists.find((l: Doc<"lists">) => l.name.toLowerCase() === "inbox");
      const inboxTasks = openTasks.filter(
        (t: Doc<"tasks">) => !t.listId || (inboxList && t.listId === inboxList._id)
      );

      const listGroups: TaskGroupItem[] = [
        {
          id: "inbox",
          title: "Inbox",
          icon: undefined,
          tasks: inboxTasks,
          listId: inboxList?._id,
        },
      ];

      // 2. Custom lists from database
      lists
        .filter((l: Doc<"lists">) => l.name.toLowerCase() !== "inbox")
        .forEach((list: Doc<"lists">) => {
          const listTasks = openTasks.filter((t: Doc<"tasks">) => t.listId === list._id);
          listGroups.push({
            id: list._id,
            title: list.name,
            icon: list.icon,
            tasks: listTasks,
            listId: list._id,
          });
        });

      return listGroups;
    }

    if (groupBy === "dueDate") {
      return [
        { id: "today", title: "Today", icon: "📅", tasks: todayGroupTasks },
        { id: "tomorrow", title: "Tomorrow", icon: "🌅", tasks: tomorrowGroupTasks },
        { id: "upcoming", title: "Upcoming", icon: "🗓️", tasks: upcomingGroupTasks },
        { id: "nodate", title: "No Date", icon: "📥", tasks: noDateGroupTasks },
      ];
    }

    if (groupBy === "priority") {
      return [
        {
          id: "high",
          title: "High Priority",
          icon: "🔴",
          tasks: openTasks.filter((t: Doc<"tasks">) => t.priority === "high"),
        },
        {
          id: "medium",
          title: "Medium Priority",
          icon: "🟡",
          tasks: openTasks.filter((t: Doc<"tasks">) => t.priority === "medium"),
        },
        {
          id: "low",
          title: "Low Priority",
          icon: "🔵",
          tasks: openTasks.filter((t: Doc<"tasks">) => t.priority === "low"),
        },
        {
          id: "none",
          title: "No Priority",
          icon: "⚪",
          tasks: openTasks.filter((t: Doc<"tasks">) => t.priority === "none"),
        },
      ];
    }

    // groupBy === "none"
    return [{ id: "all", title: "Tasks", icon: undefined, tasks: openTasks }];
  }, [
    groupBy,
    openTasks,
    lists,
    todayGroupTasks,
    tomorrowGroupTasks,
    upcomingGroupTasks,
    noDateGroupTasks,
  ]);

  // Render Tag Badges helper
  const renderTagBadges = (tagIds?: string[], isKanban: boolean = false) => {
    if (!tagIds || tagIds.length === 0) return null;

    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        {tagIds.map((tId) => {
          const tag = allTags.find((t: any) => t._id === tId);
          if (!tag) return null;

          const isClassTag = tag.name.toLowerCase() === "class";
          const badgeClass = isKanban
            ? isClassTag
              ? "bg-[#381a28] text-[#f472b6] border-[#f472b6]/20"
              : "bg-[#281b36] text-[#c084fc] border-[#c084fc]/20"
            : isClassTag
            ? "bg-[#342416] text-[#f59e0b] border-[#f59e0b]/20"
            : "bg-[#1e293b] text-[#38bdf8] border-[#38bdf8]/20";

          return (
            <span
              key={tId}
              className={cn(
                "px-2 py-0.5 rounded text-[11px] font-medium border leading-tight shrink-0",
                badgeClass
              )}
            >
              {tag.name}
            </span>
          );
        })}
      </div>
    );
  };

  // Render Task Row for List View (Matching Image 1 & 2)
  const renderListTaskRow = (task: Doc<"tasks">) => {
    const taskList = lists.find((l: Doc<"lists">) => l._id === task.listId);
    const isCompleted = task.status === "completed";
    const dueDateInfo = getDueDateInfo(task.dueDate, false);
    const listDisplayName = taskList ? taskList.name : "Inbox";
    const isSelected = selectedTaskId === task._id;

    return (
      <div
        key={task._id}
        onClick={() => setSelectedTaskId(task._id)}
        className={cn(
          "group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer select-none",
          isSelected ? "bg-white/[0.05]" : "hover:bg-white/[0.02]",
          isCompleted && "opacity-50"
        )}
      >
        {/* Left: Checkbox + Title */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOptimisticComplete(task._id, !isCompleted);
            }}
            className={cn(
              "w-4.5 h-4.5 rounded-[4px] border border-neutral-700 hover:border-neutral-500 bg-transparent flex items-center justify-center transition-colors shrink-0 cursor-pointer",
              isCompleted && "bg-neutral-800 border-neutral-700 text-neutral-400"
            )}
            title={isCompleted ? "Mark incomplete" : "Mark complete"}
          >
            {isCompleted && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </button>

          <span
            className={cn(
              "text-sm font-normal truncate text-white",
              isCompleted && "line-through text-neutral-500"
            )}
          >
            {task.title}
          </span>
        </div>

        {/* Right: Tag Badges, List Name, Recurring Icon, Due Date */}
        <div className="flex items-center gap-2.5 text-xs shrink-0">
          {/* Tags */}
          {renderTagBadges(task.tagIds, false)}

          {/* List / Category Name */}
          <span className="text-neutral-500 text-xs font-normal">
            {listDisplayName}
          </span>

          {/* Recurring Icon */}
          {task.recurrenceRule && (
            <Repeat className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
          )}

          {/* Due Date (Today in orange, specific dates in red) */}
          {dueDateInfo && (
            <span className={cn("text-xs font-medium shrink-0", dueDateInfo.colorClass)}>
              {dueDateInfo.text}
            </span>
          )}
        </div>
      </div>
    );
  };

  // Render Kanban Card for Board View (Matching Image 3)
  const renderKanbanCard = (task: Doc<"tasks">) => {
    const taskList = lists.find((l: Doc<"lists">) => l._id === task.listId);
    const isCompleted = task.status === "completed";
    const dueDateInfo = getDueDateInfo(task.dueDate, true);
    const listDisplayName = taskList ? taskList.name : "Inbox";
    const isSelected = selectedTaskId === task._id;

    return (
      <div
        key={task._id}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/task-id", task._id);
        }}
        onClick={() => setSelectedTaskId(task._id)}
        className={cn(
          "group rounded-2xl border border-[#232328] bg-[#121215] p-3.5 space-y-2 hover:border-neutral-600 transition-colors cursor-grab active:cursor-grabbing select-none",
          isSelected && "border-primary ring-1 ring-primary/40",
          isCompleted && "opacity-50"
        )}
      >
        {/* Top: Checkbox + Title */}
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOptimisticComplete(task._id, !isCompleted);
            }}
            className={cn(
              "w-4.5 h-4.5 rounded-[4px] border border-neutral-700 hover:border-neutral-500 bg-transparent flex items-center justify-center transition-colors shrink-0 cursor-pointer mt-0.5",
              isCompleted && "bg-neutral-800 border-neutral-700 text-neutral-400"
            )}
          >
            {isCompleted && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </button>

          <h4
            className={cn(
              "text-sm font-normal text-white line-clamp-2 leading-snug",
              isCompleted && "line-through text-neutral-500"
            )}
          >
            {task.title}
          </h4>
        </div>

        {/* Bottom row: Tags, Due Date, List Name */}
        <div className="flex items-center gap-2 pl-7 text-xs flex-wrap">
          {/* Tags */}
          {renderTagBadges(task.tagIds, true)}

          {/* Due Date (Today in sky blue, specific dates in red) */}
          {dueDateInfo && (
            <span className={cn("text-xs font-medium", dueDateInfo.colorClass)}>
              {dueDateInfo.text}
            </span>
          )}

          {/* List Name */}
          <span className="text-xs text-neutral-500">
            {listDisplayName}
          </span>
        </div>
      </div>
    );
  };

  // Map folder data for sub-sidebar (when toggled open)
  const folderDataMapped = folders.map((f: Doc<"folders">) => ({
    id: f._id,
    name: f.name,
    icon: f.icon || "📁",
    color: f.color,
    lists: lists
      .filter((l: Doc<"lists">) => l.folderId === f._id)
      .map((l: Doc<"lists">) => ({
        id: l._id,
        name: l.name,
        color: l.color,
        icon: l.icon || "📝",
      })),
  }));

  const standaloneListsMapped = lists
    .filter((l: Doc<"lists">) => !l.folderId)
    .map((l: Doc<"lists">) => ({
      id: l._id,
      name: l.name,
      color: l.color,
      icon: l.icon || "📝",
    }));

  return (
    <div className="flex h-screen w-full bg-[#0E0E11] text-foreground overflow-hidden font-sans select-none">
      {/* 1. Left Sidebar */}
      <Sidebar
        activeRoute="/tasks"
        showTasksSubSidebar={showSubSidebar}
        tasksSubSidebarProps={{
          smartCounts: {
            all: allTasks.filter((t: Doc<"tasks">) => t.status === "open").length,
            today: todayGroupTasks.length,
            tomorrow: tomorrowGroupTasks.length,
            next7days: upcomingGroupTasks.length,
            inbox: openTasks.filter((t: Doc<"tasks">) => !t.listId).length,
          },
          activeFilter: selectedListId ? "" : smartFilter,
          onSelectFilter: (f: any) => {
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
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#0E0E11]">
        {/* Top Header Matching Screenshot 1, 2, 3 */}
        <header className="px-6 py-3.5 border-b border-[#202025] flex items-center justify-between shrink-0 bg-[#0E0E11] z-20">
          {/* Left: Hamburger menu icon + All title with switcher */}
          <div className="relative" ref={listSelectorRef}>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setShowListSelector(!showListSelector)}
                className="p-1 rounded-md text-neutral-400 hover:text-white transition-colors cursor-pointer"
                title="Switch View / List"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>

              <button
                onClick={() => setShowListSelector(!showListSelector)}
                className="text-sm font-semibold text-white tracking-tight flex items-center gap-1.5 hover:text-neutral-200 cursor-pointer"
              >
                <span>{selectedListId ? currentSelectedList?.name : currentTitle || "All"}</span>
              </button>
            </div>

            {/* List / Filter Popover */}
            {showListSelector && (
              <div className="absolute left-0 top-full mt-2 w-56 p-1.5 rounded-xl bg-[#161619] border border-[#26262b] shadow-2xl text-xs space-y-0.5 z-50 animate-in fade-in zoom-in-95">
                <button
                  onClick={() => {
                    setSmartFilter("all");
                    setSelectedListId(undefined);
                    setShowListSelector(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer",
                    smartFilter === "all" && !selectedListId
                      ? "bg-white/[0.08] text-white font-medium"
                      : "text-neutral-300 hover:text-white hover:bg-white/[0.04]"
                  )}
                >
                  <span>All</span>
                  <span className="text-neutral-500 font-mono text-[11px]">{openTasks.length}</span>
                </button>
                <button
                  onClick={() => {
                    setSmartFilter("inbox");
                    setSelectedListId(undefined);
                    setShowListSelector(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer",
                    smartFilter === "inbox" && !selectedListId
                      ? "bg-white/[0.08] text-white font-medium"
                      : "text-neutral-300 hover:text-white hover:bg-white/[0.04]"
                  )}
                >
                  <span>Inbox</span>
                  <span className="text-neutral-500 font-mono text-[11px]">
                    {openTasks.filter((t: Doc<"tasks">) => !t.listId).length}
                  </span>
                </button>
                <button
                  onClick={() => {
                    setSmartFilter("today");
                    setSelectedListId(undefined);
                    setShowListSelector(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer",
                    smartFilter === "today"
                      ? "bg-white/[0.08] text-white font-medium"
                      : "text-neutral-300 hover:text-white hover:bg-white/[0.04]"
                  )}
                >
                  <span>Today</span>
                  <span className="text-neutral-500 font-mono text-[11px]">{todayGroupTasks.length}</span>
                </button>

                <div className="my-1 border-t border-[#26262b]" />

                {lists.map((l: Doc<"lists">) => (
                  <button
                    key={l._id}
                    onClick={() => {
                      setSelectedListId(l._id);
                      setSmartFilter(undefined);
                      setShowListSelector(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer",
                      selectedListId === l._id
                        ? "bg-white/[0.08] text-white font-medium"
                        : "text-neutral-300 hover:text-white hover:bg-white/[0.04]"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {l.icon && <span>{l.icon}</span>}
                      <span className="truncate">{l.name}</span>
                    </div>
                    <span className="text-neutral-500 font-mono text-[11px]">
                      {openTasks.filter((t: Doc<"tasks">) => t.listId === l._id).length}
                    </span>
                  </button>
                ))}

                <div className="my-1 border-t border-[#26262b]" />

                <button
                  onClick={() => {
                    setShowSubSidebar(!showSubSidebar);
                    setShowListSelector(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  {showSubSidebar ? "Hide folders sub-sidebar" : "Show folders sub-sidebar"}
                </button>
              </div>
            )}
          </div>

          {/* Right: Sliders/Filter icon with Controls Popover */}
          <div className="relative" ref={filterMenuRef}>
            <button
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className={cn(
                "p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer",
                showFilterMenu && "text-white bg-white/[0.08]"
              )}
              title="View & Filter Options"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {/* Filter & View Mode Popover */}
            {showFilterMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 p-2.5 rounded-xl bg-[#161619] border border-[#26262b] shadow-2xl text-xs space-y-3 z-50 animate-in fade-in zoom-in-95">
                {/* View Mode Segmented Switcher */}
                <div>
                  <label className="text-[10px] uppercase font-semibold text-neutral-500 tracking-wider px-1">
                    View Mode
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-0.5 mt-1.5 rounded-lg bg-[#101013] border border-[#232328]">
                    <button
                      onClick={() => setViewMode("list")}
                      className={cn(
                        "flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer",
                        viewMode === "list"
                          ? "bg-[#25252b] text-white shadow-xs"
                          : "text-neutral-400 hover:text-white"
                      )}
                    >
                      <List className="w-3.5 h-3.5" />
                      List
                    </button>
                    <button
                      onClick={() => setViewMode("kanban")}
                      className={cn(
                        "flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors cursor-pointer",
                        viewMode === "kanban"
                          ? "bg-[#25252b] text-white shadow-xs"
                          : "text-neutral-400 hover:text-white"
                      )}
                    >
                      <Kanban className="w-3.5 h-3.5" />
                      Board
                    </button>
                  </div>
                </div>

                {/* Group By Selector */}
                <div>
                  <label className="text-[10px] uppercase font-semibold text-neutral-500 tracking-wider px-1">
                    Group By
                  </label>
                  <div className="mt-1 space-y-0.5">
                    {[
                      { id: "list", label: "List / Category" },
                      { id: "dueDate", label: "Due Date" },
                      { id: "priority", label: "Priority" },
                      { id: "none", label: "None" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => setGroupBy(opt.id as GroupByMode)}
                        className={cn(
                          "w-full flex items-center justify-between px-2 py-1.5 rounded-md text-left transition-colors cursor-pointer",
                          groupBy === opt.id
                            ? "bg-[#25252b] text-white font-medium"
                            : "text-neutral-400 hover:text-white hover:bg-white/[0.04]"
                        )}
                      >
                        <span>{opt.label}</span>
                        {groupBy === opt.id && <Check className="w-3 h-3 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Show Completed Toggle */}
                <div className="pt-2 border-t border-[#26262b] flex items-center justify-between px-1">
                  <span className="text-neutral-300">Show Completed</span>
                  <input
                    type="checkbox"
                    checked={showCompleted}
                    onChange={(e) => setShowCompleted(e.target.checked)}
                    className="cursor-pointer accent-neutral-200"
                  />
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Scrollable Tasks Body */}
        <div className="flex-1 flex overflow-hidden">
          <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
            {/* VIEW MODE 1: LIST VIEW (Matching Image 1 & 2) */}
            {viewMode === "list" && (
              <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-5">
                <div className="w-full space-y-5">
                  {/* Quick Add Bar Matching Screenshot 1 & 2 */}
                  <div className="w-full relative">
                    <div className="w-full h-11 px-4 rounded-xl border border-[#232328] bg-[#131316] flex items-center justify-between transition-colors focus-within:border-neutral-600">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <Plus className="w-4 h-4 text-neutral-500 shrink-0" />
                        <input
                          value={quickAddText}
                          onChange={(e) => setQuickAddText(e.target.value)}
                          onKeyDown={handleQuickAddKeyDown}
                          placeholder={`Add task to "${quickAddTargetName}"`}
                          className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-neutral-200 placeholder:text-neutral-500"
                        />
                      </div>

                      {/* Right icons: Calendar, Flag, # */}
                      <div className="flex items-center gap-3 shrink-0 ml-2">
                        {/* Due Date Trigger */}
                        <div className="relative" ref={quickDateRef}>
                          <button
                            type="button"
                            onClick={() => setShowQuickDatePicker(!showQuickDatePicker)}
                            className={cn(
                              "p-1 rounded text-neutral-500 hover:text-neutral-200 transition-colors cursor-pointer",
                              quickAddDueDate && "text-[#f59e0b]"
                            )}
                            title="Set due date"
                          >
                            <Calendar className="w-4 h-4" />
                          </button>

                          {showQuickDatePicker && (
                            <div className="absolute right-0 top-full mt-2 w-44 p-1.5 rounded-xl bg-[#18181c] border border-[#26262b] shadow-2xl text-xs space-y-1 z-50">
                              <button
                                onClick={() => {
                                  setQuickAddDueDate(clientStartOfToday + 12 * 3600 * 1000);
                                  setShowQuickDatePicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-neutral-300 hover:bg-white/[0.05]"
                              >
                                Today
                              </button>
                              <button
                                onClick={() => {
                                  setQuickAddDueDate(clientStartOfToday + 86400000 + 12 * 3600 * 1000);
                                  setShowQuickDatePicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-neutral-300 hover:bg-white/[0.05]"
                              >
                                Tomorrow
                              </button>
                              <button
                                onClick={() => {
                                  setQuickAddDueDate(clientStartOfToday + 7 * 86400000 + 12 * 3600 * 1000);
                                  setShowQuickDatePicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-neutral-300 hover:bg-white/[0.05]"
                              >
                                Next Week
                              </button>
                              <button
                                onClick={() => {
                                  setQuickAddDueDate(undefined);
                                  setShowQuickDatePicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-rose-400 hover:bg-white/[0.05]"
                              >
                                Clear Date
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Priority Trigger */}
                        <div className="relative" ref={quickPriorityRef}>
                          <button
                            type="button"
                            onClick={() => setShowQuickPriorityPicker(!showQuickPriorityPicker)}
                            className={cn(
                              "p-1 rounded text-neutral-500 hover:text-neutral-200 transition-colors cursor-pointer",
                              quickAddPriority !== "none" && "text-rose-400"
                            )}
                            title="Set priority"
                          >
                            <Flag className="w-4 h-4" />
                          </button>

                          {showQuickPriorityPicker && (
                            <div className="absolute right-0 top-full mt-2 w-36 p-1.5 rounded-xl bg-[#18181c] border border-[#26262b] shadow-2xl text-xs space-y-1 z-50">
                              <button
                                onClick={() => {
                                  setQuickAddPriority("high");
                                  setShowQuickPriorityPicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-rose-400 hover:bg-white/[0.05]"
                              >
                                High Priority
                              </button>
                              <button
                                onClick={() => {
                                  setQuickAddPriority("medium");
                                  setShowQuickPriorityPicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-amber-400 hover:bg-white/[0.05]"
                              >
                                Medium Priority
                              </button>
                              <button
                                onClick={() => {
                                  setQuickAddPriority("low");
                                  setShowQuickPriorityPicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-blue-400 hover:bg-white/[0.05]"
                              >
                                Low Priority
                              </button>
                              <button
                                onClick={() => {
                                  setQuickAddPriority("none");
                                  setShowQuickPriorityPicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-neutral-400 hover:bg-white/[0.05]"
                              >
                                None
                              </button>
                            </div>
                          )}
                        </div>

                        {/* List / Category Trigger */}
                        <div className="relative" ref={quickListRef}>
                          <button
                            type="button"
                            onClick={() => setShowQuickListPicker(!showQuickListPicker)}
                            className={cn(
                              "p-1 rounded text-neutral-500 hover:text-neutral-200 transition-colors cursor-pointer",
                              quickAddListId && "text-sky-400"
                            )}
                            title="Set category / list"
                          >
                            <Hash className="w-4 h-4" />
                          </button>

                          {showQuickListPicker && (
                            <div className="absolute right-0 top-full mt-2 w-48 p-1.5 rounded-xl bg-[#18181c] border border-[#26262b] shadow-2xl text-xs space-y-1 z-50">
                              <button
                                onClick={() => {
                                  setQuickAddListId(undefined);
                                  setShowQuickListPicker(false);
                                }}
                                className="w-full text-left px-2 py-1 rounded text-neutral-300 hover:bg-white/[0.05]"
                              >
                                Inbox
                              </button>
                              {lists.map((l: Doc<"lists">) => (
                                <button
                                  key={l._id}
                                  onClick={() => {
                                    setQuickAddListId(l._id);
                                    setShowQuickListPicker(false);
                                  }}
                                  className="w-full text-left px-2 py-1 rounded text-neutral-300 hover:bg-white/[0.05] flex items-center gap-1.5"
                                >
                                  {l.icon && <span>{l.icon}</span>}
                                  <span className="truncate">{l.name}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Task Groups Sections Matching Screenshot 1 & 2 */}
                  <div className="space-y-6 pt-1">
                    {groups.map((group) => {
                      const isCollapsed = Boolean(collapsedSections[group.id]);
                      if (group.tasks.length === 0 && groupBy !== "list") return null;

                      return (
                        <div key={group.id} className="space-y-1">
                          {/* Section Header */}
                          <button
                            onClick={() => toggleSection(group.id)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-white hover:text-neutral-200 cursor-pointer select-none py-1 group/sec"
                          >
                            {isCollapsed ? (
                              <ChevronRight className="w-3.5 h-3.5 text-neutral-400 group-hover/sec:text-white" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 group-hover/sec:text-white" />
                            )}
                            {group.icon && <span className="text-xs">{group.icon}</span>}
                            <span>{group.title}</span>
                            <span className="text-neutral-500 font-normal text-xs ml-0.5">
                              {group.tasks.length}
                            </span>
                          </button>

                          {/* Task rows */}
                          {!isCollapsed && (
                            <div className="space-y-0.5">
                              {group.tasks.map(renderListTaskRow)}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* Completed Tasks Collapsible Section */}
                    {showCompleted && completedTasks.length > 0 && (
                      <div className="pt-4 border-t border-[#232328] space-y-1">
                        <button
                          onClick={() => toggleSection("completed")}
                          className="flex items-center gap-1.5 text-xs font-semibold text-neutral-400 hover:text-white cursor-pointer select-none py-1"
                        >
                          {collapsedSections["completed"] ? (
                            <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                          )}
                          <span>Completed</span>
                          <span className="text-neutral-500 font-normal text-xs ml-0.5">
                            {completedTasks.length}
                          </span>
                        </button>

                        {!collapsedSections["completed"] && (
                          <div className="space-y-0.5">
                            {completedTasks.map(renderListTaskRow)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* VIEW MODE 2: KANBAN / BOARD VIEW (Matching Image 3) */}
            {viewMode === "kanban" && (
              <div className="flex-1 overflow-x-auto custom-scrollbar px-6 py-5 flex items-start gap-4 h-full">
                {groups.map((col) => (
                  <div
                    key={col.id}
                    className="w-72 sm:w-80 shrink-0 flex flex-col max-h-full"
                  >
                    {/* Column Header Matching Screenshot 3 */}
                    <div className="flex items-center justify-between pb-3 px-1">
                      <div className="flex items-center gap-2">
                        {col.icon && <span className="text-xs">{col.icon}</span>}
                        <span className="text-xs font-semibold text-white tracking-tight">
                          {col.title}
                        </span>
                        <span className="text-neutral-500 text-xs font-normal">
                          {col.tasks.length}
                        </span>
                      </div>

                      {/* Plus button to add task directly to this column */}
                      <button
                        onClick={async () => {
                          const targetList = col.listId || (col.id !== "inbox" ? col.id : undefined);
                          await handleCreateTask(
                            "New Task",
                            undefined,
                            undefined,
                            undefined,
                            undefined,
                            undefined,
                            targetList
                          );
                        }}
                        className="text-neutral-400 hover:text-white p-1 rounded-md hover:bg-white/[0.06] transition-colors cursor-pointer"
                        title={`Add task to ${col.title}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Draggable Drop Target & Cards Container */}
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropOnColumn(e, col.listId || (col.id !== "inbox" ? col.id : undefined))}
                      className="space-y-2.5 overflow-y-auto custom-scrollbar flex-1 pr-1 min-h-[120px]"
                    >
                      {col.tasks.map(renderKanbanCard)}
                    </div>
                  </div>
                ))}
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
              listName={
                lists.find((l: Doc<"lists">) => l._id === singleTaskDetails.listId)?.name || "Inbox"
              }
              listId={singleTaskDetails.listId}
              onListChange={(newListId) => {
                setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
                  ...prev,
                  [selectedTaskId]: { listId: newListId ? (newListId as Id<"lists">) : undefined },
                }));
                updateTask({
                  taskId: selectedTaskId,
                  patch: { listId: newListId ? (newListId as Id<"lists">) : null },
                });
              }}
              tagIds={singleTaskDetails.tagIds || []}
              onToggleTag={(tId) => {
                const currentTags = singleTaskDetails.tagIds || [];
                const targetTagId = tId as Id<"tags">;
                const newTags = currentTags.includes(targetTagId)
                  ? currentTags.filter((id) => id !== targetTagId)
                  : [...currentTags, targetTagId];

                setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
                  ...prev,
                  [selectedTaskId]: { tagIds: newTags },
                }));
                updateTask({
                  taskId: selectedTaskId,
                  patch: { tagIds: newTags },
                });
              }}
              projectName={
                allProjects.find((p: Doc<"projects">) => p._id === singleTaskDetails.projectId)?.name
              }
              projectId={singleTaskDetails.projectId}
              projectsList={allProjects.map((p: Doc<"projects">) => ({ id: p._id, name: p.name }))}
              onProjectChange={(pid) => {
                setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
                  ...prev,
                  [selectedTaskId]: { projectId: pid ? (pid as Id<"projects">) : undefined },
                }));
                updateTask({
                  taskId: selectedTaskId,
                  patch: { projectId: pid ? (pid as Id<"projects">) : null },
                });
              }}
              completed={singleTaskDetails.status === "completed"}
              subtasks={(singleTaskDetails.checklistItems || []).map((i: any) => ({
                id: i._id,
                text: i.text,
                done: i.done,
              }))}
              onToggleComplete={() => {
                const willComplete = singleTaskDetails.status !== "completed";
                handleOptimisticComplete(selectedTaskId, willComplete);
              }}
              onDueDateChange={(dueTimestamp) => {
                setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
                  ...prev,
                  [selectedTaskId]: { dueDate: dueTimestamp },
                }));
                updateTask({ taskId: selectedTaskId, patch: { dueDate: dueTimestamp } });
              }}
              onDateAndTimeChange={(dateData) => {
                setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
                  ...prev,
                  [selectedTaskId]: {
                    dueDate: dateData.dueDate,
                    dueTime: dateData.dueTime,
                    allDay: dateData.allDay,
                    durationEstimateMin: dateData.durationEstimateMin,
                    recurrenceRule: dateData.recurrenceRule,
                  },
                }));
                updateTask({
                  taskId: selectedTaskId,
                  patch: {
                    dueDate: dateData.dueDate !== undefined ? dateData.dueDate : null,
                    dueTime: dateData.dueTime !== undefined ? dateData.dueTime : null,
                    allDay: dateData.allDay ?? true,
                    durationEstimateMin: dateData.durationEstimateMin !== undefined ? dateData.durationEstimateMin : null,
                    recurrenceRule: dateData.recurrenceRule !== undefined ? dateData.recurrenceRule : null,
                  },
                });
              }}
              onPriorityChange={(newPriority) => {
                setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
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
                setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
                  ...prev,
                  [selectedTaskId]: { title: newTitle },
                }));
                updateTask({ taskId: selectedTaskId, patch: { title: newTitle } });
              }}
              onNotesChange={(newNotes) => {
                setOptimisticOverrides((prev: Record<string, Partial<Doc<"tasks">>>) => ({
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
          <div className="w-full max-w-[460px] rounded-2xl bg-[#161619] border border-[#26262b] p-6 shadow-2xl space-y-5 select-none font-sans">
            <h3 className="text-center text-base font-bold text-white tracking-wide">
              {editingListId ? "Edit List" : "New List"}
            </h3>

            <form
              onSubmit={async (e) => {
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
                    folderId: newListFolderId && newListFolderId !== "none" ? (newListFolderId as Id<"folders">) : undefined,
                  });
                }
                setNewListName("");
                setShowCreateListModal(false);
              }}
              className="space-y-4"
            >
              <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-[#101013] border border-[#26262b] focus-within:border-primary">
                <button
                  type="button"
                  onClick={() => setShowListIconPicker(!showListIconPicker)}
                  className="w-10 h-10 rounded-lg bg-popover border border-[var(--border-hover)] hover:bg-[var(--card-elevated)] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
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

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#26262b]">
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
          <div className="w-full max-w-[420px] rounded-2xl bg-[#161619] border border-[#26262b] p-6 shadow-2xl space-y-5 select-none font-sans">
            <h3 className="text-center text-base font-bold text-white tracking-wide">
              {editingFolderId ? "Edit Folder" : "New Folder"}
            </h3>

            <form
              onSubmit={async (e) => {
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
              }}
              className="space-y-4"
            >
              <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-[#101013] border border-[#26262b] focus-within:border-primary">
                <button
                  type="button"
                  onClick={() => setShowFolderIconPicker(!showFolderIconPicker)}
                  className="w-10 h-10 rounded-lg bg-popover border border-[var(--border-hover)] hover:bg-[var(--card-elevated)] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
                  title="Pick Icon"
                >
                  <RenderIcon icon={newFolderIcon} color={newFolderColor} className="text-lg" />
                </button>

                <input
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder name (e.g. Work, Study)"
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

              {/* Footer Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#26262b]">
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

      {/* In-App Drag-to-Group Dialog */}
      {groupModalState.isOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-[420px] rounded-2xl bg-[#161619] border border-[#26262b] p-6 shadow-2xl space-y-5 select-none font-sans">
            <h3 className="text-center text-base font-bold text-white tracking-wide">
              Create Group
            </h3>

            <div className="space-y-4">
              <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-[#101013] border border-[#26262b]">
                <input
                  autoFocus
                  value={groupModalState.folderName}
                  onChange={(e) =>
                    setGroupModalState((prev) => ({ ...prev, folderName: e.target.value }))
                  }
                  placeholder="Group Name"
                  className="w-full bg-transparent border-none outline-none text-sm font-medium text-white placeholder:text-neutral-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#26262b]">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setGroupModalState((prev) => ({ ...prev, isOpen: false }))}
                  className="text-xs text-neutral-400 hover:text-white px-4"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={async () => {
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
                  }}
                  className="text-xs font-semibold px-6 rounded-xl shadow-xs"
                >
                  Group
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
