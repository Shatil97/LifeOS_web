"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar, TopBar } from "@/components/shared/layout";
import { NLPTaskInput } from "@/components/shared/inputs";
import { useTasks } from "@/hooks/useTasks";
import { useHabits } from "@/hooks/useHabits";
import { useStudy } from "@/hooks/useStudy";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useFocusContext } from "@/contexts/FocusContext";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Circle,
  Flame,
  BookOpen,
  CalendarDays,
  Timer,
  ArrowRight,
  Sparkles,
  Play,
  Clock,
} from "lucide-react";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatEventTime(ts: number) {
  return new Date(ts).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function TodayPage() {
  const router = useRouter();
  const [completingId, setCompletingId] = useState<string | null>(null);

  // Data hooks
  const { displayedTasks, allTasks, createTask } = useTasks();
  const { displayedHabits, todayStr, habitsStats, toggleCheckIn } = useHabits();
  const { dueReviewsToday } = useStudy();
  const { isRunning, secondsLeft, totalSeconds, sessionType, handleStartTimer } = useFocusContext();

  // Today's tasks: due today
  const todayTasks = useMemo(() => {
    return (allTasks || [])
      .filter((t: any) => {
        if (t.completedAt) return false;
        if (!t.dueDate) return false;
        const today = new Date().toISOString().slice(0, 10);
        const taskDateStr =
          typeof t.dueDate === "number"
            ? new Date(t.dueDate).toISOString().slice(0, 10)
            : String(t.dueDate).slice(0, 10);
        return taskDateStr === today;
      })
      .slice(0, 6);
  }, [allTasks]);

  // Upcoming calendar events from Convex (memoized range to prevent re-render depth loops)
  const todayTimeRange = useMemo(() => {
    const now = Math.floor(Date.now() / (60 * 1000)) * (60 * 1000);
    return {
      startDate: now,
      endDate: now + 4 * 60 * 60 * 1000, // next 4 hours
    };
  }, []);

  const unifiedRange = useQuery(api.calendar.getUnifiedRange, todayTimeRange);

  const nextEvent = unifiedRange?.events?.[0];

  // Habits today
  const todayHabits = (displayedHabits || []).slice(0, 5);
  const completedHabitsCount = todayHabits.filter((h: any) => {
    const ci = h.checkIns?.find((c: any) => c.date === todayStr);
    return ci?.completed;
  }).length;

  // Focus state
  const focusProgress = isRunning ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;
  const focusMins = Math.ceil(secondsLeft / 60);

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <TopBar title="Today" />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          {/* ── Greeting Header ── */}
          <div className="space-y-1">
            <h1 className="text-2xl font-display font-bold text-foreground tracking-tight">
              {getGreeting()} 👋
            </h1>
            <p className="text-sm text-muted-foreground">{formatDate()}</p>
          </div>

          {/* ── Quick Capture ── */}
          <div className="rounded-xl border border-border bg-card p-3">
            <NLPTaskInput
              onSubmit={(title) => createTask({ title })}
              placeholder='Capture anything… "Fix bug by friday !high"'
            />
          </div>

          {/* ── Stats Row ── */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Tasks due */}
            <button
              onClick={() => router.push("/tasks")}
              className="group p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-[var(--card-elevated)] transition-all text-left interactive"
            >
              <div className="flex items-center justify-between mb-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-2xl font-display font-bold text-foreground">{todayTasks.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Tasks today</p>
            </button>

            {/* Habits */}
            <button
              onClick={() => router.push("/habits")}
              className="group p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-[var(--card-elevated)] transition-all text-left interactive"
            >
              <div className="flex items-center justify-between mb-2">
                <Flame className="w-4 h-4 text-orange-400" />
                <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-2xl font-display font-bold text-foreground">
                {completedHabitsCount}
                <span className="text-base font-normal text-muted-foreground">/{todayHabits.length}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">Habits done</p>
            </button>

            {/* Due Reviews */}
            <button
              onClick={() => router.push("/study")}
              className="group p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:bg-[var(--card-elevated)] transition-all text-left interactive"
            >
              <div className="flex items-center justify-between mb-2">
                <BookOpen className="w-4 h-4 text-sky-400" />
                <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-2xl font-display font-bold text-foreground">
                {(dueReviewsToday as number) ?? 0}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">Reviews due</p>
            </button>

            {/* Focus */}
            <button
              onClick={() => router.push("/focus")}
              className={cn(
                "group p-4 rounded-xl border bg-card hover:bg-[var(--card-elevated)] transition-all text-left interactive",
                isRunning ? "border-primary/50" : "border-border hover:border-primary/40"
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <Timer className={cn("w-4 h-4", isRunning ? "text-primary animate-pulse" : "text-muted-foreground")} />
                <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-2xl font-display font-bold text-foreground">
                {isRunning ? `${focusMins}m` : "—"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isRunning ? `${sessionType === "work" ? "Focusing" : "Break"}` : "No session"}
              </p>
            </button>
          </div>

          {/* ── Two-Column Layout ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Today's Tasks */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">Due Today</h2>
                <button
                  onClick={() => router.push("/tasks")}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  View all →
                </button>
              </div>

              {todayTasks.length === 0 ? (
                <div className="p-8 rounded-xl border border-border bg-card text-center space-y-2">
                  <Sparkles className="w-8 h-8 text-primary/40 mx-auto" />
                  <p className="text-sm text-muted-foreground">Nothing due today — you're clear!</p>
                  <button
                    onClick={() => router.push("/tasks")}
                    className="text-xs text-primary hover:underline"
                  >
                    Add a task
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {todayTasks.map((task: any) => {
                    const priorityColors: Record<string, string> = {
                      high: "text-red-400",
                      medium: "text-amber-400",
                      low: "text-sky-400",
                    };

                    return (
                      <div
                        key={task._id}
                        className="group flex items-center gap-3 px-3 py-2.5 rounded-xl border border-border bg-card hover:border-primary/30 hover:bg-[var(--card-elevated)] transition-all"
                      >
                        <Circle
                          className={cn(
                            "w-4 h-4 shrink-0 cursor-pointer hover:text-primary transition-colors",
                            priorityColors[task.priority] || "text-muted-foreground"
                          )}
                        />
                        <span className="flex-1 text-sm text-foreground truncate">{task.title}</span>
                        {/* Start focus on this task */}
                        <button
                          aria-label={`Focus on ${task.title}`}
                          onClick={() => handleStartTimer({ id: task._id, title: task.title })}
                          className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center rounded-lg hover:bg-primary/10 text-primary transition-all"
                        >
                          <Play className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Habits + Next Event */}
            <div className="space-y-6">
              {/* Habits Today */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-foreground">Habits Today</h2>
                  <button
                    onClick={() => router.push("/habits")}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors"
                  >
                    View all →
                  </button>
                </div>

                {todayHabits.length === 0 ? (
                  <div className="p-6 rounded-xl border border-border bg-card text-center">
                    <p className="text-sm text-muted-foreground">No active habits yet.</p>
                    <button
                      onClick={() => router.push("/habits")}
                      className="text-xs text-primary hover:underline mt-1 block"
                    >
                      Create a habit
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {todayHabits.map((habit: any) => {
                      const ci = habit.checkIns?.find((c: any) => c.date === todayStr);
                      const done = ci?.completed;
                      return (
                        <button
                          key={habit._id}
                          onClick={() => toggleCheckIn(habit._id, todayStr)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all text-left interactive",
                            done
                              ? "border-primary/30 bg-primary/5"
                              : "border-border bg-card hover:border-primary/30 hover:bg-[var(--card-elevated)]"
                          )}
                        >
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-primary" />
                          ) : (
                            <Circle className="w-4 h-4 shrink-0 text-muted-foreground" />
                          )}
                          <span
                            className={cn(
                              "flex-1 text-sm truncate",
                              done ? "line-through text-muted-foreground" : "text-foreground"
                            )}
                          >
                            {habit.name}
                          </span>
                          {habit.icon && (
                            <span className="text-base shrink-0">{habit.icon}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Next Calendar Event */}
              {nextEvent && (
                <div className="space-y-2">
                  <h2 className="text-sm font-semibold text-foreground">Up Next</h2>
                  <div className="p-4 rounded-xl border border-border bg-card space-y-1">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatEventTime(nextEvent.startDate)}</span>
                    </div>
                    <p className="text-sm font-medium text-foreground">{nextEvent.title}</p>
                  </div>
                </div>
              )}

              {/* Due Reviews CTA */}
              {((dueReviewsToday as number) ?? 0) > 0 && (
                <button
                  onClick={() => router.push("/study")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-sky-500/30 bg-sky-500/5 hover:bg-sky-500/10 transition-all text-left interactive"
                >
                  <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">
                      {dueReviewsToday as number} Spaced Reviews Due
                    </p>
                    <p className="text-xs text-muted-foreground">Tap to review now</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-sky-400" />
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
