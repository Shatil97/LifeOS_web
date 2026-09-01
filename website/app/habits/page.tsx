"use client";

import React from "react";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  HabitSummaryBanner,
  HabitCard,
  HabitFormModal,
  HabitDetailDrawer,
  HabitHeatmapMatrix,
  HabitItemData,
} from "@/components/modules/habits";
import { useHabits, HabitFilterType } from "@/hooks/useHabits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Flame,
  Search,
  Plus,
  Filter,
  Grid,
  List,
  Sparkles,
  Archive,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function HabitsPage() {
  const {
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
    habitsStats,
    selectedHabitData,
    displayedHabits,
    createHabit,
    updateHabit,
    toggleCheckIn,
    archiveHabit,
    unarchiveHabit,
    removeHabit,
  } = useHabits();

  const handleToggleCheckIn = async (habitId: any, dateStr: string) => {
    try {
      await toggleCheckIn(habitId, dateStr);
    } catch (err) {
      console.error("Failed to toggle check-in:", err);
    }
  };


  const handleCreateSubmit = async (data: any) => {
    try {
      await createHabit({
        name: data.name,
        description: data.description,
        icon: data.icon,
        color: data.color,
        timeOfDay: data.timeOfDay,
        frequencyType: data.frequencyType || "daily",
        weekdays: data.weekdays,
        timesPerWeek: data.timesPerWeek,
        targetCount: data.targetCount,
        targetUnit: data.targetUnit,
      });
      setIsCreateModalOpen(false);
    } catch (err) {
      console.error("Failed to create habit:", err);
    }
  };

  const handleUpdateSubmit = async (data: any) => {
    if (!editingHabit) return;
    try {
      await updateHabit({
        habitId: editingHabit._id as any,
        patch: {
          name: data.name,
          description: data.description,
          icon: data.icon,
          color: data.color,
          timeOfDay: data.timeOfDay,
          frequencyType: data.frequencyType,
          weekdays: data.weekdays,
          timesPerWeek: data.timesPerWeek,
          targetCount: data.targetCount,
          targetUnit: data.targetUnit,
        },
      });
      setEditingHabit(null);
    } catch (err) {
      console.error("Failed to update habit:", err);
    }
  };

  const filterTabs: { id: HabitFilterType; label: string; icon?: any }[] = [
    { id: "all", label: "All Habits" },
    { id: "morning", label: "Morning" },
    { id: "afternoon", label: "Afternoon" },
    { id: "evening", label: "Evening" },
    { id: "archived", label: "Archived", icon: Archive },
  ];

  return (
    <div className="flex h-screen w-full bg-[#101010] text-foreground overflow-hidden">
      <Sidebar activeRoute="/habits" />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-[#101010]">
        <TopBar title="Habits" />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          <HabitSummaryBanner
            totalActive={habitsStats?.totalActiveHabits ?? 0}
            completedToday={habitsStats?.totalCompletedToday ?? 0}
            completionRate={habitsStats?.todayCompletionRate ?? 0}
            maxStreak={habitsStats?.maxActiveStreak ?? 0}
            totalCompletions={habitsStats?.totalCompletionsAllTime ?? 0}
            onAddHabit={() => setIsCreateModalOpen(true)}
          />


          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#141414] border border-[#262626] overflow-x-auto max-w-full">
              {filterTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilter(tab.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-neutral-400 hover:text-neutral-200 hover:bg-[#1E1E1E]"
                    )}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search habits..."
                  className="pl-8 h-8 text-xs bg-[#141414] border-[#262626] text-neutral-200 rounded-lg placeholder:text-neutral-500"
                />
              </div>

              <div className="flex items-center p-0.5 rounded-lg bg-[#141414] border border-[#262626]">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "p-1.5 rounded-md transition-colors cursor-pointer",
                    viewMode === "list"
                      ? "bg-[#252525] text-white"
                      : "text-neutral-400 hover:text-neutral-200"
                  )}
                  title="List View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("matrix")}
                  className={cn(
                    "p-1.5 rounded-md transition-colors cursor-pointer",
                    viewMode === "matrix"
                      ? "bg-[#252525] text-white"
                      : "text-neutral-400 hover:text-neutral-200"
                  )}
                  title="Matrix View"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
              </div>

              <Button
                onClick={() => setIsCreateModalOpen(true)}
                size="sm"
                className="gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-xs h-8 px-3 shadow-md shadow-primary/20 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Habit</span>
              </Button>
            </div>
          </div>

          {viewMode === "list" ? (
            <div className="space-y-2.5">
              {displayedHabits.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#262626] bg-[#141414]/40 p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-neutral-800/60 border border-[#2D2D2D] flex items-center justify-center mx-auto text-neutral-400">
                    <Flame className="w-6 h-6 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-neutral-200">
                      {searchQuery
                        ? "No habits match your search"
                        : activeFilter === "archived"
                        ? "No archived habits"
                        : "No habits tracked yet"}
                    </h3>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                      Build atomic habits that stick. Set reminders, streak targets, and track your daily consistency.
                    </p>
                  </div>
                  {activeFilter !== "archived" && !searchQuery && (
                    <Button
                      onClick={() => setIsCreateModalOpen(true)}
                      size="sm"
                      className="gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-xs h-8 px-4 mt-2"
                    >
                      <Plus className="w-3.5 h-3.5" /> Create Your First Habit
                    </Button>
                  )}
                </div>
              ) : (
                displayedHabits.map((habit: any) => (
                  <HabitCard
                    key={habit._id}
                    habit={habit}
                    todayStr={todayStr}
                    recentDays={recentDays}
                    onToggleCheckIn={handleToggleCheckIn}
                    onSelectHabit={(h) => setSelectedHabitId(h._id as any)}
                    onEditHabit={(h) => setEditingHabit(h as any)}
                    onArchiveHabit={(id) => archiveHabit({ habitId: id as any })}
                    onDeleteHabit={(id) => removeHabit({ habitId: id as any })}
                  />
                ))
              )}
            </div>
          ) : (
            <HabitHeatmapMatrix
              habits={displayedHabits as any}
              days={matrixDays}
              onToggleCheckIn={handleToggleCheckIn}
              onSelectHabit={(h) => setSelectedHabitId(h._id as any)}
            />
          )}
        </main>

        <HabitFormModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSave={handleCreateSubmit}
        />

        <HabitFormModal
          isOpen={Boolean(editingHabit)}
          habit={editingHabit as any}
          onClose={() => setEditingHabit(null)}
          onSave={handleUpdateSubmit}
        />

        <HabitDetailDrawer
          habit={selectedHabitData as any}
          isOpen={Boolean(selectedHabitId)}
          onClose={() => setSelectedHabitId(null)}
          onToggleCheckIn={handleToggleCheckIn}
          onEditHabit={(h) => {
            setSelectedHabitId(null);
            setEditingHabit(h as any);
          }}
          onArchiveHabit={async (id) => {
            await archiveHabit({ habitId: id as any });
            setSelectedHabitId(null);
          }}
          onDeleteHabit={async (id) => {
            await removeHabit({ habitId: id as any });
            setSelectedHabitId(null);
          }}
        />
      </div>
    </div>
  );
}

