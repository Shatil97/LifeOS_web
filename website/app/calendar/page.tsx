"use client";

import React, { useState, useMemo } from "react";
import { Sidebar } from "@/components/shared/layout";
import {
  CalendarSubSidebar,
  CalendarHeaderBar,
  MonthViewGrid,
  WeekViewGrid,
  DayTimelineView,
  AgendaView,
  QuickScheduleDialog,
  UnifiedItemDetailDrawer,
  CalendarViewType,
  CalendarEventItem,
  CustomCategory,
  PALETTE_COLORS,
  CalendarModuleType,
  toLocalDateString,
} from "@/components/modules/calendar-components";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";

const DEFAULT_CATEGORIES: CustomCategory[] = [
  { id: "default_0", label: "Work & Projects", color: "#8B5CF6", isDefault: true },
  { id: "default_1", label: "Meetings & Syncs", color: "#007AFF", isDefault: true },
  { id: "default_2", label: "Personal & Routine", color: "#10B981", isDefault: true },
  { id: "default_3", label: "Academic & Study", color: "#F43F5E", isDefault: true },
  { id: "default_4", label: "Unscheduled / Backlog", color: "#F59E0B", isDefault: true },
];

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewType>("month");
  const [showSubSidebar, setShowSubSidebar] = useState(true);

  // 1. Convex Categories Query & Mutations
  const rawDbCategories = useQuery(api.categories.listCategories);
  const createCategoryMutation = useMutation(api.categories.createCategory);
  const updateCategoryMutation = useMutation(api.categories.updateCategory);
  const deleteCategoryMutation = useMutation(api.categories.deleteCategory);

  const categories: CustomCategory[] = useMemo(() => {
    if (!rawDbCategories) {
      return [];
    }
    return rawDbCategories.map((c) => ({
      id: c._id,
      label: c.name,
      color: c.color,
      icon: c.icon,
      isDefault: c.isDefault ?? false,
    }));
  }, [rawDbCategories]);

  // Visibility Checkboxes
  const [hiddenCategoryIds, setHiddenCategoryIds] = useState<Set<string>>(new Set());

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

  const toggleCategoryVisibility = (catId: string) => {
    setHiddenCategoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) {
        next.delete(catId);
      } else {
        next.add(catId);
      }
      return next;
    });
  };

  const handleAddCategory = async (newCat: { name: string; color: string; icon?: string }) => {
    try {
      await createCategoryMutation({
        name: newCat.name,
        color: newCat.color,
        icon: newCat.icon,
      });
    } catch (err) {
      console.error("Failed to create category:", err);
    }
  };

  const handleUpdateCategory = async (catId: string, patch: { name?: string; color?: string; icon?: string }) => {
    try {
      await updateCategoryMutation({
        categoryId: catId,
        patch,
      });
    } catch (err) {
      console.error("Failed to update category:", err);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    try {
      await deleteCategoryMutation({
        categoryId: catId,
      });
    } catch (err) {
      console.error("Failed to delete category:", err);
    }
  };

  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [inspectedItem, setInspectedItem] = useState<CalendarEventItem | null>(null);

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

  // 2. Query Range based on reference date & view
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

  // 3. Convex Live Queries
  const unifiedData = useQuery(api.calendar.getUnifiedRange, queryRange);

  // 4. Convex Live Mutations
  const createTask = useMutation(api.tasks.create);
  const completeTask = useMutation(api.tasks.complete);
  const uncompleteTask = useMutation(api.tasks.uncomplete);
  const removeTask = useMutation(api.tasks.remove);

  const createCalendarEvent = useMutation(api.calendar.createEvent);
  const updateCalendarEvent = useMutation(api.calendar.updateEvent);
  const deleteCalendarEvent = useMutation(api.calendar.deleteEvent);

  // Optimistic overrides map for zero-lag task completion
  const [optimisticOverrides, setOptimisticOverrides] = useState<
    Record<string, Partial<Doc<"tasks">>>
  >({});

  // 5. Map & Filter Unified Data into CalendarEventItem[]
  const calendarEvents = useMemo<CalendarEventItem[]>(() => {
    if (!unifiedData) return [];

    const items: CalendarEventItem[] = [];

    // A. Tasks
    if (unifiedData.tasks) {
      for (const t of unifiedData.tasks) {
        const override = optimisticOverrides[t._id] || {};
        const isCompleted =
          override.status !== undefined
            ? override.status === "completed"
            : t.status === "completed";

        if (t.dueDate) {
          items.push({
            id: t._id,
            title: override.title || t.title,
            type: "task",
            date: t.dueDate,
            dueTime: t.dueTime,
            allDay: t.allDay || !t.dueTime,
            completed: isCompleted,
            priority: (override.priority as any) || t.priority,
            subtitle: t.notes,
            tag: "work",
            category: "work",
            colorTheme: "teal",
            raw: t,
          });
        }
      }
    }

    // B. Direct Calendar Events
    if ((unifiedData as any).events) {
      for (const ev of (unifiedData as any).events) {
        items.push({
          id: ev._id,
          title: ev.title,
          type: "event",
          date: ev.startDate,
          endDate: ev.endDate,
          startTime: ev.startTime,
          endTime: ev.endTime,
          allDay: ev.allDay || (!ev.startTime && !ev.endTime),
          location: ev.location,
          subtitle: ev.description,
          tag: ev.tag || "meetings",
          category: ev.tag || "meetings",
          attachment: ev.attachment,
          colorTheme: ev.colorTheme || "blue",
          iconName: ev.icon || "briefcase",
          bulletPoints: ev.bulletPoints,
          raw: ev,
        });
      }
    }

    // C. Habit Check-ins
    if (unifiedData.habitCheckins) {
      for (const h of unifiedData.habitCheckins) {
        const [y, m, d] = h.date.split("-").map(Number);
        const checkinDate = new Date(y, m - 1, d, 9, 0).getTime();

        items.push({
          id: h._id,
          title: h.habitName || "Habit Check-in",
          type: "habit",
          date: checkinDate,
          allDay: true,
          completed: h.done,
          tag: "personal",
          category: "personal",
          colorTheme: "olive",
          iconName: "sun",
          raw: h,
        });
      }
    }

    // D. Exams
    if (unifiedData.exams) {
      for (const ex of unifiedData.exams) {
        if (ex.date) {
          const typeLabel =
            ex.type === "mid"
              ? "Midterm Exam"
              : ex.type === "final"
              ? "Final Exam"
              : ex.label || "Class Test";

          items.push({
            id: ex._id,
            title: `${ex.courseCode || "Course"}: ${typeLabel}`,
            type: "exam",
            date: ex.date,
            allDay: false,
            dueTime: new Date(ex.date).toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }),
            subtitle: ex.courseName,
            tag: "academic",
            category: "academic",
            colorTheme: "rose",
            iconName: "graduation",
            raw: ex,
          });
        }
      }
    }

    // E. Project Milestones
    if (unifiedData.milestones) {
      for (const m of unifiedData.milestones) {
        if (m.dueDate) {
          items.push({
            id: m._id,
            title: `[${m.projectName || "Project"}] ${m.title}`,
            type: "milestone",
            date: m.dueDate,
            allDay: true,
            completed: m.done,
            tag: "work",
            category: "work",
            colorTheme: "lavender",
            iconName: "target",
            raw: m,
          });
        }
      }
    }

    // F. Content Items
    if (unifiedData.contentItems) {
      for (const c of unifiedData.contentItems) {
        if (c.scheduledAt) {
          const rawItem = c as any;
          const platformLabel = rawItem.accountPlatform ? rawItem.accountPlatform.toUpperCase() : "POST";
          items.push({
            id: c._id,
            title: `[${platformLabel}] ${c.title}`,
            type: "content",
            date: c.scheduledAt,
            allDay: false,
            dueTime: new Date(c.scheduledAt).toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }),
            subtitle: rawItem.accountHandle ? `${rawItem.accountHandle} • ${c.status}` : `Status: ${c.status}`,
            tag: "work",
            category: "work",
            colorTheme: "brown",
            iconName: "sparkles",
            raw: c,
          });
        }
      }
    }

    // Filter by Visibility Checkboxes
    return items.filter((item) => {
      const catKey = (item.category || item.tag || "unscheduled").toLowerCase();
      for (const catId of Array.from(visibleCategories)) {
        if (catKey.includes(catId.toLowerCase())) {
          return true;
        }
      }
      return false;
    });
  }, [unifiedData, optimisticOverrides, visibleCategories]);

  // 6. Navigation Actions
  const handlePrev = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (viewMode === "month" || viewMode === "agenda") {
        next.setMonth(next.getMonth() - 1);
      } else if (viewMode === "week") {
        next.setDate(next.getDate() - 7);
      } else if (viewMode === "3day") {
        next.setDate(next.getDate() - 3);
      } else if (viewMode === "day") {
        next.setDate(next.getDate() - 1);
      }
      return next;
    });
  };

  const handleNext = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (viewMode === "month" || viewMode === "agenda") {
        next.setMonth(next.getMonth() + 1);
      } else if (viewMode === "week") {
        next.setDate(next.getDate() + 7);
      } else if (viewMode === "3day") {
        next.setDate(next.getDate() + 3);
      } else if (viewMode === "day") {
        next.setDate(next.getDate() + 1);
      }
      return next;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const formattedMonthTitle = useMemo(() => {
    return currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }, [currentDate]);

  // 7. Interactive Handlers
  const handleSelectEvent = (item: CalendarEventItem) => {
    setInspectedItem(item);
  };

  const handleToggleTask = async (taskId: string) => {
    const task = unifiedData?.tasks?.find((t) => t._id === taskId);
    if (!task) return;

    const currentStatus =
      optimisticOverrides[taskId]?.status !== undefined
        ? optimisticOverrides[taskId]?.status
        : task.status;
    const willComplete = currentStatus !== "completed";

    setOptimisticOverrides((prev) => ({
      ...prev,
      [taskId]: {
        status: willComplete ? "completed" : "open",
        completedAt: willComplete ? Date.now() : undefined,
      },
    }));

    try {
      if (willComplete) {
        await completeTask({ taskId: taskId as Id<"tasks"> });
      } else {
        await uncompleteTask({ taskId: taskId as Id<"tasks"> });
      }
    } catch (err) {
      console.error("Failed to toggle task completion:", err);
    }
  };

  const handleSelectSlot = (date: Date, hour?: number) => {
    setQuickScheduleState({
      isOpen: true,
      date,
      startHour: hour,
      endHour: hour !== undefined ? hour + 1 : undefined,
      initialCategory: selectedCategory,
    });
  };

  const handleSelectRange = (date: Date, startHour: number, endHour: number) => {
    setQuickScheduleState({
      isOpen: true,
      date,
      startHour,
      endHour,
      initialCategory: selectedCategory,
    });
  };

  const handleCreateTaskFromDialog = async (data: {
    title: string;
    dueDate?: number;
    dueTime?: string;
    priority: "none" | "low" | "medium" | "high";
    category?: string;
  }) => {
    try {
      await createTask({
        title: data.title,
        dueDate: data.dueDate,
        dueTime: data.dueTime,
        priority: data.priority,
        allDay: !data.dueTime,
      });
    } catch (err) {
      console.error("Failed to create task:", err);
    }
  };

  const handleCreateEventFromDialog = async (data: {
    title: string;
    startDate: number;
    endDate?: number;
    startTime?: string;
    endTime?: string;
    allDay: boolean;
    location?: string;
    description?: string;
    colorTheme?: string;
    tag?: string;
    icon?: string;
    bulletPoints?: string[];
  }) => {
    try {
      await createCalendarEvent({
        title: data.title,
        startDate: data.startDate,
        endDate: data.endDate,
        startTime: data.startTime,
        endTime: data.endTime,
        allDay: data.allDay,
        location: data.location,
        description: data.description,
        colorTheme: data.colorTheme,
        tag: data.tag,
        icon: data.icon,
        bulletPoints: data.bulletPoints,
      });
    } catch (err) {
      console.error("Failed to create event:", err);
    }
  };

  const handleUpdateEvent = async (id: string, patch: Partial<CalendarEventItem>) => {
    try {
      await updateCalendarEvent({
        eventId: id as Id<"calendarEvents">,
        patch: {
          title: patch.title,
          description: patch.subtitle || (patch as any).description,
          location: patch.location,
          startDate: patch.date || (patch as any).startDate,
          startTime: patch.startTime,
          endTime: patch.endTime,
          colorTheme: patch.colorTheme,
          tag: patch.tag,
          bulletPoints: patch.bulletPoints,
        },
      });
    } catch (err) {
      console.error("Failed to update event:", err);
    }
  };

  const handleDeleteItem = async (id: string, type: CalendarModuleType) => {
    try {
      if (type === "task") {
        await removeTask({ taskId: id as Id<"tasks"> });
      } else if (type === "event") {
        await deleteCalendarEvent({ eventId: id as Id<"calendarEvents"> });
      }
      setInspectedItem(null);
    } catch (err) {
      console.error("Failed to delete item:", err);
    }
  };

  const weekStartDate = useMemo(() => {
    const d = new Date(currentDate);
    const day = (d.getDay() + 6) % 7; // Monday-first
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [currentDate]);

  return (
    <div className="flex h-screen w-full bg-[#101010] text-foreground overflow-hidden">
      {/* 1. Primary Navigation Sidebar */}
      <Sidebar activeRoute="/calendar" />

      {/* 2. Contextual Calendar Sub-Sidebar with Full Category Control */}
      <CalendarSubSidebar
        events={calendarEvents}
        categories={categories}
        visibleCategories={visibleCategories}
        onToggleCategoryVisibility={toggleCategoryVisibility}
        onSelectCategory={setSelectedCategory}
        onSelectEvent={handleSelectEvent}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
        onQuickAdd={(catId) =>
          setQuickScheduleState({
            isOpen: true,
            date: currentDate,
            initialCategory: catId,
          })
        }
        isOpen={showSubSidebar}
      />

      {/* 3. Main Calendar Engine Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#101010] relative">
        {/* Top Header Bar */}
        <CalendarHeaderBar
          dateRange={formattedMonthTitle}
          viewMode={viewMode}
          onViewChange={setViewMode}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          onQuickAdd={() =>
            setQuickScheduleState({
              isOpen: true,
              date: currentDate,
              initialCategory: selectedCategory,
            })
          }
          isSidebarOpen={showSubSidebar}
          onToggleSidebar={() => setShowSubSidebar(!showSubSidebar)}
        />

        {/* View Body */}
        <main className="flex-1 p-3 sm:p-5 overflow-hidden flex flex-col min-h-0">
          {viewMode === "month" && (
            <MonthViewGrid
              currentDate={currentDate}
              events={calendarEvents}
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              onToggleTask={handleToggleTask}
            />
          )}

          {viewMode === "week" && (
            <WeekViewGrid
              startDate={weekStartDate}
              daysCount={7}
              events={calendarEvents}
              onSelectSlot={handleSelectSlot}
              onSelectRange={handleSelectRange}
              onSelectEvent={handleSelectEvent}
              onToggleTask={handleToggleTask}
            />
          )}

          {viewMode === "3day" && (
            <WeekViewGrid
              startDate={currentDate}
              daysCount={3}
              events={calendarEvents}
              onSelectSlot={handleSelectSlot}
              onSelectRange={handleSelectRange}
              onSelectEvent={handleSelectEvent}
              onToggleTask={handleToggleTask}
            />
          )}

          {viewMode === "day" && (
            <DayTimelineView
              date={currentDate}
              events={calendarEvents}
              onSelectSlot={handleSelectSlot}
              onSelectRange={handleSelectRange}
              onSelectEvent={handleSelectEvent}
              onToggleTask={handleToggleTask}
            />
          )}

          {viewMode === "agenda" && (
            <AgendaView
              events={calendarEvents}
              onSelectEvent={handleSelectEvent}
              onToggleTask={handleToggleTask}
            />
          )}
        </main>

        {/* 4. Unified Right-Side Slide-Over Detail Drawer */}
        <UnifiedItemDetailDrawer
          item={inspectedItem}
          isOpen={Boolean(inspectedItem)}
          categories={categories}
          onClose={() => setInspectedItem(null)}
          onToggleTask={handleToggleTask}
          onUpdateEvent={handleUpdateEvent}
          onDelete={handleDeleteItem}
        />

        {/* 5. Polished Quick Schedule Dialog */}
        <QuickScheduleDialog
          isOpen={quickScheduleState.isOpen}
          initialDate={quickScheduleState.date}
          initialStartHour={quickScheduleState.startHour}
          initialEndHour={quickScheduleState.endHour}
          initialCategory={quickScheduleState.initialCategory}
          categories={categories}
          onClose={() =>
            setQuickScheduleState((prev) => ({ ...prev, isOpen: false }))
          }
          onCreateTask={handleCreateTaskFromDialog}
          onCreateEvent={handleCreateEventFromDialog}
        />
      </div>
    </div>
  );
}
