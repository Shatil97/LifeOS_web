"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RenderIcon, IconPicker } from "@/components/shared/icon-picker";
import {
  Flame,
  Check,
  Calendar as CalendarIcon,
  Trophy,
  Zap,
  MoreHorizontal,
  Plus,
  Edit2,
  Trash2,
  Archive,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Clock,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  ChevronLeft,
  ChevronRight,
  X,
  Target,
  BarChart2,
} from "lucide-react";

// Curated Habit Color Swatches
export const HABIT_COLORS = [
  { label: "Emerald", hex: "#10B981" },
  { label: "Teal", hex: "#14B8A6" },
  { label: "Cyan", hex: "#06B6D4" },
  { label: "Sky Blue", hex: "#0EA5E9" },
  { label: "Indigo", hex: "#6366F1" },
  { label: "Violet", hex: "#8B5CF6" },
  { label: "Purple", hex: "#A855F7" },
  { label: "Rose", hex: "#F43F5E" },
  { label: "Coral", hex: "#FF6464" },
  { label: "Orange", hex: "#FF9E43" },
  { label: "Amber", hex: "#F59E0B" },
  { label: "Lime", hex: "#84CC16" },
];

export const TIME_OF_DAY_CONFIG = {
  anytime: { label: "Anytime", icon: Clock, color: "text-neutral-400" },
  morning: { label: "Morning", icon: Sunrise, color: "text-amber-400" },
  afternoon: { label: "Afternoon", icon: Sun, color: "text-orange-400" },
  evening: { label: "Evening", icon: Sunset, color: "text-indigo-400" },
};

export const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Legacy demo components for components showcase page
export function HabitStreakDisplay({
  streak = 14,
  longestStreak = 30,
}: {
  streak?: number;
  longestStreak?: number;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-[#181818] border border-[#2B2B2B]">
      <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
        <Flame className="w-5 h-5 fill-amber-400 text-amber-400" />
      </div>
      <div className="space-y-0.5">
        <p className="text-sm font-bold text-white">{streak} Day Current Streak</p>
        <p className="text-xs text-neutral-400">Personal best: <strong className="text-white">{longestStreak} days</strong></p>
      </div>
    </div>
  );
}

export function HabitCompletionStats({
  rate7d = 85,
  rate30d = 92,
  rate90d = 78,
}: {
  rate7d?: number;
  rate30d?: number;
  rate90d?: number;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {[
        { label: "7 Days", val: rate7d },
        { label: "30 Days", val: rate30d },
        { label: "90 Days", val: rate90d },
      ].map((stat) => (
        <div key={stat.label} className="p-2.5 rounded-xl bg-[#181818] border border-[#2B2B2B] text-center space-y-1">
          <span className="text-[11px] text-neutral-400">{stat.label}</span>
          <p className="text-base font-bold font-mono text-emerald-400">{stat.val}%</p>
        </div>
      ))}
    </div>
  );
}

export function HabitCheckinHistoryCalendar() {
  const days = Array.from({ length: 28 }, (_, i) => ({
    day: i + 1,
    checked: [1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27].includes(i + 1),
  }));

  return (
    <div className="space-y-2 p-3.5 rounded-xl bg-[#181818] border border-[#2B2B2B]">
      <div className="flex items-center justify-between text-xs font-semibold text-white">
        <span>Monthly Check-in Log</span>
        <span className="font-mono text-emerald-400 text-xs">24/28 Days Done</span>
      </div>
      <div className="grid grid-cols-7 gap-2 pt-1 place-items-center">
        {days.map((d) => (
          <div
            key={d.day}
            className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-mono font-semibold transition-all",
              d.checked
                ? "bg-emerald-500 text-black font-bold shadow-xs"
                : "bg-[#242424] text-neutral-500 border border-[#333333]"
            )}
          >
            {d.day}
          </div>
        ))}
      </div>
    </div>
  );
}

