"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { ReviewScheduleItemData } from "./types";

export function SpacedRepetitionLadder({
  schedules = [],
  onCompleteReview,
}: {
  schedules?: ReviewScheduleItemData[];
  onCompleteReview?: (scheduleId: Id<"reviewSchedules">) => void;
}) {
  const intervals = [1, 3, 7, 14, 30];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1">
      {intervals.map((days) => {
        const item = schedules.find((s) => s.intervalDays === days);
        const isDone = item?.done;
        const now = Date.now();
        const isDue =
          item && !item.done && item.dueAt <= now + 24 * 60 * 60 * 1000;
        const isOverdue = item && !item.done && item.dueAt < now;

        return (
          <div
            key={days}
            onClick={() => {
              if (item && onCompleteReview) {
                onCompleteReview(item._id);
              }
            }}
            title={
              item
                ? `${days}d Review: ${
                    isDone
                      ? `Done on ${
                          item.doneAt
                            ? new Date(item.doneAt).toLocaleDateString()
                            : "earlier"
                        }`
                      : isOverdue
                      ? `Overdue (Due ${new Date(
                          item.dueAt
                        ).toLocaleDateString()})`
                      : `Due ${new Date(item.dueAt).toLocaleDateString()}`
                  }`
                : `${days}d Interval`
            }
            className={cn(
              "px-2 py-1 rounded-md text-[11px] font-mono text-center border transition-all select-none",
              item ? "cursor-pointer" : "opacity-40 cursor-default",
              isDone
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400 font-bold hover:bg-emerald-500/25"
                : isOverdue
                ? "bg-rose-500/15 border-rose-500/40 text-rose-400 font-bold hover:bg-rose-500/25 animate-pulse"
                : isDue
                ? "bg-primary/20 border-primary/40 text-primary font-bold hover:bg-primary/30"
                : item
                ? "bg-neutral-800/60 border-neutral-700 text-neutral-400 hover:text-neutral-200"
                : "bg-neutral-900 border-neutral-800 text-neutral-600"
            )}
          >
            <div className="flex items-center justify-center gap-1">
              {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              <span>{days}d</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function SpacedRepetitionSchedule({
  intervals = [
    { label: "1 Day", done: true },
    { label: "3 Days", done: true },
    { label: "7 Days", done: false, active: true },
    { label: "14 Days", done: false },
    { label: "30 Days", done: false },
  ],
}: {
  intervals?: { label: string; done?: boolean; active?: boolean }[];
}) {
  return (
    <div className="space-y-2 p-3 rounded-xl bg-[#181818] border border-[#262626]">
      <span className="text-xs font-semibold text-white">
        Spaced Repetition Ladder
      </span>
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {intervals.map((item, idx) => (
          <div
            key={idx}
            className={cn(
              "flex-1 py-1 px-2 rounded-md text-[11px] font-mono text-center border transition-all",
              item.done
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400 font-bold"
                : item.active
                ? "bg-primary/20 border-primary text-primary font-bold animate-pulse"
                : "bg-neutral-800/40 border-border text-neutral-400"
            )}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
