"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { RenderIcon } from "@/components/shared/icon-picker";
import {
  Flame,
  Check,
  Calendar as CalendarIcon,
  MoreHorizontal,
  Edit2,
  Trash2,
  Archive,
  BarChart2,
} from "lucide-react";
import {
  TIME_OF_DAY_CONFIG,
  WEEKDAYS_SHORT,
} from "./types";

export interface HabitItemCardData {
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
  habit: HabitItemCardData;
  todayStr: string;
  recentDays: { dateStr: string; label: string; dayNum: number; isToday: boolean }[];
  onToggleCheckIn: (habitId: string, dateStr: string, done?: boolean) => void;
  onSelectHabit: (habit: HabitItemCardData) => void;
  onEditHabit: (habit: HabitItemCardData) => void;
  onArchiveHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const colorHex = habit.color || "#10B981";
  const timeConfig = TIME_OF_DAY_CONFIG[habit.timeOfDay || "anytime"];
  const TimeIcon = timeConfig.icon;

  const isTodayDone = Boolean(habit.isTodayDone || habit.recentCheckins?.[todayStr]);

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
        "group relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-card hover:bg-[var(--card-elevated)] border transition-all duration-200 cursor-pointer shadow-md",
        isTodayDone
          ? "border-emerald-500/30 bg-[#161B18]/70 shadow-emerald-950/10"
          : "border-border hover:border-[var(--border-hover)]"
      )}
    >
      <div
        className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all"
        style={{ backgroundColor: colorHex }}
      />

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
            <span className="text-[11px] text-neutral-400 font-medium flex items-center gap-1 bg-[#202020] px-2 py-0.5 rounded-md border border-border">
              <CalendarIcon className="w-3 h-3 text-neutral-400" />
              {getFrequencyLabel()}
            </span>

            {habit.timeOfDay && habit.timeOfDay !== "anytime" && (
              <span className={cn("text-[11px] font-medium flex items-center gap-1 bg-[#202020] px-2 py-0.5 rounded-md border border-border", timeConfig.color)}>
                <TimeIcon className="w-3 h-3" />
                {timeConfig.label}
              </span>
            )}

            {habit.targetCount && (
              <span className="text-[11px] text-neutral-400 font-mono bg-[#202020] px-2 py-0.5 rounded-md border border-border">
                🎯 {habit.targetCount} {habit.targetUnit || ""}
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        className="flex items-center justify-between sm:justify-end gap-4 pl-2 sm:pl-0 shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5 bg-background px-2.5 py-1.5 rounded-xl border border-border">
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
                    : "text-muted-foreground hover:text-neutral-300 hover:bg-[#202020]",
                  d.isToday && !isDone && "ring-1 ring-neutral-500/50 bg-[var(--card-elevated)]"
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

        <button
          type="button"
          onClick={() => onToggleCheckIn(habit._id, todayStr, !isTodayDone)}
          className={cn(
            "w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-md select-none active:scale-90",
            isTodayDone
              ? "text-white shadow-emerald-950/40 ring-2 ring-emerald-400/40"
              : "bg-[#202020] hover:bg-[var(--card-elevated)] text-neutral-400 hover:text-white border border-[var(--border-hover)]"
          )}
          style={{
            backgroundColor: isTodayDone ? colorHex : undefined,
          }}
          title={isTodayDone ? "Completed for today! Click to undo" : "Mark completed for today"}
        >
          <Check className={cn("w-5 h-5 transition-transform", isTodayDone ? "scale-110 stroke-[3]" : "stroke-[2]")} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-white hover:bg-[#262626] transition-colors cursor-pointer"
            title="Habit Options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 top-full mt-1 w-36 rounded-xl bg-[var(--card-elevated)] border border-border p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSelectHabit(habit);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white text-left"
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
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white text-left"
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
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white text-left"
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
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/10 text-rose-400 cursor-pointer text-left"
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
