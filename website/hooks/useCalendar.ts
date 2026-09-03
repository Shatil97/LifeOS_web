"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";
import {
  CalendarViewType,
  CalendarEventItem,
  CustomCategory,
  CalendarModuleType,
  toLocalDateString,
} from "@/components/modules/calendar-components";

export interface UseCalendarOptions {
  initialDate?: Date;
  initialViewMode?: CalendarViewType;
}

export function useCalendar(options: UseCalendarOptions = {}) {
  const [currentDate, setCurrentDate] = useState<Date>(
    options.initialDate || new Date()
  );

  const [viewModeState, setViewModeState] = useState<CalendarViewType>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("lifeos_calendar_view_mode");
      if (saved && ["month", "week", "3day", "day", "agenda"].includes(saved)) {
        return saved as CalendarViewType;
      }
    }
    return options.initialViewMode || "month";
  });

  const setViewMode = useCallback((mode: CalendarViewType) => {
    setViewModeState(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("lifeos_calendar_view_mode", mode);
    }
  }, []);

  const [showSubSidebar, setShowSubSidebar] = useState(true);

  const [selectedCategoryState, setSelectedCategoryState] = useState<
    string | undefined
  >(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("lifeos_calendar_selected_category");
      if (saved) return saved;
    }
    return undefined;
  });

  const setSelectedCategory = useCallback((cat: string | undefined) => {
    setSelectedCategoryState(cat);
    if (typeof window !== "undefined") {
      if (cat) {
        localStorage.setItem("lifeos_calendar_selected_category", cat);
      } else {
        localStorage.removeItem("lifeos_calendar_selected_category");
      }
    }
  }, []);

  const viewMode = viewModeState;
  const selectedCategory = selectedCategoryState;

  const [inspectedItem, setInspectedItem] =
    useState<CalendarEventItem | null>(null);

  // Hidden categories for visibility toggling
  const [hiddenCategoryIds, setHiddenCategoryIds] = useState<Set<string>>(
    new Set()
  );

  // Quick Schedule Dialog state
  const [quickScheduleState, setQuickScheduleState] = useState<{
    isOpen: boolean;
    date: Date;
    startHour?: number;
    endHour?: number;
    initialCategory?: string;
  }>({
    isOpen: false,
    date: new Date(),
  });

  const { isAuthenticated } = useConvexAuth();

  // Convex Categories Query & Mutations
  const rawDbCategories = useQuery(
    api.categories.listCategories,
    isAuthenticated ? undefined : "skip"
  );
  const createCategoryMutation = useMutation(api.categories.createCategory);
  const updateCategoryMutation = useMutation(api.categories.updateCategory);
  const deleteCategoryMutation = useMutation(api.categories.deleteCategory);

  const categories: CustomCategory[] = useMemo(() => {
    if (!rawDbCategories) return [];
    return rawDbCategories.map((c) => ({
      id: c._id,
      label: c.name,
      color: c.color,
      icon: c.icon,
      isDefault: c.isDefault ?? false,
    }));
  }, [rawDbCategories]);

  const visibleCategories = useMemo(() => {
    const visible = new Set<string>();
    for (const c of categories) {
      if (!hiddenCategoryIds.has(c.id)) {
        visible.add(c.id);
        visible.add(c.label.toLowerCase());
      }
    }
    return visible;
  }, [categories, hiddenCategoryIds]);

  const toggleCategoryVisibility = useCallback((catId: string) => {
    setHiddenCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) {
        next.delete(catId);
      } else {
        next.add(catId);
      }
      return next;
    });
  }, []);

  const handleAddCategory = useCallback(
    async (newCat: { name: string; color: string; icon?: string }) => {
      try {
        await createCategoryMutation({
          name: newCat.name,
          color: newCat.color,
          icon: newCat.icon,
        });
      } catch (err) {
        console.error("Failed to create category:", err);
      }
    },
    [createCategoryMutation]
  );

  const handleUpdateCategory = useCallback(
    async (
      catId: string,
      patch: { name?: string; color?: string; icon?: string }
    ) => {
      try {
        await updateCategoryMutation({
          categoryId: catId as Id<"calendarCategories">,
          patch,
        });
      } catch (err) {
        console.error("Failed to update category:", err);
      }
    },
    [updateCategoryMutation]
  );

  const handleDeleteCategory = useCallback(
    async (catId: string) => {
      try {
        await deleteCategoryMutation({
          categoryId: catId as Id<"calendarCategories">,
        });
      } catch (err) {
        console.error("Failed to delete category:", err);
      }
    },
    [deleteCategoryMutation]
  );

  // Compute date range for current view
  const queryRange = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    if (viewMode === "month") {
      const start = new Date(year, month - 1, 15, 0, 0, 0).getTime();
      const end = new Date(year, month + 2, 15, 23, 59, 59, 999).getTime();
      return { startDate: start, endDate: end };
    }

    if (viewMode === "week") {
      const startDay = new Date(currentDate);
      const day = (startDay.getDay() + 6) % 7;
      startDay.setDate(startDay.getDate() - day);
      startDay.setHours(0, 0, 0, 0);

      const endDay = new Date(startDay);
      endDay.setDate(startDay.getDate() + 7);
      endDay.setHours(23, 59, 59, 999);

      return { startDate: startDay.getTime(), endDate: endDay.getTime() };
    }

    if (viewMode === "3day") {
      const startDay = new Date(currentDate);
      startDay.setHours(0, 0, 0, 0);

      const endDay = new Date(startDay);
      endDay.setDate(startDay.getDate() + 2);
      endDay.setHours(23, 59, 59, 999);

      return { startDate: startDay.getTime(), endDate: endDay.getTime() };
    }

    if (viewMode === "agenda") {
      const start = new Date(year, month, 1, 0, 0, 0).getTime();
      const end = new Date(year, month + 1, 0, 23, 59, 59, 999).getTime();
      return { startDate: start, endDate: end };
    }

    // day
    const startDay = new Date(currentDate);
    startDay.setHours(0, 0, 0, 0);

    const endDay = new Date(currentDate);
    endDay.setHours(23, 59, 59, 999);

    return { startDate: startDay.getTime(), endDate: endDay.getTime() };
  }, [currentDate, viewMode]);

  // Convex Live Queries
  const unifiedData = useQuery(
    api.calendar.getUnifiedRange,
    isAuthenticated ? queryRange : "skip"
  );

  // Convex Mutations
  const createTaskMutation = useMutation(api.tasks.create);
  const completeTaskMutation = useMutation(api.tasks.complete);
  const uncompleteTaskMutation = useMutation(api.tasks.uncomplete);
  const removeTaskMutation = useMutation(api.tasks.remove);

  const createCalendarEventMutation = useMutation(api.calendar.createEvent);
  const updateCalendarEventMutation = useMutation(api.calendar.updateEvent);
  const deleteCalendarEventMutation = useMutation(api.calendar.deleteEvent);

  // Optimistic overrides map for zero-lag task completion
  const [optimisticOverrides, setOptimisticOverrides] = useState<
    Record<string, Partial<Doc<"tasks">>>
  >({});

  // Unified items mapping
  const allUnifiedItems: CalendarEventItem[] = useMemo(() => {
    if (!unifiedData) return [];

    const items: CalendarEventItem[] = [];

    // 1. Tasks
    for (const t of unifiedData.tasks) {
      if (!t.dueDate) continue;
      const opt = optimisticOverrides[t._id];
      const isCompleted = opt?.status ? opt.status === "completed" : t.status === "completed";

      const dueTime = opt?.dueTime !== undefined ? opt.dueTime : t.dueTime;
      const durationMin =
        opt?.durationEstimateMin !== undefined
          ? opt.durationEstimateMin
          : t.durationEstimateMin;

      let endTime: string | undefined = undefined;
      if (dueTime && durationMin) {
        const [h, m] = dueTime.split(":").map(Number);
        const totalMinutes = (h || 0) * 60 + (m || 0) + durationMin;
        const endH = Math.floor(totalMinutes / 60) % 24;
        const endM = totalMinutes % 60;
        endTime = `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
      } else if (dueTime) {
        // Default 30-min block for tasks with a specific time
        const [h, m] = dueTime.split(":").map(Number);
        const totalMinutes = (h || 0) * 60 + (m || 0) + 30;
        const endH = Math.floor(totalMinutes / 60) % 24;
        const endM = totalMinutes % 60;
        endTime = `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
      }

      const isAllDay = dueTime ? false : (t.allDay ?? true);

      items.push({
        id: t._id,
        title: t.title,
        type: "task",
        date: t.startDate || t.dueDate,
        startTime: dueTime,
        endTime: endTime,
        dueTime: dueTime,
        allDay: isAllDay,
        completed: isCompleted,
        priority: t.priority,
        category: "Work & Projects",
        subtitle: t.listId ? "Task" : "Inbox Task",
        description: t.notes,
        colorTheme: isCompleted ? "#71717A" : "#8B5CF6",
        iconName: "check-square",
        raw: t,
      });
    }

    // 2. Custom Calendar Events
    for (const e of unifiedData.events) {
      items.push({
        id: e._id,
        title: e.title,
        type: "event",
        date: e.startDate,
        endDate: e.endDate,
        startTime: e.startTime,
        endTime: e.endTime,
        allDay: e.allDay,
        category: e.tag || "Meetings & Syncs",
        tag: e.tag,
        location: e.location,
        description: e.description,
        bulletPoints: e.bulletPoints,
        attachment: e.attachment,
        colorTheme: e.colorTheme || "#007AFF",
        iconName: e.icon || "calendar",
        raw: e,
      });
    }

    // 3. Habit Checkins
    if (unifiedData.habitCheckins) {
      for (const h of unifiedData.habitCheckins) {
        const dateMs = new Date(h.date).getTime();

        items.push({
          id: h._id,
          title: h.habitName,
          type: "habit",
          date: dateMs,
          allDay: true,
          completed: true,
          category: "Personal & Routine",
          subtitle: "Habit Check-in",
          colorTheme: h.habitColor || "#10B981",
          iconName: h.habitIcon || "flame",
          raw: h,
        });
      }
    }

    // 4. Exams
    if (unifiedData.exams) {
      for (const exam of unifiedData.exams) {
        if (!exam.date) continue;
        items.push({
          id: exam._id,
          title: `${exam.courseCode || "Course"} — ${exam.label || exam.type.toUpperCase()}`,
          type: "exam",
          date: exam.date,
          allDay: true,
          category: "Academic & Study",
          subtitle: exam.courseName || "Exam",
          colorTheme: "#F43F5E",
          iconName: "graduation-cap",
          raw: exam,
        });
      }
    }

    // 5. Milestones
    if (unifiedData.milestones) {
      for (const m of unifiedData.milestones) {
        if (!m.dueDate) continue;
        items.push({
          id: m._id,
          title: m.title,
          type: "milestone",
          date: m.dueDate,
          allDay: true,
          completed: m.done,
          category: "Work & Projects",
          subtitle: "Project Milestone",
          colorTheme: "#F59E0B",
          iconName: "target",
          raw: m,
        });
      }
    }

    // 6. Content Items
    if (unifiedData.contentItems) {
      for (const c of unifiedData.contentItems) {
        if (!c.scheduledAt) continue;
        items.push({
          id: c._id,
          title: c.title,
          type: "content",
          date: c.scheduledAt,
          allDay: false,
          completed: c.status === "posted",
          category: "Content Pipeline",
          subtitle: `${c.accountPlatform || "Post"} (${c.status})`,
          colorTheme: "#06B6D4",
          iconName: "share-2",
          raw: c,
        });
      }
    }


    return items;
  }, [unifiedData, optimisticOverrides]);

  // Filter items by category visibility & selected category filter
  const displayedItems = useMemo(() => {
    return allUnifiedItems.filter((item) => {
      if (selectedCategory && selectedCategory !== "all") {
        if (item.category?.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      if (hiddenCategoryIds.size > 0 && item.category) {
        if (!visibleCategories.has(item.category.toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [allUnifiedItems, selectedCategory, hiddenCategoryIds, visibleCategories]);

  // Navigation helpers
  const handlePrevious = useCallback(() => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (viewMode === "month") d.setMonth(d.getMonth() - 1);
      else if (viewMode === "week") d.setDate(d.getDate() - 7);
      else if (viewMode === "3day") d.setDate(d.getDate() - 3);
      else d.setDate(d.getDate() - 1);
      return d;
    });
  }, [viewMode]);

  const handleNext = useCallback(() => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      if (viewMode === "month") d.setMonth(d.getMonth() + 1);
      else if (viewMode === "week") d.setDate(d.getDate() + 7);
      else if (viewMode === "3day") d.setDate(d.getDate() + 3);
      else d.setDate(d.getDate() + 1);
      return d;
    });
  }, [viewMode]);

  const handleToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  const handleToggleTaskComplete = useCallback(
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

  return {
    currentDate,
    setCurrentDate,
    viewMode,
    setViewMode,
    showSubSidebar,
    setShowSubSidebar,
    selectedCategory,
    setSelectedCategory,
    inspectedItem,
    setInspectedItem,
    quickScheduleState,
    setQuickScheduleState,
    categories,
    visibleCategories,
    hiddenCategoryIds,
    toggleCategoryVisibility,
    handleAddCategory,
    handleUpdateCategory,
    handleDeleteCategory,
    allUnifiedItems,
    displayedItems,
    handlePrevious,
    handleNext,
    handleToday,
    handleToggleTaskComplete,
    createCalendarEvent: createCalendarEventMutation,
    updateCalendarEvent: updateCalendarEventMutation,
    deleteCalendarEvent: deleteCalendarEventMutation,
    createTask: createTaskMutation,
    removeTask: removeTaskMutation,
  };
}