// Local Date Formatter YYYY-MM-DD
export function toLocalDateStr(d: Date | number): string {
  const date = typeof d === "number" ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function shiftDate(dateStr: string, daysOffset: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d + daysOffset);
  return toLocalDateStr(date);
}

/* -------------------------------------------------------------------------- */
/* 1. Habit Summary Header Banner                                            */
/* -------------------------------------------------------------------------- */

export function HabitSummaryBanner({
  totalActive = 0,
  completedToday = 0,
  completionRate = 0,
  maxStreak = 0,
  totalCompletions = 0,
  onAddHabit,
}: {
  totalActive?: number;
  completedToday?: number;
  completionRate?: number;
  maxStreak?: number;
  totalCompletions?: number;
  onAddHabit?: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#1E1E1E] to-[#141414] border border-[#2B2B2B] p-5 sm:p-6 shadow-xl">
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
            <Zap className="w-3.5 h-3.5" />
            <span>Habit Tracking & Consistency</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
            <span>Daily Routines</span>
            <span className="text-sm font-normal text-neutral-400">
              ({completedToday}/{totalActive} completed today)
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-lg">
            Build compounding momentum. Track your daily habits, retain active streaks, and inspect monthly completion heatmaps.
          </p>
        </div>

        {/* Action Button & Quick Stats */}
        <div className="flex flex-wrap items-center gap-3">
          {onAddHabit && (
            <Button
              onClick={onAddHabit}
              className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-950/40 cursor-pointer h-10 px-4 rounded-xl"
            >
              <Plus className="w-4 h-4" />
              New Habit
            </Button>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 mt-5 border-t border-[#262626]">
        <div className="p-3 rounded-xl bg-[#181818] border border-[#242424] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 font-medium">Today's Rate</p>
            <p className="text-lg font-black font-mono text-emerald-400">{completionRate}%</p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#181818] border border-[#242424] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 fill-amber-400" />
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 font-medium">Best Active Streak</p>
            <p className="text-lg font-black font-mono text-amber-400">{maxStreak} <span className="text-xs font-sans font-normal text-neutral-400">days</span></p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#181818] border border-[#242424] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 font-medium">Active Habits</p>
            <p className="text-lg font-black font-mono text-cyan-400">{totalActive}</p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#181818] border border-[#242424] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-neutral-400 font-medium">Total Check-ins</p>
            <p className="text-lg font-black font-mono text-purple-400">{totalCompletions}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Interactive Habit Card                                                  */
/* -------------------------------------------------------------------------- */

export interface HabitItemData {
  _id: string;
  name: string;
  description?: string;
  frequencyType: "daily" | "weekly_days" | "times_per_week";
  weekdays?: number[];
  timesPerWeek?: number;
  color?: string;
  icon?: string;
  timeOfDay?: "anytime" | "morning" | "afternoon" | "evening";
  targetCount?: number;
  targetUnit?: string;
  archived?: boolean;
  isTodayDone?: boolean;
  currentStreak?: number;
  longestStreak?: number;
  totalCompletions?: number;
  recentCheckins?: Record<string, boolean>;
}

export function HabitCard({
  habit,
  todayStr,
  recentDays,
  onToggleCheckIn,
  onSelectHabit,
  onEditHabit,
  onArchiveHabit,
  onDeleteHabit,
}: {
  habit: HabitItemData;
  todayStr: string;
  recentDays: { dateStr: string; label: string; dayNum: number; isToday: boolean }[];
  onToggleCheckIn: (habitId: string, dateStr: string, done?: boolean) => void;
  onSelectHabit: (habit: HabitItemData) => void;
  onEditHabit: (habit: HabitItemData) => void;
  onArchiveHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const colorHex = habit.color || "#10B981";
  const timeConfig = TIME_OF_DAY_CONFIG[habit.timeOfDay || "anytime"];
  const TimeIcon = timeConfig.icon;

  const isTodayDone = Boolean(habit.isTodayDone || habit.recentCheckins?.[todayStr]);

  // Frequency human-readable text
  const getFrequencyLabel = () => {
    if (habit.frequencyType === "daily") return "Daily";
    if (habit.frequencyType === "weekly_days") {
      if (!habit.weekdays || habit.weekdays.length === 0) return "Specific Days";
      if (habit.weekdays.length === 7) return "Daily";
      if (habit.weekdays.length === 5 && !habit.weekdays.includes(0) && !habit.weekdays.includes(6)) {
        return "Weekdays";
      }
      return habit.weekdays.map((w) => WEEKDAYS_SHORT[w]).join(", ");
    }
    if (habit.frequencyType === "times_per_week") {
      return `${habit.timesPerWeek || 3}x per week`;
    }
    return "Daily";
  };

  return (
    <div
      onClick={() => onSelectHabit(habit)}
      className={cn(
        "group relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#161616] hover:bg-[#1A1A1A] border transition-all duration-200 cursor-pointer shadow-md",
        isTodayDone
          ? "border-emerald-500/30 bg-[#161B18]/70 shadow-emerald-950/10"
          : "border-[#262626] hover:border-[#383838]"
      )}
    >
      {/* Left Color Accent Bar */}
      <div
        className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all"
        style={{ backgroundColor: colorHex }}
      />

      {/* Left: Icon, Name, Badges */}
      <div className="flex items-start gap-3.5 pl-2 min-w-0 flex-1">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs text-base transition-transform group-hover:scale-105"
          style={{ backgroundColor: `${colorHex}1A`, color: colorHex }}
        >
          <RenderIcon icon={habit.icon || "🔥"} color={colorHex} className="w-5 h-5 text-base" />
        </div>

        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight truncate group-hover:text-neutral-100">
              {habit.name}
            </h3>
            {habit.currentStreak !== undefined && habit.currentStreak > 0 && (
              <Badge
                variant="outline"
                className="gap-1 px-2 py-0.5 text-[11px] font-mono font-bold bg-amber-500/10 border-amber-500/30 text-amber-400 rounded-md"
              >
                <Flame className="w-3 h-3 fill-amber-400" />
                <span>{habit.currentStreak}d streak</span>
              </Badge>
            )}
          </div>

          {habit.description && (
            <p className="text-xs text-neutral-400 line-clamp-1">{habit.description}</p>
          )}

          <div className="flex items-center gap-2 flex-wrap pt-0.5">
            <span className="text-[11px] text-neutral-400 font-medium flex items-center gap-1 bg-[#202020] px-2 py-0.5 rounded-md border border-[#2E2E2E]">
              <CalendarIcon className="w-3 h-3 text-neutral-400" />
              {getFrequencyLabel()}
            </span>

            {habit.timeOfDay && habit.timeOfDay !== "anytime" && (
              <span className={cn("text-[11px] font-medium flex items-center gap-1 bg-[#202020] px-2 py-0.5 rounded-md border border-[#2E2E2E]", timeConfig.color)}>
                <TimeIcon className="w-3 h-3" />
                {timeConfig.label}
              </span>
            )}

            {habit.targetCount && (
              <span className="text-[11px] text-neutral-400 font-mono bg-[#202020] px-2 py-0.5 rounded-md border border-[#2E2E2E]">
                🎯 {habit.targetCount} {habit.targetUnit || ""}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: 7-Day Mini Dots & Today Large Check-in Button */}
      <div
        className="flex items-center justify-between sm:justify-end gap-4 pl-2 sm:pl-0 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 7-Day interactive dots */}
        <div className="flex items-center gap-1.5 bg-[#121212] px-2.5 py-1.5 rounded-xl border border-[#242424]">
          {recentDays.map((d) => {
            const isDone = Boolean(habit.recentCheckins?.[d.dateStr]);
            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => onToggleCheckIn(habit._id, d.dateStr, !isDone)}
                title={`${d.label} (${d.dateStr}): ${isDone ? "Done" : "Incomplete"} - Click to toggle`}
                className={cn(
                  "flex flex-col items-center justify-center w-7 h-9 rounded-lg text-[10px] font-mono transition-all cursor-pointer select-none",
                  isDone
                    ? "text-white font-bold shadow-xs scale-100"
                    : "text-neutral-500 hover:text-neutral-300 hover:bg-[#202020]",
                  d.isToday && !isDone && "ring-1 ring-neutral-500/50 bg-[#1A1A1A]"
                )}
                style={{
                  backgroundColor: isDone ? colorHex : undefined,
                }}
              >
                <span className="text-[9px] uppercase font-sans font-semibold opacity-75">
                  {d.label[0]}
                </span>
                <span className="text-[10px] font-bold">
                  {isDone ? "✓" : d.dayNum}
                </span>
              </button>
            );
          })}
        </div>

        {/* Large Today Check-in Action Button */}
        <button
          type="button"
          onClick={() => onToggleCheckIn(habit._id, todayStr, !isTodayDone)}
          className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-md select-none active:scale-90",
            isTodayDone
              ? "text-white shadow-emerald-950/40 ring-2 ring-emerald-400/40"
              : "bg-[#202020] hover:bg-[#2A2A2A] text-neutral-400 hover:text-white border border-[#333333]"
          )}
          style={{
            backgroundColor: isTodayDone ? colorHex : undefined,
          }}
          title={isTodayDone ? "Completed for today! Click to undo" : "Mark completed for today"}
        >
          <Check className={cn("w-5 h-5 transition-transform", isTodayDone ? "scale-110 stroke-[3]" : "stroke-[2]")} />
        </button>

        {/* 3-Dot Options Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg text-neutral-500 hover:text-white hover:bg-[#262626] transition-colors cursor-pointer"
            title="Habit Options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 top-full mt-1 w-36 rounded-xl bg-[#1C1C1C] border border-[#2D2D2D] p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSelectHabit(habit);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 cursor-pointer text-neutral-300 hover:text-white text-left"
              >
                <BarChart2 className="w-3.5 h-3.5 text-neutral-400" />
                <span>Analytics</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onEditHabit(habit);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 cursor-pointer text-neutral-300 hover:text-white text-left"
              >
                <Edit2 className="w-3.5 h-3.5 text-neutral-400" />
                <span>Edit Habit</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onArchiveHabit(habit._id);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 cursor-pointer text-neutral-300 hover:text-white text-left"
              >
                <Archive className="w-3.5 h-3.5 text-neutral-400" />
                <span>{habit.archived ? "Unarchive" : "Archive"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onDeleteHabit(habit._id);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 cursor-pointer text-left"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Habit Form Modal (Create / Edit)                                       */
/* -------------------------------------------------------------------------- */

export function HabitFormModal({
  isOpen,
  habit,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  habit?: HabitItemData | null;
  onClose: () => void;
  onSave: (data: {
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
  }) => void;
}) {
  const [name, setName] = useState(habit?.name || "");
  const [description, setDescription] = useState(habit?.description || "");
  const [frequencyType, setFrequencyType] = useState<"daily" | "weekly_days" | "times_per_week">(
    habit?.frequencyType || "daily"
  );
  const [weekdays, setWeekdays] = useState<number[]>(habit?.weekdays || [1, 2, 3, 4, 5]);
  const [timesPerWeek, setTimesPerWeek] = useState<number>(habit?.timesPerWeek || 3);
  const [color, setColor] = useState(habit?.color || "#10B981");
  const [icon, setIcon] = useState(habit?.icon || "🔥");
  const [timeOfDay, setTimeOfDay] = useState<"anytime" | "morning" | "afternoon" | "evening">(
    habit?.timeOfDay || "anytime"
  );
  const [targetCount, setTargetCount] = useState<string>(
    habit?.targetCount ? String(habit.targetCount) : ""
  );
  const [targetUnit, setTargetUnit] = useState(habit?.targetUnit || "");
  const [showIconPicker, setShowIconPicker] = useState(false);

  if (!isOpen) return null;

  const toggleWeekday = (day: number) => {
    if (weekdays.includes(day)) {
      if (weekdays.length > 1) {
        setWeekdays(weekdays.filter((d) => d !== day));
      }
    } else {
      setWeekdays([...weekdays, day].sort());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      frequencyType,
      weekdays: frequencyType === "weekly_days" ? weekdays : undefined,
      timesPerWeek: frequencyType === "times_per_week" ? timesPerWeek : undefined,
      color,
      icon,
      timeOfDay,
      targetCount: targetCount ? parseFloat(targetCount) : undefined,
      targetUnit: targetUnit.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg rounded-2xl bg-[#171717] border border-[#2B2B2B] p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#262626]">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span>{habit ? "Edit Habit" : "Create New Habit"}</span>
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#252525] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Icon & Color Selector Bar */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-transform hover:scale-105 cursor-pointer shadow-md shrink-0 border border-[#333333]"
              style={{ backgroundColor: `${color}20`, color }}
              title="Change Icon"
            >
              <RenderIcon icon={icon} color={color} className="w-6 h-6 text-xl" />
            </button>

            <div className="flex-1 space-y-1">
              <label className="text-xs font-semibold text-neutral-300">Habit Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Morning Meditation, Read 20 Pages..."
                className="bg-[#1C1C1C] border-[#2E2E2E] text-white focus-visible:ring-emerald-500 rounded-xl"
                autoFocus
                required
              />
            </div>
          </div>

          {/* Icon Picker Popover */}
          {showIconPicker && (
            <div className="p-3 rounded-xl bg-[#121212] border border-[#2D2D2D] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-400">Select Icon or Emoji</span>
                <button
                  type="button"
                  onClick={() => setShowIconPicker(false)}
                  className="text-xs text-neutral-400 hover:text-white cursor-pointer"
                >
                  Done
                </button>
              </div>
              <IconPicker
                selectedIcon={icon}
                selectedColor={color}
                onSelect={(newIcon) => {
                  setIcon(newIcon);
                  setShowIconPicker(false);
                }}
                onClose={() => setShowIconPicker(false)}
              />
            </div>
          )}

          {/* Color Swatches */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Color Theme</label>
            <div className="flex items-center gap-2 flex-wrap">
              {HABIT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  className={cn(
                    "w-7 h-7 rounded-full transition-all cursor-pointer relative flex items-center justify-center",
                    color === c.hex ? "ring-2 ring-white ring-offset-2 ring-offset-[#171717] scale-110" : "hover:scale-105 opacity-80 hover:opacity-100"
                  )}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                >
                  {color === c.hex && <Check className="w-3.5 h-3.5 text-black stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-300">Description / Motivation (Optional)</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this habit matters..."
              className="bg-[#1C1C1C] border-[#2E2E2E] text-white focus-visible:ring-emerald-500 rounded-xl"
            />
          </div>

          {/* Frequency Type */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300">Frequency Cadence</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "daily", label: "Every Day" },
                { id: "weekly_days", label: "Specific Days" },
                { id: "times_per_week", label: "Weekly Goal" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFrequencyType(f.id as any)}
                  className={cn(
                    "py-2 px-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer text-center",
                    frequencyType === f.id
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold"
                      : "bg-[#1C1C1C] border-[#2E2E2E] text-neutral-400 hover:text-white"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Specific Weekdays Selector */}
            {frequencyType === "weekly_days" && (
              <div className="pt-2 flex items-center justify-between gap-1">
                {WEEKDAYS_SHORT.map((dayName, idx) => {
                  const active = weekdays.includes(idx);
                  return (
                    <button
                      key={dayName}
                      type="button"
                      onClick={() => toggleWeekday(idx)}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer",
                        active
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "bg-[#222222] text-neutral-500 hover:bg-[#2A2A2A] hover:text-neutral-300"
                      )}
                    >
                      {dayName}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Times per week counter */}
            {frequencyType === "times_per_week" && (
              <div className="pt-2 flex items-center gap-3">
                <span className="text-xs text-neutral-400">Target frequency:</span>
                <div className="flex items-center gap-2">
                  {[2, 3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setTimesPerWeek(num)}
                      className={cn(
                        "w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer",
                        timesPerWeek === num
                          ? "bg-emerald-600 text-white"
                          : "bg-[#222222] text-neutral-400 hover:text-white"
                      )}
                    >
                      {num}x
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Time of Day */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Time of Day</label>
            <div className="grid grid-cols-4 gap-2">
              {Object.entries(TIME_OF_DAY_CONFIG).map(([key, config]) => {
                const Icon = config.icon;
                const active = timeOfDay === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTimeOfDay(key as any)}
                    className={cn(
                      "py-2 px-2 rounded-xl text-xs font-medium transition-all border cursor-pointer flex flex-col items-center justify-center gap-1",
                      active
                        ? "bg-[#2A2A2A] border-emerald-500 text-white font-bold shadow-xs"
                        : "bg-[#1C1C1C] border-[#2E2E2E] text-neutral-400 hover:text-white"
                    )}
                  >
                    <Icon className={cn("w-4 h-4", config.color)} />
                    <span className="text-[11px]">{config.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Quantity (Optional) */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-300">Target Value (Optional)</label>
              <Input
                type="number"
                value={targetCount}
                onChange={(e) => setTargetCount(e.target.value)}
                placeholder="e.g., 8, 20, 1000"
                className="bg-[#1C1C1C] border-[#2E2E2E] text-white focus-visible:ring-emerald-500 rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-300">Unit (Optional)</label>
              <Input
                value={targetUnit}
                onChange={(e) => setTargetUnit(e.target.value)}
                placeholder="e.g., glasses, pages, mins"
                className="bg-[#1C1C1C] border-[#2E2E2E] text-white focus-visible:ring-emerald-500 rounded-xl"
              />
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#262626]">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="text-neutral-400 hover:text-white cursor-pointer rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer rounded-xl px-5"
            >
              {habit ? "Save Changes" : "Create Habit"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Habit Detail & Analytics Drawer                                        */
/* -------------------------------------------------------------------------- */

export function HabitDetailDrawer({
  isOpen,
  habit,
  onClose,
  onToggleCheckIn,
  onEditHabit,
  onArchiveHabit,
  onDeleteHabit,
}: {
  isOpen: boolean;
  habit?: (HabitItemData & {
    rate7d?: number;
    rate30d?: number;
    rate90d?: number;
    checkinsMap?: Record<string, { done: boolean; value?: number; note?: string }>;
  }) | null;
  onClose: () => void;
  onToggleCheckIn: (habitId: string, dateStr: string, done?: boolean) => void;
  onEditHabit: (habit: HabitItemData) => void;
  onArchiveHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}) {
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(new Date());

  if (!isOpen || !habit) return null;

  const colorHex = habit.color || "#10B981";

  // Build calendar matrix for currently viewed month
  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentMonthDate.toLocaleString("default", { month: "long", year: "numeric" });
  const todayDateStr = toLocalDateStr(new Date());

  const daysArray: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];

  // Padding days from previous month
  for (let i = 0; i < firstDayIndex; i++) {
    const prevDate = new Date(year, month, -firstDayIndex + i + 1);
    daysArray.push({
      dateStr: toLocalDateStr(prevDate),
      dayNum: prevDate.getDate(),
      isCurrentMonth: false,
    });
  }

  // Days of current month
  for (let d = 1; d <= totalDaysInMonth; d++) {
    const dObj = new Date(year, month, d);
    daysArray.push({
      dateStr: toLocalDateStr(dObj),
      dayNum: d,
      isCurrentMonth: true,
    });
  }

  const prevMonth = () => setCurrentMonthDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonthDate(new Date(year, month + 1, 1));

  // Count done in this month
  const monthDoneCount = daysArray
    .filter((d) => d.isCurrentMonth)
    .filter((d) => habit.checkinsMap?.[d.dateStr]?.done).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-md bg-[#161616] border-l border-[#2B2B2B] h-full flex flex-col justify-between shadow-2xl p-6 overflow-y-auto custom-scrollbar space-y-6">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge
              variant="outline"
              className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
              style={{ borderColor: `${colorHex}50`, color: colorHex, backgroundColor: `${colorHex}15` }}
            >
              Habit Analytics
            </Badge>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#262626] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Title and Icon */}
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-md"
              style={{ backgroundColor: `${colorHex}20`, color: colorHex }}
            >
              <RenderIcon icon={habit.icon || "🔥"} color={colorHex} className="w-6 h-6 text-2xl" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-white tracking-tight truncate">{habit.name}</h2>
              {habit.description && (
                <p className="text-xs text-neutral-400 line-clamp-2">{habit.description}</p>
              )}
            </div>
          </div>

          {/* Streaks & Completion Rate Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[#1C1C1C] border border-[#2B2B2B] text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center justify-center gap-1">
                <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                Streak
              </span>
              <p className="text-xl font-black font-mono text-amber-400">{habit.currentStreak || 0}d</p>
            </div>

            <div className="p-3 rounded-xl bg-[#1C1C1C] border border-[#2B2B2B] text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-purple-400" />
                Best
              </span>
              <p className="text-xl font-black font-mono text-purple-400">{habit.longestStreak || 0}d</p>
            </div>

            <div className="p-3 rounded-xl bg-[#1C1C1C] border border-[#2B2B2B] text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center justify-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                Total
              </span>
              <p className="text-xl font-black font-mono text-emerald-400">{habit.totalCompletions || 0}</p>
            </div>
          </div>

          {/* Rolling Rates */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-neutral-300">Completion Consistency</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "7 Days", rate: habit.rate7d ?? 0 },
                { label: "30 Days", rate: habit.rate30d ?? 0 },
                { label: "90 Days", rate: habit.rate90d ?? 0 },
              ].map((r) => (
                <div key={r.label} className="p-2.5 rounded-xl bg-[#1A1A1A] border border-[#262626] text-center space-y-0.5">
                  <span className="text-[11px] text-neutral-400">{r.label}</span>
                  <p className="text-base font-black font-mono" style={{ color: colorHex }}>
                    {r.rate}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Check-in Heatmap Grid */}
          <div className="p-4 rounded-2xl bg-[#1A1A1A] border border-[#292929] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">{monthName}</h4>
                <p className="text-[11px] text-neutral-400">{monthDoneCount} of {totalDaysInMonth} days done</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={prevMonth}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#282828] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextMonth}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#282828] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-neutral-400 uppercase">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <div key={i} className="py-0.5">
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar Day Cells */}
            <div className="grid grid-cols-7 gap-1.5 place-items-center">
              {daysArray.map((cell, idx) => {
                const isDone = Boolean(habit.checkinsMap?.[cell.dateStr]?.done);
                const isToday = cell.dateStr === todayDateStr;

                return (
                  <button
                    key={`${cell.dateStr}-${idx}`}
                    type="button"
                    disabled={!cell.isCurrentMonth}
                    onClick={() => onToggleCheckIn(habit._id, cell.dateStr, !isDone)}
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-mono font-semibold transition-all cursor-pointer select-none",
                      !cell.isCurrentMonth && "opacity-20 cursor-default",
                      cell.isCurrentMonth && isDone && "text-white font-bold shadow-xs scale-100",
                      cell.isCurrentMonth && !isDone && "bg-[#222222] text-neutral-400 hover:bg-[#2C2C2C] hover:text-white",
                      isToday && !isDone && "ring-1 ring-white/60 font-bold"
                    )}
                    style={{
                      backgroundColor: cell.isCurrentMonth && isDone ? colorHex : undefined,
                    }}
                    title={`${cell.dateStr}: ${isDone ? "Done" : "Incomplete"}`}
                  >
                    {isDone ? "✓" : cell.dayNum}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-4 border-t border-[#262626]">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onEditHabit(habit);
              onClose();
            }}
            className="gap-2 text-xs font-semibold bg-[#1C1C1C] border-[#2D2D2D] hover:bg-[#252525] text-neutral-200 rounded-xl cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" />
            Edit
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onArchiveHabit(habit._id);
              onClose();
            }}
            className="gap-2 text-xs font-semibold bg-[#1C1C1C] border-[#2D2D2D] hover:bg-[#252525] text-neutral-200 rounded-xl cursor-pointer"
          >
            <Archive className="w-3.5 h-3.5" />
            {habit.archived ? "Unarchive" : "Archive"}
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onDeleteHabit(habit._id);
              onClose();
            }}
            className="gap-2 text-xs font-semibold rounded-xl cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Multi-Habit Weekly Heatmap Matrix                                       */
/* -------------------------------------------------------------------------- */

export function HabitHeatmapMatrix({
  habits = [],
  days = [],
  onToggleCheckIn,
  onSelectHabit,
}: {
  habits: HabitItemData[];
  days: { dateStr: string; label: string; dayNum: number; isToday: boolean }[];
  onToggleCheckIn: (habitId: string, dateStr: string, done?: boolean) => void;
  onSelectHabit: (habit: HabitItemData) => void;
}) {
  if (habits.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-[#161616] border border-[#262626] text-neutral-500 text-xs">
        No active habits to display in matrix view.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto custom-scrollbar rounded-2xl bg-[#161616] border border-[#262626] shadow-md p-4">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[#262626] text-left">
            <th className="pb-3 text-xs font-bold text-neutral-400 uppercase tracking-wider pl-2 min-w-[200px]">
              Habit
            </th>
            <th className="pb-3 text-xs font-bold text-neutral-400 uppercase tracking-wider text-center px-2">
              Streak
            </th>
            {days.map((d) => (
              <th key={d.dateStr} className="pb-3 text-center px-1.5 min-w-[38px]">
                <div className={cn("text-[10px] font-sans font-bold", d.isToday ? "text-emerald-400" : "text-neutral-400")}>
                  {d.label}
                </div>
                <div className={cn("text-xs font-mono font-bold", d.isToday ? "text-white" : "text-neutral-500")}>
                  {d.dayNum}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#222222]">
          {habits.map((habit) => {
            const colorHex = habit.color || "#10B981";
            return (
              <tr key={habit._id} className="hover:bg-[#1A1A1A] transition-colors group">
                <td className="py-3 pl-2 cursor-pointer" onClick={() => onSelectHabit(habit)}>
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-sm shrink-0"
                      style={{ backgroundColor: `${colorHex}20`, color: colorHex }}
                    >
                      <RenderIcon icon={habit.icon || "🔥"} color={colorHex} className="w-4 h-4 text-sm" />
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-white truncate max-w-[180px] group-hover:text-emerald-300">
                      {habit.name}
                    </span>
                  </div>
                </td>

                <td className="py-3 text-center px-2">
                  <span className="text-xs font-mono font-bold text-amber-400 flex items-center justify-center gap-0.5">
                    <Flame className="w-3 h-3 fill-amber-400 inline" />
                    {habit.currentStreak || 0}d
                  </span>
                </td>

                {days.map((d) => {
                  const isDone = Boolean(habit.recentCheckins?.[d.dateStr]);
                  return (
                    <td key={d.dateStr} className="py-3 text-center px-1">
                      <button
                        type="button"
                        onClick={() => onToggleCheckIn(habit._id, d.dateStr, !isDone)}
                        className={cn(
                          "w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold font-mono transition-all cursor-pointer mx-auto",
                          isDone
                            ? "text-white shadow-xs scale-100"
                            : "bg-[#202020] text-neutral-500 hover:text-white hover:bg-[#2A2A2A]",
                          d.isToday && !isDone && "ring-1 ring-neutral-500"
                        )}
                        style={{
                          backgroundColor: isDone ? colorHex : undefined,
                        }}
                        title={`${habit.name} on ${d.dateStr}: ${isDone ? "Done" : "Incomplete"}`}
                      >
                        {isDone ? "✓" : ""}
                      </button>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
