"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  Flame,
  GraduationCap,
  Briefcase,
  Share2,
  Check,
  Flag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MainSidebar } from "@/components/shared/main-sidebar";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TaskDetailModal } from "@/components/tasks/task-detail-modal";
import { Id } from "@/convex/_generated/dataModel";

type CalendarViewMode = "month" | "week" | "day";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Compute start/end of month for query
  const startOfMonthMs = new Date(year, month, 1).getTime();
  const endOfMonthMs = new Date(year, month + 1, 0, 23, 59, 59, 999).getTime();

  // Query unified range and heatmap
  const unifiedData = useQuery(api.calendar.getUnifiedRange, {
    startDate: startOfMonthMs - 7 * 24 * 60 * 60 * 1000,
    endDate: endOfMonthMs + 7 * 24 * 60 * 60 * 1000,
  });

  const yearHeatmap = useQuery(api.calendar.getYearHeatmap, { year }) || [];
  const heatmapMap = new Map(yearHeatmap.map((h) => [h.date, h.count]));

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDayIdx = firstDay.getDay();
  const totalDays = lastDay.getDate();

  const daysGrid = [];
  for (let i = 0; i < startDayIdx; i++) {
    daysGrid.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    daysGrid.push(new Date(year, month, d));
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  // Heatmap generation (26 weeks x 7 days)
  const heatmapWeeks = Array.from({ length: 26 });
  const heatmapDays = Array.from({ length: 7 });

  const getHeatmapIntensity = (w: number, d: number) => {
    // Generate dates backwards from today or start of year
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() - ((25 - w) * 7 + (6 - d)));
    const dateKey = targetDate.toISOString().slice(0, 10);
    const count = heatmapMap.get(dateKey) || 0;

    if (count === 0) return "bg-muted/40";
    if (count === 1) return "bg-primary/30";
    if (count === 2) return "bg-primary/60";
    if (count === 3) return "bg-primary/80";
    return "bg-primary";
  };

  return (
    <div className="flex h-screen w-full bg-[#0D0D0D] text-[#F3F3F3] overflow-hidden">
      {/* Primary Navigation Sidebar */}
      <MainSidebar />

      {/* Main Calendar View Area */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-background">
        {/* Top Header Bar */}
        <header className="h-14 border-b border-border/80 bg-card/40 backdrop-blur-md px-6 flex items-center justify-between gap-4 shrink-0 select-none">
          <div className="flex items-center gap-3">
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-primary" />
              <span>{monthName}</span>
            </h1>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="xs"
                onClick={() => setCurrentDate(new Date())}
                className="text-xs font-semibold"
              >
                Today
              </Button>
              <Button variant="ghost" size="icon-xs" onClick={prevMonth}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon-xs" onClick={nextMonth}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View switcher */}
            <div className="inline-flex rounded-lg border border-border bg-card/60 p-0.5">
              {(["month", "week", "day"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setViewMode(v)}
                  className={cn(
                    "px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all cursor-pointer",
                    viewMode === v
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Calendar Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          {/* Activity Heatmap Widget */}
          <div className="p-4 rounded-xl border border-border/80 bg-card/40 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-foreground flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" /> Activity Heatmap ({year})
              </span>
              <span className="text-muted-foreground font-mono">
                {yearHeatmap.reduce((acc, curr) => acc + curr.count, 0)} total actions
              </span>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-1 custom-scrollbar">
              {heatmapWeeks.map((_, w) => (
                <div key={w} className="flex flex-col gap-1">
                  {heatmapDays.map((_, d) => (
                    <div
                      key={d}
                      className={cn(
                        "w-3 h-3 rounded-[2px] transition-all hover:scale-125 cursor-pointer",
                        getHeatmapIntensity(w, d)
                      )}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Month Calendar Grid */}
          <div className="rounded-xl border border-border/80 bg-card/40 p-4 space-y-3 select-none">
            {/* Day name headers */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted-foreground">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Days cells */}
            <div className="grid grid-cols-7 gap-1">
              {daysGrid.map((date, idx) => {
                if (!date) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-[100px] rounded-lg bg-muted/10 border border-transparent p-1.5 opacity-30"
                    />
                  );
                }

                const dateIso = date.toISOString().slice(0, 10);
                const isToday = dateIso === todayStr;

                const dayStart = date.getTime();
                const dayEnd = dayStart + 24 * 60 * 60 * 1000 - 1;

                // Filter items for this day
                const dayTasks = (unifiedData?.tasks || []).filter(
                  (t) =>
                    t.dueDate !== undefined &&
                    t.dueDate >= dayStart &&
                    t.dueDate <= dayEnd
                );

                const dayHabits = (unifiedData?.habitCheckins || []).filter(
                  (h) => h.date === dateIso
                );

                const dayExams = (unifiedData?.exams || []).filter(
                  (e) =>
                    e.date !== undefined &&
                    e.date >= dayStart &&
                    e.date <= dayEnd
                );

                const dayMilestones = (unifiedData?.milestones || []).filter(
                  (m) =>
                    m.dueDate !== undefined &&
                    m.dueDate >= dayStart &&
                    m.dueDate <= dayEnd
                );

                return (
                  <div
                    key={dateIso}
                    className={cn(
                      "min-h-[100px] rounded-lg border p-1.5 space-y-1 overflow-hidden transition-all flex flex-col",
                      isToday
                        ? "border-primary/60 bg-primary/5"
                        : "border-border/40 bg-card/60 hover:border-border"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full",
                          isToday
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {date.getDate()}
                      </span>
                    </div>

                    <div className="space-y-1 overflow-y-auto custom-scrollbar flex-1 text-[10px]">
                      {/* Tasks */}
                      {dayTasks.map((task) => (
                        <div
                          key={task._id}
                          onClick={() => setSelectedTaskId(task._id)}
                          className={cn(
                            "px-1.5 py-0.5 rounded font-medium border truncate cursor-pointer transition-all flex items-center gap-1",
                            task.status === "completed"
                              ? "bg-muted/40 text-muted-foreground line-through border-border/40"
                              : task.priority === "high"
                              ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                              : task.priority === "medium"
                              ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                              : "bg-blue-500/15 text-blue-300 border-blue-500/30"
                          )}
                        >
                          <span className="truncate">{task.title}</span>
                        </div>
                      ))}

                      {/* Exams */}
                      {dayExams.map((exam) => (
                        <div
                          key={exam._id}
                          className="px-1.5 py-0.5 rounded font-medium bg-rose-500/20 text-rose-300 border border-rose-500/40 truncate flex items-center gap-1"
                        >
                          <GraduationCap className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">
                            {exam.courseCode} {exam.type.toUpperCase()}
                          </span>
                        </div>
                      ))}

                      {/* Milestones */}
                      {dayMilestones.map((m) => (
                        <div
                          key={m._id}
                          className="px-1.5 py-0.5 rounded font-medium bg-purple-500/20 text-purple-300 border border-purple-500/40 truncate flex items-center gap-1"
                        >
                          <Briefcase className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{m.title}</span>
                        </div>
                      ))}

                      {/* Habit checkins */}
                      {dayHabits.map((h) => (
                        <div
                          key={h._id}
                          className="px-1.5 py-0.5 rounded font-medium bg-primary/20 text-primary border border-primary/40 truncate flex items-center gap-1"
                        >
                          <Flame className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">{h.habitName}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Task Detail Modal */}
      <TaskDetailModal
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
