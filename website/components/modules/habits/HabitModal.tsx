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
  Edit2,
  Trash2,
  Archive,
  Sparkles,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  X,
  Trophy,
} from "lucide-react";
import {
  HABIT_COLORS,
  TIME_OF_DAY_CONFIG,
  WEEKDAYS_SHORT,
} from "./types";
import { HabitItemCardData } from "./HabitCard";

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

export function HabitFormModal({
  isOpen,
  habit,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  habit?: HabitItemCardData | null;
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

  React.useEffect(() => {
    if (habit) {
      setName(habit.name || "");
      setDescription(habit.description || "");
      setFrequencyType(habit.frequencyType || "daily");
      setWeekdays(habit.weekdays || [1, 2, 3, 4, 5]);
      setTimesPerWeek(habit.timesPerWeek || 3);
      setColor(habit.color || "#10B981");
      setIcon(habit.icon || "🔥");
      setTimeOfDay(habit.timeOfDay || "anytime");
      setTargetCount(habit.targetCount ? String(habit.targetCount) : "");
      setTargetUnit(habit.targetUnit || "");
    } else {
      setName("");
      setDescription("");
      setFrequencyType("daily");
      setWeekdays([1, 2, 3, 4, 5]);
      setTimesPerWeek(3);
      setColor("#10B981");
      setIcon("🔥");
      setTimeOfDay("anytime");
      setTargetCount("");
      setTargetUnit("");
    }
  }, [habit, isOpen]);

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
      <div className="relative w-full max-w-lg rounded-2xl bg-card border border-border p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <span>{habit ? "Edit Habit" : "Create New Habit"}</span>
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-transform hover:scale-105 cursor-pointer shadow-md shrink-0 border border-[var(--border-hover)]"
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
                className="bg-[var(--card-elevated)] border-border text-white focus-visible:ring-emerald-500 rounded-xl"
                autoFocus
                required
              />
            </div>
          </div>

          {showIconPicker && (
            <div className="p-3 rounded-xl bg-background border border-border space-y-2">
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

          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-300">Description / Motivation (Optional)</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why this habit matters..."
              className="bg-[var(--card-elevated)] border-border text-white focus-visible:ring-emerald-500 rounded-xl"
            />
          </div>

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
                      : "bg-[var(--card-elevated)] border-border text-neutral-400 hover:text-white"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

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
                          : "bg-popover text-muted-foreground hover:bg-[var(--card-elevated)] hover:text-neutral-300"
                      )}
                    >
                      {dayName}
                    </button>
                  );
                })}
              </div>
            )}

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
                          : "bg-popover text-neutral-400 hover:text-white"
                      )}
                    >
                      {num}x
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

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
                        ? "bg-secondary border-emerald-500 text-white font-bold shadow-xs"
                        : "bg-[var(--card-elevated)] border-border text-neutral-400 hover:text-white"
                    )}
                  >
                    <Icon className={cn("w-4 h-4", config.color)} />
                    <span className="text-[11px]">{config.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-300">Target Value (Optional)</label>
              <Input
                type="number"
                value={targetCount}
                onChange={(e) => setTargetCount(e.target.value)}
                placeholder="e.g., 8, 20, 1000"
                className="bg-[var(--card-elevated)] border-border text-white focus-visible:ring-emerald-500 rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-300">Unit (Optional)</label>
              <Input
                value={targetUnit}
                onChange={(e) => setTargetUnit(e.target.value)}
                placeholder="e.g., glasses, pages, mins"
                className="bg-[var(--card-elevated)] border-border text-white focus-visible:ring-emerald-500 rounded-xl"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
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
  habit?: (HabitItemCardData & {
    rate7d?: number;
    rate30d?: number;
    rate90d?: number;
    checkinsMap?: Record<string, { done: boolean; value?: number; note?: string }>;
  }) | null;
  onClose: () => void;
  onToggleCheckIn: (habitId: string, dateStr: string, done?: boolean) => void;
  onEditHabit: (habit: HabitItemCardData) => void;
  onArchiveHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}) {
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(new Date());

  if (!isOpen || !habit) return null;

  const colorHex = habit.color || "#10B981";

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentMonthDate.toLocaleString("default", { month: "long", year: "numeric" });
  const todayDateStr = toLocalDateStr(new Date());

  const daysArray: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];

  for (let i = 0; i < firstDayIndex; i++) {
    const prevDate = new Date(year, month, -firstDayIndex + i + 1);
    daysArray.push({
      dateStr: toLocalDateStr(prevDate),
      dayNum: prevDate.getDate(),
      isCurrentMonth: false,
    });
  }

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

  const monthDoneCount = daysArray
    .filter((d) => d.isCurrentMonth)
    .filter((d) => habit.checkinsMap?.[d.dateStr]?.done).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-md bg-card border-l border-border h-full flex flex-col justify-between shadow-2xl p-6 overflow-y-auto custom-scrollbar space-y-6">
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

          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-[var(--card-elevated)] border border-border text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center justify-center gap-1">
                <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                Streak
              </span>
              <p className="text-xl font-black font-mono text-amber-400">{habit.currentStreak || 0}d</p>
            </div>

            <div className="p-3 rounded-xl bg-[var(--card-elevated)] border border-border text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-purple-400" />
                Best
              </span>
              <p className="text-xl font-black font-mono text-purple-400">{habit.longestStreak || 0}d</p>
            </div>

            <div className="p-3 rounded-xl bg-[var(--card-elevated)] border border-border text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-neutral-400 flex items-center justify-center gap-1">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                Total
              </span>
              <p className="text-xl font-black font-mono text-emerald-400">{habit.totalCompletions || 0}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-neutral-300">Completion Consistency</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "7 Days", rate: habit.rate7d ?? 0 },
                { label: "30 Days", rate: habit.rate30d ?? 0 },
                { label: "90 Days", rate: habit.rate90d ?? 0 },
              ].map((r) => (
                <div key={r.label} className="p-2.5 rounded-xl bg-[var(--card-elevated)] border border-border text-center space-y-0.5">
                  <span className="text-[11px] text-neutral-400">{r.label}</span>
                  <p className="text-base font-black font-mono" style={{ color: colorHex }}>
                    {r.rate}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--card-elevated)] border border-[#292929] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">{monthName}</h4>
                <p className="text-[11px] text-neutral-400">{monthDoneCount} of {totalDaysInMonth} days done</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={prevMonth}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextMonth}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-neutral-400 uppercase">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <div key={i} className="py-0.5">
                  {d}
                </div>
              ))}
            </div>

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
                      cell.isCurrentMonth && !isDone && "bg-popover text-neutral-400 hover:bg-[#2C2C2C] hover:text-white",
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

        <div className="flex items-center justify-between gap-2 pt-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onEditHabit(habit);
              onClose();
            }}
            className="gap-2 text-xs font-semibold bg-[var(--card-elevated)] border-border hover:bg-[var(--card-elevated)] text-neutral-200 rounded-xl cursor-pointer"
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
            className="gap-2 text-xs font-semibold bg-[var(--card-elevated)] border-border hover:bg-[var(--card-elevated)] text-neutral-200 rounded-xl cursor-pointer"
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
