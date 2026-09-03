"use client";

import React, { useMemo } from "react";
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
  CalendarEventItem,
  CalendarModuleType,
} from "@/components/modules/calendar";
import { useCalendar } from "@/hooks/useCalendar";
import { Id } from "@/convex/_generated/dataModel";

import { useRouter } from "next/navigation";

export default function CalendarPage() {
  const router = useRouter();
  const {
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
    toggleCategoryVisibility,
    handleAddCategory,
    handleUpdateCategory,
    handleDeleteCategory,
    displayedItems: calendarEvents,
    handlePrevious,
    handleNext,
    handleToday,
    handleToggleTaskComplete,
    createCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    createTask,
    removeTask,
  } = useCalendar();

  const handleSelectItem = (ev: CalendarEventItem) => {
    if (ev.type === "habit") {
      router.push("/habits");
      return;
    }
    if (ev.type === "exam") {
      const courseId = ev.raw?.courseId;
      if (courseId) {
        router.push(`/study/${courseId}`);
      } else {
        router.push("/study");
      }
      return;
    }
    setInspectedItem(ev);
  };

  const formattedMonthTitle = useMemo(() => {
    return currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }, [currentDate]);

  const weekStartDate = useMemo(() => {
    const d = new Date(currentDate);
    const day = (d.getDay() + 6) % 7; // Monday-first
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [currentDate]);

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
    durationEstimateMin?: number;
  }) => {
    try {
      await createTask({
        title: data.title,
        dueDate: data.dueDate,
        dueTime: data.dueTime,
        priority: data.priority,
        durationEstimateMin: data.durationEstimateMin,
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

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* 1. Primary Navigation Sidebar */}
      <Sidebar activeRoute="/calendar" />

      {/* 2. Contextual Calendar Sub-Sidebar */}
      <CalendarSubSidebar
        events={calendarEvents}
        categories={categories}
        visibleCategories={visibleCategories}
        onToggleCategoryVisibility={toggleCategoryVisibility}
        onSelectCategory={setSelectedCategory}
        onSelectEvent={handleSelectItem}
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
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-background relative">
        <CalendarHeaderBar
          dateRange={formattedMonthTitle}
          viewMode={viewMode}
          onViewChange={setViewMode}
          onPrev={handlePrevious}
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

        <main className="flex-1 p-3 sm:p-5 overflow-hidden flex flex-col min-h-0">
          {viewMode === "month" && (
            <MonthViewGrid
              currentDate={currentDate}
              events={calendarEvents}
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectItem}
              onToggleTask={(id) => handleToggleTaskComplete(id as Id<"tasks">, true)}
            />
          )}

          {viewMode === "week" && (
            <WeekViewGrid
              startDate={weekStartDate}
              daysCount={7}
              events={calendarEvents}
              onSelectSlot={handleSelectSlot}
              onSelectRange={handleSelectRange}
              onSelectEvent={handleSelectItem}
              onToggleTask={(id) => handleToggleTaskComplete(id as Id<"tasks">, true)}
            />
          )}

          {viewMode === "3day" && (
            <WeekViewGrid
              startDate={currentDate}
              daysCount={3}
              events={calendarEvents}
              onSelectSlot={handleSelectSlot}
              onSelectRange={handleSelectRange}
              onSelectEvent={handleSelectItem}
              onToggleTask={(id) => handleToggleTaskComplete(id as Id<"tasks">, true)}
            />
          )}

          {viewMode === "day" && (
            <DayTimelineView
              date={currentDate}
              events={calendarEvents}
              onSelectSlot={handleSelectSlot}
              onSelectRange={handleSelectRange}
              onSelectEvent={handleSelectItem}
              onToggleTask={(id) => handleToggleTaskComplete(id as Id<"tasks">, true)}
            />
          )}

          {viewMode === "agenda" && (
            <AgendaView
              events={calendarEvents}
              onSelectEvent={handleSelectItem}
              onToggleTask={(id) => handleToggleTaskComplete(id as Id<"tasks">, true)}
            />
          )}
        </main>

        <UnifiedItemDetailDrawer
          item={inspectedItem}
          isOpen={Boolean(inspectedItem)}
          categories={categories}
          onClose={() => setInspectedItem(null)}
          onToggleTask={(id) => handleToggleTaskComplete(id as Id<"tasks">, true)}
          onUpdateEvent={handleUpdateEvent}
          onDelete={handleDeleteItem}
        />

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
