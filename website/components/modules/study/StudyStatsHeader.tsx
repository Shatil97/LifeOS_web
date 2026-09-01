"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { GraduationCap, BookCheck, RotateCcw, CalendarDays } from "lucide-react";

export function StudyStatsHeader({
  enrolledCredits = 0,
  syllabusProgress = 0,
  pendingReviews = 0,
  totalCourses = 0,
  upcomingExamsCount = 0,
}: {
  enrolledCredits?: number;
  syllabusProgress?: number;
  pendingReviews?: number;
  totalCourses?: number;
  upcomingExamsCount?: number;
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {/* 1. Enrolled Credits */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Enrolled Credits
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-white">
              {enrolledCredits.toFixed(1)}
            </span>
            <span className="text-xs text-neutral-400">
              in {totalCourses} {totalCourses === 1 ? "course" : "courses"}
            </span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
          <GraduationCap className="w-5 h-5" />
        </div>
      </div>

      {/* 2. Syllabus Completion */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Syllabus Covered
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {syllabusProgress}%
            </span>
            <span className="text-xs text-neutral-400">overall</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
          <BookCheck className="w-5 h-5" />
        </div>
      </div>

      {/* 3. Spaced Repetition Due */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Reviews Due
          </p>
          <div className="flex items-baseline gap-1.5">
            <span
              className={cn(
                "text-2xl font-bold font-mono",
                pendingReviews > 0
                  ? "text-primary animate-pulse"
                  : "text-neutral-200"
              )}
            >
              {pendingReviews}
            </span>
            <span className="text-xs text-neutral-400">
              {pendingReviews === 0 ? "All caught up" : "Pending action"}
            </span>
          </div>
        </div>
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
            pendingReviews > 0
              ? "bg-primary/10 border-primary/30 text-primary"
              : "bg-neutral-800/40 border-neutral-700/40 text-neutral-400"
          )}
        >
          <RotateCcw className="w-5 h-5" />
        </div>
      </div>

      {/* 4. Upcoming Exams */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Upcoming Exams
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-sky-400">
              {upcomingExamsCount}
            </span>
            <span className="text-xs text-neutral-400">scheduled</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
          <CalendarDays className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
