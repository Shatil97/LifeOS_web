"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  HabitSummaryBanner,
  HabitCard,
  HabitFormModal,
  HabitDetailDrawer,
  HabitHeatmapMatrix,
  HabitItemData,
  toLocalDateStr,
  shiftDate,
  WEEKDAYS_SHORT,
} from "@/components/modules/habit-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Flame,
  Search,
  Plus,
  Filter,
  ListFilter,
  Grid,
  List,
  Sparkles,
  Archive,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function HabitsPage() {
  const [activeFilter, setActiveFilter] = useState<"all" | "morning" | "afternoon" | "evening" | "archived">("all");
  const [viewMode, setViewMode] = useState<"list" | "matrix">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<HabitItemData | null>(null);
  const [selectedHabitId, setSelectedHabitId] = useState<Id<"habits"> | null>(null);

  const todayStr = useMemo(() => toLocalDateStr(new Date()), []);

  // Compute the last 7 days array for the quick-dots row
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

  // Convex Queries
  const habitsData = useQuery(api.habits.list, {
    includeArchived: activeFilter === "archived",
    daysWindow: 14,
  });

  const habitsStats = useQuery(api.habits.getStats, {});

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

  // Filter habits
  const filteredHabits = useMemo(() => {
    if (!habitsData) return [];
    return habitsData.filter((h) => {
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = h.name.toLowerCase().includes(q);
        const matchesDesc = h.description?.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc) return false;
      }

      // Time of day / archive filter
      if (activeFilter === "archived") return Boolean(h.archived);
      if (h.archived) return false;

      if (activeFilter === "all") return true;
      return h.timeOfDay === activeFilter;
    });
  }, [habitsData, searchQuery, activeFilter]);

  // Handlers
  const handleToggleCheckIn = async (habitId: string, dateStr: string, done?: boolean) => {
    try {
      await toggleCheckInMutation({
        habitId: habitId as Id<"habits">,
        date: dateStr,
        done,
      });
    } catch (err) {
      console.error("Failed to toggle check-in:", err);
    }
  };

  const handleSaveHabit = async (data: {
    name: string;
    description?: string;
    frequencyType: "daily" | "weekly_days" | "times_per_week";
    weekdays?: number[];
    timesPerWeek?: number;
    color: string;
    icon: string;
    timeOfDay: "anytime" | "morning" | "afternoon" | "evening";
    targetCount?: number;
    targetUnit?: string;
  }) => {
    try {
      if (editingHabit) {
        await updateHabitMutation({
          habitId: editingHabit._id as Id<"habits">,
          patch: data,
        });
      } else {
        await createHabitMutation(data);
      }
      setIsCreateModalOpen(false);
      setEditingHabit(null);
    } catch (err) {
      console.error("Failed to save habit:", err);
    }
  };

  const handleArchiveHabit = async (habitId: string) => {
    try {
      const habit = habitsData?.find((h) => h._id === habitId);
      if (habit?.archived) {
        await unarchiveHabitMutation({ habitId: habitId as Id<"habits"> });
      } else {
        await archiveHabitMutation({ habitId: habitId as Id<"habits"> });
      }
    } catch (err) {
      console.error("Failed to toggle archive habit:", err);
    }
  };

  const handleDeleteHabit = async (habitId: string) => {
    if (confirm("Are you sure you want to delete this habit and all its check-in records?")) {
      try {
        await removeHabitMutation({ habitId: habitId as Id<"habits"> });
        if (selectedHabitId === habitId) setSelectedHabitId(null);
      } catch (err) {
        console.error("Failed to delete habit:", err);
      }
    }
  };

  return (
    <div className="flex h-screen bg-[#0D0D0D] text-[#F3F3F3] overflow-hidden select-none">
      {/* Navigation Sidebar */}
      <Sidebar activeRoute="/habits" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          title="Habit Tracker"
          breadcrumbs={[{ label: "Life OS", href: "/today" }, { label: "Habits" }]}
        />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* Summary Banner */}
          <HabitSummaryBanner
            totalActive={habitsStats?.totalActiveHabits ?? 0}
            completedToday={habitsStats?.totalCompletedToday ?? 0}
            completionRate={habitsStats?.todayCompletionRate ?? 0}
            maxStreak={habitsStats?.maxActiveStreak ?? 0}
            totalCompletions={habitsStats?.totalCompletionsAllTime ?? 0}
            onAddHabit={() => {
              setEditingHabit(null);
              setIsCreateModalOpen(true);
            }}
          />

          {/* Controls Bar: Search, Filters & View Toggle */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-1">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search habits by name or motivation..."
                className="pl-9 bg-[#171717] border-[#2A2A2A] text-xs sm:text-sm text-white placeholder:text-neutral-500 rounded-xl focus-visible:ring-emerald-500/50"
              />
            </div>

            {/* Filter Pills & View Switcher */}
            <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1 sm:pb-0">
              <div className="flex items-center gap-1 bg-[#171717] p-1 rounded-xl border border-[#282828]">
                {[
                  { id: "all", label: "All" },
                  { id: "morning", label: "Morning" },
                  { id: "afternoon", label: "Afternoon" },
                  { id: "evening", label: "Evening" },
                  { id: "archived", label: "Archived" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilter(tab.id as any)}
                    className={cn(
                      "px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
                      activeFilter === tab.id
                        ? "bg-[#2A2A2A] text-emerald-400 shadow-xs"
                        : "text-neutral-400 hover:text-white"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* View Switcher */}
              <div className="flex items-center gap-0.5 bg-[#171717] p-1 rounded-xl border border-[#282828]">
                <button
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "p-1.5 rounded-lg text-neutral-400 hover:text-white transition-all cursor-pointer",
                    viewMode === "list" && "bg-[#2A2A2A] text-white"
                  )}
                  title="List View"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode("matrix")}
                  className={cn(
                    "p-1.5 rounded-lg text-neutral-400 hover:text-white transition-all cursor-pointer",
                    viewMode === "matrix" && "bg-[#2A2A2A] text-white"
                  )}
                  title="Matrix Heatmap View"
                >
                  <Grid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Habit View */}
          {filteredHabits.length === 0 ? (
            <div className="py-16 text-center rounded-2xl bg-[#141414] border border-dashed border-[#262626] space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                <Flame className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">No habits found</h3>
                <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                  {searchQuery
                    ? "Try adjusting your search query or active filter."
                    : "Create your first daily routine to begin tracking momentum and streaks."}
                </p>
              </div>
              <Button
                onClick={() => {
                  setEditingHabit(null);
                  setIsCreateModalOpen(true);
                }}
                className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs"
              >
                <Plus className="w-4 h-4" />
                Add Habit
              </Button>
            </div>
          ) : viewMode === "list" ? (
            <div className="space-y-3">
              {filteredHabits.map((habit) => (
                <HabitCard
                  key={habit._id}
                  habit={habit as HabitItemData}
                  todayStr={todayStr}
                  recentDays={recentDays}
                  onToggleCheckIn={handleToggleCheckIn}
                  onSelectHabit={(h) => setSelectedHabitId(h._id as Id<"habits">)}
                  onEditHabit={(h) => {
                    setEditingHabit(h);
                    setIsCreateModalOpen(true);
                  }}
                  onArchiveHabit={handleArchiveHabit}
                  onDeleteHabit={handleDeleteHabit}
                />
              ))}
            </div>
          ) : (
            <HabitHeatmapMatrix
              habits={filteredHabits as HabitItemData[]}
              days={matrixDays}
              onToggleCheckIn={handleToggleCheckIn}
              onSelectHabit={(h) => setSelectedHabitId(h._id as Id<"habits">)}
            />
          )}
        </main>
      </div>

      {/* Habit Create / Edit Modal */}
      <HabitFormModal
        isOpen={isCreateModalOpen}
        habit={editingHabit}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
      />

      {/* Habit Detail Drawer */}
      <HabitDetailDrawer
        isOpen={Boolean(selectedHabitId && selectedHabitData)}
        habit={selectedHabitData as any}
        onClose={() => setSelectedHabitId(null)}
        onToggleCheckIn={handleToggleCheckIn}
        onEditHabit={(h) => {
          setSelectedHabitId(null);
          setEditingHabit(h);
          setIsCreateModalOpen(true);
        }}
        onArchiveHabit={handleArchiveHabit}
        onDeleteHabit={handleDeleteHabit}
      />
    </div>
  );
}
