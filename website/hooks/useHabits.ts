"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  HabitItemData,
  toLocalDateStr,
  shiftDate,
  WEEKDAYS_SHORT,
} from "@/components/modules/habit-components";

export type HabitFilterType =
  | "all"
  | "morning"
  | "afternoon"
  | "evening"
  | "archived";

export function useHabits() {
  const [activeFilter, setActiveFilter] = useState<HabitFilterType>("all");
  const [viewMode, setViewMode] = useState<"list" | "matrix">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitItemData | null>(null);
  const [selectedHabitId, setSelectedHabitId] = useState<Id<"habits"> | null>(
    null
  );

  const todayStr = useMemo(() => toLocalDateStr(new Date()), []);

  // Compute the last 7 days array for quick-dots row
  const recentDays = useMemo(() => {
    const arr = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = shiftDate(todayStr, -i);
      const [y, m, d] = dateStr.split("-").map(Number);
      const dayOfWeek = new Date(y, m - 1, d).getDay();
      arr.push({
        dateStr,
        label: WEEKDAYS_SHORT[dayOfWeek],
        dayNum: d,
        isToday: dateStr === todayStr,
      });
    }
    return arr;
  }, [todayStr]);

  // Compute the last 14 days for the matrix view
  const matrixDays = useMemo(() => {
    const arr = [];
    for (let i = 13; i >= 0; i--) {
      const dateStr = shiftDate(todayStr, -i);
      const [y, m, d] = dateStr.split("-").map(Number);
      const dayOfWeek = new Date(y, m - 1, d).getDay();
      arr.push({
        dateStr,
        label: WEEKDAYS_SHORT[dayOfWeek],
        dayNum: d,
        isToday: dateStr === todayStr,
      });
    }
    return arr;
  }, [todayStr]);

  const { isAuthenticated } = useConvexAuth();

  // Convex Queries
  const habitsDataRaw = useQuery(
    api.habits.list,
    isAuthenticated
      ? {
          includeArchived: activeFilter === "archived",
          daysWindow: 14,
        }
      : "skip"
  );

  const habitsStats = useQuery(api.habits.getStats, isAuthenticated ? {} : "skip");

  const selectedHabitData = useQuery(
    api.habits.get,
    selectedHabitId ? { habitId: selectedHabitId } : "skip"
  );

  // Convex Mutations
  const createHabitMutation = useMutation(api.habits.create);
  const updateHabitMutation = useMutation(api.habits.update);
  const toggleCheckInMutation = useMutation(api.habits.toggleCheckIn);
  const archiveHabitMutation = useMutation(api.habits.archive);
  const unarchiveHabitMutation = useMutation(api.habits.unarchive);
  const removeHabitMutation = useMutation(api.habits.remove);

  // Filtered habits
  const displayedHabits = useMemo(() => {
    if (!habitsDataRaw) return [];
    let items = habitsDataRaw as HabitItemData[];

    if (activeFilter !== "all" && activeFilter !== "archived") {
      items = items.filter((h) => h.timeOfDay === activeFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          (h.description && h.description.toLowerCase().includes(q))
      );
    }

    return items;
  }, [habitsDataRaw, activeFilter, searchQuery]);

  const handleToggleCheckIn = useCallback(
    async (habitId: Id<"habits">, dateStr?: string) => {
      const targetDate = dateStr || todayStr;
      await toggleCheckInMutation({
        habitId,
        date: targetDate,
      });
    },
    [todayStr, toggleCheckInMutation]
  );

  return {
    activeFilter,
    setActiveFilter,
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    isCreateModalOpen,
    setIsCreateModalOpen,
    editingHabit,
    setEditingHabit,
    selectedHabitId,
    setSelectedHabitId,
    todayStr,
    recentDays,
    matrixDays,
    habits: displayedHabits,
    displayedHabits,
    allHabitsRaw: habitsDataRaw || [],
    habitsStats,
    selectedHabitData,
    handleToggleCheckIn,
    toggleCheckIn: handleToggleCheckIn,
    createHabit: createHabitMutation,
    updateHabit: updateHabitMutation,
    archiveHabit: archiveHabitMutation,
    unarchiveHabit: unarchiveHabitMutation,
    removeHabit: removeHabitMutation,
  };
}

