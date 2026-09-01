"use client";

import React, { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Check, CheckCheck, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Id } from "@/convex/_generated/dataModel";
import { ReviewScheduleItemData } from "./types";

export function ReviewQueueDeck({
  reviews = [],
  onCompleteReview,
}: {
  reviews: ReviewScheduleItemData[];
  onCompleteReview: (reviewScheduleId: Id<"reviewSchedules">) => void;
}) {
  const [activeFilter, setActiveFilter] = useState<
    "all" | "overdue" | "today" | "upcoming"
  >("all");

  const overdue = useMemo(() => reviews.filter((r) => r.isOverdue), [reviews]);
  const dueToday = useMemo(
    () => reviews.filter((r) => r.isDueToday),
    [reviews]
  );
  const upcoming = useMemo(
    () => reviews.filter((r) => r.isUpcoming7Days),
    [reviews]
  );

  const displayedList = useMemo(() => {
    if (activeFilter === "overdue") return overdue;
    if (activeFilter === "today") return dueToday;
    if (activeFilter === "upcoming") return upcoming;
    return reviews.filter((r) => !r.isCompleted);
  }, [reviews, activeFilter, overdue, dueToday, upcoming]);

  if (reviews.length === 0 || reviews.every((r) => r.isCompleted)) {
    return (
      <div className="bg-card border border-border rounded-2xl p-6 text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCheck className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-white">
          All Spaced Repetition Reviews Completed!
        </h4>
        <p className="text-xs text-neutral-400 max-w-md mx-auto">
          Great job! You have no pending reviews due today. Keep studying new
          syllabus topics to fuel your spaced repetition ladder.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-5 space-y-4 shadow-sm">
      {/* Header with Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/25 flex items-center justify-center text-primary">
            <RotateCcw className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Spaced Repetition Queue
            </h3>
            <p className="text-xs text-neutral-400">
              5-interval automated recall engine (1d, 3d, 7d, 14d, 30d)
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setActiveFilter("all")}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeFilter === "all"
                ? "bg-secondary text-white shadow-xs"
                : "text-neutral-400 hover:text-white"
            )}
          >
            All Due ({reviews.filter((r) => !r.isCompleted).length})
          </button>
          {overdue.length > 0 && (
            <button
              onClick={() => setActiveFilter("overdue")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5",
                activeFilter === "overdue"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                  : "text-rose-400 hover:bg-rose-500/10"
              )}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
              Overdue ({overdue.length})
            </button>
          )}
          {dueToday.length > 0 && (
            <button
              onClick={() => setActiveFilter("today")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeFilter === "today"
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              Today ({dueToday.length})
            </button>
          )}
          {upcoming.length > 0 && (
            <button
              onClick={() => setActiveFilter("upcoming")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeFilter === "upcoming"
                  ? "bg-secondary text-sky-400 shadow-xs"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              Next 7d ({upcoming.length})
            </button>
          )}
        </div>
      </div>

      {/* Review Item List */}
      <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
        {displayedList.slice(0, 8).map((rev) => {
          return (
            <div
              key={rev._id}
              className={cn(
                "flex items-center justify-between gap-3 p-3 rounded-xl border transition-all group",
                rev.isOverdue
                  ? "bg-rose-500/5 border-rose-500/20 hover:border-rose-500/40"
                  : rev.isDueToday
                  ? "bg-[#202020] border-border hover:border-primary/40"
                  : "bg-[var(--card-elevated)] border-border hover:border-[var(--border-hover)]"
              )}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={() => onCompleteReview(rev._id)}
                  title="Mark Interval Reviewed"
                  className={cn(
                    "w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-transform active:scale-90 cursor-pointer",
                    rev.done
                      ? "bg-emerald-500 border-emerald-500 text-black"
                      : "border-neutral-600 hover:border-emerald-400 hover:bg-emerald-500/10 text-transparent hover:text-emerald-400"
                  )}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-secondary text-primary border border-primary/20">
                      {rev.courseCode}
                    </span>
                    <h5 className="text-xs font-semibold text-neutral-200 truncate group-hover:text-white">
                      {rev.topicTitle}
                    </h5>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-400">
                    <span className="font-mono text-neutral-300">
                      Stage: {rev.intervalDays} Day Recall
                    </span>
                    <span>•</span>
                    <span
                      className={cn(
                        rev.isOverdue
                          ? "text-rose-400 font-semibold"
                          : rev.isDueToday
                          ? "text-amber-400 font-semibold"
                          : "text-neutral-400"
                      )}
                    >
                      Due {new Date(rev.dueAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Action */}
              <Button
                size="xs"
                variant="outline"
                onClick={() => onCompleteReview(rev._id)}
                className="text-xs font-semibold border-[var(--border-hover)] hover:bg-emerald-500/20 hover:text-emerald-300 hover:border-emerald-500/40 rounded-lg shrink-0 gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Done
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
