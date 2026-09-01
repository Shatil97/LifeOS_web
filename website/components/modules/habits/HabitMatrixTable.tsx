"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { RenderIcon } from "@/components/shared/icon-picker";
import { Flame } from "lucide-react";
import { HabitItemCardData } from "./HabitCard";

export function HabitHeatmapMatrix({
  habits = [],
  days = [],
  onToggleCheckIn,
  onSelectHabit,
}: {
  habits: HabitItemCardData[];
  days: { dateStr: string; label: string; dayNum: number; isToday: boolean }[];
  onToggleCheckIn: (habitId: string, dateStr: string, done?: boolean) => void;
  onSelectHabit: (habit: HabitItemCardData) => void;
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
