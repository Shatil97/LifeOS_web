"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  Zap,
  TrendingUp,
  Flame,
  Target,
  Trophy,
  Plus,
} from "lucide-react";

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
