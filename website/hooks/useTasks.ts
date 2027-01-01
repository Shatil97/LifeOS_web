"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";

export type TaskViewMode = "list" | "kanban";

export interface UseTasksOptions {
  initialFilter?: string;
  initialListId?: string;
  initialViewMode?: TaskViewMode;
}

export function useTasks(options: UseTasksOptions = {}) {
  const [smartFilterState, setSmartFilterState] = useState<string | undefined>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("lifeos_tasks_smart_filter");
      if (saved) return saved;
    }
    return options.initialFilter || "all";
  });

  const setSmartFilter = useCallback((filter: string | undefined) => {
    setSmartFilterState(filter);
    if (typeof window !== "undefined") {
      if (filter) {
        localStorage.setItem("lifeos_tasks_smart_filter", filter);
      } else {
        localStorage.removeItem("lifeos_tasks_smart_filter");
      }
    }
  }, []);

  const [selectedListIdState, setSelectedListIdState] = useState<string | undefined>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("lifeos_tasks_selected_list_id");
      if (saved) return saved;
    }
    return options.initialListId;
  });

  const setSelectedListId = useCallback((listId: string | undefined) => {
    setSelectedListIdState(listId);
    if (typeof window !== "undefined") {
      if (listId) {
        localStorage.setItem("lifeos_tasks_selected_list_id", listId);
      } else {
        localStorage.removeItem("lifeos_tasks_selected_list_id");
      }
    }
  }, []);

  const [viewModeState, setViewModeState] = useState<TaskViewMode>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("lifeos_tasks_view_mode");
      if (saved && ["list", "kanban"].includes(saved)) {
        return saved as TaskViewMode;
      }
    }
    return options.initialViewMode || "list";
  });

  const setViewMode = useCallback((mode: TaskViewMode) => {
    setViewModeState(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("lifeos_tasks_view_mode", mode);
    }
  }, []);

  const smartFilter = smartFilterState;
  const selectedListId = selectedListIdState;
  const viewMode = viewModeState;

  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);
  const [showSubSidebar, setShowSubSidebar] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Collapsible section map for List groups and Kanban columns
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});

  // List-Scoped Sections (Each List & Inbox has its own isolated sections, defaulting to ["No Section"])
  const [sectionsByList, setSectionsByList] = useState<
    Record<string, string[]>
  >({
    inbox: ["No Section"],
  });
  const [taskSectionMap, setTaskSectionMap] = useState<Record<string, string>>(
    {}
  );
  const [editingSectionIdx, setEditingSectionIdx] = useState<number | null>(
    null
  );
  const [editingSectionName, setEditingSectionName] = useState("");
  const [newSectionName, setNewSectionName] = useState("");
  const [showAddSectionInput, setShowAddSectionInput] = useState(false);

  // In-app Modal States
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [editingFolderId, setEditingFolderId] = useState<Id<"folders"> | null>(
    null
  );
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
  const [newListViewType, setNewListViewType] = useState<
    "list" | "kanban" | "timeline"
  >("list");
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

  // Client-side exact midnight calculation for timezone synchronization
  const clientStartOfToday = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }, []);

  const { isAuthenticated } = useConvexAuth();

  // Convex Live Queries
  const allTasksRaw = useQuery(api.tasks.listAll, isAuthenticated ? {} : "skip") || [];
  const todayTasksRaw =
    useQuery(api.tasks.listToday, isAuthenticated ? { clientStartOfToday } : "skip") || [];
  const tomorrowTasksRaw =
    useQuery(api.tasks.listTomorrow, isAuthenticated ? { clientStartOfToday } : "skip") || [];
  const next7DaysTasksRaw =
    useQuery(api.tasks.listNext7Days, isAuthenticated ? { clientStartOfToday } : "skip") || [];
  const smartCounts = useQuery(
    api.tasks.getSmartCounts,
    isAuthenticated ? { clientStartOfToday } : "skip"
  );

  const folders = useQuery(api.folders.listFolders, isAuthenticated ? undefined : "skip") || [];
  const lists = useQuery(api.lists.listLists, isAuthenticated ? undefined : "skip") || [];
  const allProjects = useQuery(api.projects.list, isAuthenticated ? {} : "skip") || [];

  // Local optimistic overrides map for instant feedback
  const [optimisticOverrides, setOptimisticOverrides] = useState<
    Record<string, Partial<Doc<"tasks">>>
  >({});

  // Convex Live Mutations
  const createTaskMutation = useMutation(api.tasks.create);
  const updateTaskMutation = useMutation(api.tasks.update);
  const completeTaskMutation = useMutation(api.tasks.complete);
  const uncompleteTaskMutation = useMutation(api.tasks.uncomplete);
  const removeTaskMutation = useMutation(api.tasks.remove);
  const createFolderMutation = useMutation(api.folders.createFolder);
  const removeFolderMutation = useMutation(api.folders.removeFolder);
  const renameFolderMutation = useMutation(api.folders.renameFolder);
  const createListMutation = useMutation(api.lists.createList);
  const updateListMutation = useMutation(api.lists.updateList);
  const removeListMutation = useMutation(api.lists.removeList);

  const addChecklistItemMutation = useMutation(api.tasks.addChecklistItem);
  const toggleChecklistItemMutation = useMutation(
    api.tasks.toggleChecklistItem
  );
  const removeChecklistItemMutation = useMutation(
    api.tasks.removeChecklistItem
  );

  const singleTaskDetailsRaw = useQuery(
    api.tasks.get,
    selectedTaskId ? { taskId: selectedTaskId } : "skip"
  );

  const singleTaskDetails = useMemo(() => {
    if (!singleTaskDetailsRaw) return null;
    const opt = selectedTaskId ? optimisticOverrides[selectedTaskId] : null;
    return {
      ...singleTaskDetailsRaw,
      ...(opt || {}),
    };
  }, [singleTaskDetailsRaw, selectedTaskId, optimisticOverrides]);

  // Apply optimistic overrides on all tasks
  const allTasks = useMemo(
    () =>
      allTasksRaw.map((t) => ({
        ...t,
        ...(optimisticOverrides[t._id] || {}),
      })),
    [allTasksRaw, optimisticOverrides]
  );

  const todayTasks = useMemo(
    () =>
      todayTasksRaw.map((t) => ({
        ...t,
        ...(optimisticOverrides[t._id] || {}),
      })),
    [todayTasksRaw, optimisticOverrides]
  );

  const tomorrowTasks = useMemo(
    () =>
      tomorrowTasksRaw.map((t) => ({
        ...t,
        ...(optimisticOverrides[t._id] || {}),
      })),
    [tomorrowTasksRaw, optimisticOverrides]
  );

  const next7DaysTasks = useMemo(
    () =>
      next7DaysTasksRaw.map((t) => ({
        ...t,
        ...(optimisticOverrides[t._id] || {}),
      })),
    [next7DaysTasksRaw, optimisticOverrides]
  );

  // Determine displayed tasks based on filter / list
  const { rawTasks, currentTitle } = useMemo(() => {
    if (selectedListId) {
      const list = lists.find((l) => l._id === selectedListId);
      return {
        currentTitle: list ? list.name : "Custom List",
        rawTasks: allTasks.filter((t) => t.listId === selectedListId),
      };
    }

    switch (smartFilter) {
      case "all":
        return { currentTitle: "All", rawTasks: allTasks };
      case "today":
        return { currentTitle: "Today", rawTasks: todayTasks };
      case "tomorrow":
        return { currentTitle: "Tomorrow", rawTasks: tomorrowTasks };
      case "next7days":
        return { currentTitle: "Next 7 Days", rawTasks: next7DaysTasks };
      case "inbox":
        return {
          currentTitle: "Inbox",
          rawTasks: allTasks.filter((t) => !t.listId && !t.dueDate),
        };
      default:
        return { currentTitle: "All", rawTasks: allTasks };
    }
  }, [
    selectedListId,
    smartFilter,
    lists,
    allTasks,
    todayTasks,
    tomorrowTasks,
    next7DaysTasks,
  ]);

  // Current scope key for list-scoped sections
  const currentScopeKey = selectedListId ? selectedListId : "inbox";
  const currentSections = sectionsByList[currentScopeKey] || ["No Section"];

  // Filter tasks with search query
  const displayedTasks = useMemo(() => {
    if (!searchQuery.trim()) return rawTasks;
    const q = searchQuery.toLowerCase();
    return rawTasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q))
    );
  }, [rawTasks, searchQuery]);

  const openTasks = useMemo(
    () => displayedTasks.filter((t) => t.status === "open"),
    [displayedTasks]
  );

  const completedTasks = useMemo(
    () => displayedTasks.filter((t) => t.status === "completed"),
    [displayedTasks]
  );

  // Date boundaries & groupings
  const startOfToday = clientStartOfToday;
  const startOfTomorrow = startOfToday + 86400000;
  const startOfDayAfterTomorrow = startOfTomorrow + 86400000;

  const todayGroupTasks = useMemo(
    () =>
      openTasks.filter(
        (t) =>
          t.dueDate && t.dueDate >= startOfToday && t.dueDate < startOfTomorrow
      ),
    [openTasks, startOfToday, startOfTomorrow]
  );

  const tomorrowGroupTasks = useMemo(
    () =>
      openTasks.filter(
        (t) =>
          t.dueDate &&
          t.dueDate >= startOfTomorrow &&
          t.dueDate < startOfDayAfterTomorrow
      ),
    [openTasks, startOfTomorrow, startOfDayAfterTomorrow]
  );

  const upcomingGroupTasks = useMemo(
    () =>
      openTasks.filter(
        (t) => t.dueDate && t.dueDate >= startOfDayAfterTomorrow
      ),
    [openTasks, startOfDayAfterTomorrow]
  );

  const noDateGroupTasks = useMemo(
    () => openTasks.filter((t) => !t.dueDate),
    [openTasks]
  );

  // Completed groups
  const todayCompletedTasks = useMemo(
    () =>
      completedTasks.filter(
        (t) =>
          t.dueDate && t.dueDate >= startOfToday && t.dueDate < startOfTomorrow
      ),
    [completedTasks, startOfToday, startOfTomorrow]
  );

  const tomorrowCompletedTasks = useMemo(
    () =>
      completedTasks.filter(
        (t) =>
          t.dueDate &&
          t.dueDate >= startOfTomorrow &&
          t.dueDate < startOfDayAfterTomorrow
      ),
    [completedTasks, startOfTomorrow, startOfDayAfterTomorrow]
  );

  const upcomingCompletedTasks = useMemo(
    () =>
      completedTasks.filter(
        (t) => t.dueDate && t.dueDate >= startOfDayAfterTomorrow
      ),
    [completedTasks, startOfDayAfterTomorrow]
  );

  const noDateCompletedTasks = useMemo(
    () => completedTasks.filter((t) => !t.dueDate),
    [completedTasks]
  );

  const toggleSection = useCallback((sectionKey: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  }, []);

  // Instant optimistic completion toggle
  const handleOptimisticComplete = useCallback(
    (taskId: Id<"tasks">, willComplete: boolean) => {
      setOptimisticOverrides((prev) => ({
        ...prev,
        [taskId]: { status: willComplete ? "completed" : "open" },
      }));

      if (willComplete) {
        completeTaskMutation({ taskId });
      } else {
        uncompleteTaskMutation({ taskId });
      }
    },
    [completeTaskMutation, uncompleteTaskMutation]
  );

  const handleCreateTask = useCallback(
    async (
      title: string,
      date?: string,
      priority?: string,
      specificDueDate?: number,
      dueTime?: string,
      durationEstimateMin?: number,
      customListId?: string,
      tagIds?: string[],
      allDay?: boolean
    ) => {
      let prio: "high" | "medium" | "low" | "none" = "none";
      if (priority === "high" || priority === "medium" || priority === "low") {
        prio = priority;
      }

      let dueTimeMs: number | undefined = specificDueDate;
      if (dueTimeMs === undefined) {
        if (date) {
          const dLower = date.toLowerCase();
          if (dLower.includes("today")) {
            dueTimeMs = clientStartOfToday + 12 * 3600 * 1000;
          } else if (dLower.includes("tomorrow")) {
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

      const targetListId = customListId
        ? (customListId as Id<"lists">)
        : selectedListId
        ? (selectedListId as Id<"lists">)
        : undefined;

      const isAllDay = dueTime ? false : (allDay ?? true);

      return await createTaskMutation({
        title,
        priority: prio,
        listId: targetListId,
        dueDate: dueTimeMs,
        dueTime: dueTime,
        durationEstimateMin: durationEstimateMin,
        allDay: isAllDay,
        tagIds: tagIds ? (tagIds as Id<"tags">[]) : [],
      });
    },
    [clientStartOfToday, createTaskMutation, selectedListId, smartFilter]
  );

  return {
    // State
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
    currentTitle,
    currentScopeKey,
    currentSections,
    collapsedSections,
    setCollapsedSections,
    toggleSection,
    clientStartOfToday,

    // Task Collections
    allTasks,
    rawTasks,
    displayedTasks,
    openTasks,
    completedTasks,
    todayGroupTasks,
    tomorrowGroupTasks,
    upcomingGroupTasks,
    noDateGroupTasks,
    todayCompletedTasks,
    tomorrowCompletedTasks,
    upcomingCompletedTasks,
    noDateCompletedTasks,

    // Smart data & metadata
    smartCounts,
    folders,
    lists,
    allProjects,
    singleTaskDetails,

    // Sections state
    sectionsByList,
    setSectionsByList,
    taskSectionMap,
    setTaskSectionMap,
    editingSectionIdx,
    setEditingSectionIdx,
    editingSectionName,
    setEditingSectionName,
    newSectionName,
    setNewSectionName,
    showAddSectionInput,
    setShowAddSectionInput,

    // Folder Modal state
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

    // List Modal state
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

    // Group Modal state
    groupModalState,
    setGroupModalState,

    // Optimistic
    optimisticOverrides,
    setOptimisticOverrides,

    // Handlers & Mutations
    handleCreateTask,
    handleOptimisticComplete,
    createTask: createTaskMutation,
    updateTask: updateTaskMutation,
    completeTask: completeTaskMutation,
    uncompleteTask: uncompleteTaskMutation,
    removeTask: removeTaskMutation,
    createFolder: createFolderMutation,
    removeFolder: removeFolderMutation,
    renameFolder: renameFolderMutation,
    createList: createListMutation,
    updateList: updateListMutation,
    removeList: removeListMutation,
    addChecklistItem: addChecklistItemMutation,
    toggleChecklistItem: toggleChecklistItemMutation,
    removeChecklistItem: removeChecklistItemMutation,
  };
}

