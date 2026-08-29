"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Doc, Id } from "@/convex/_generated/dataModel";

interface TaskCalendarViewProps {
  tasks: Doc<"tasks">[];
  onSelectTask: (taskId: Id<"tasks">) => void;
}

export function TaskCalendarView({
  tasks,
  onSelectTask,
}: TaskCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const startingDayIndex = firstDayOfMonth.getDay(); // 0 = Sun
  const totalDays = lastDayOfMonth.getDate();

  const daysArray = [];
  // Pad previous month days
  for (let i = 0; i < startingDayIndex; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    daysArray.push(new Date(year, month, d));
  }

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

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4 rounded-xl border border-border/80 bg-card/40 p-4 select-none">
      {/* Navigation */}
      <div className="flex items-center justify-between pb-2 border-b border-border/60">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="xs"
            onClick={() => setCurrentDate(new Date())}
            className="text-xs font-semibold"
          >
            Today
          </Button>
          <div className="flex items-center">
            <Button variant="ghost" size="icon-xs" onClick={prevMonth}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon-xs" onClick={nextMonth}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          <h3 className="text-sm font-bold text-foreground px-2">{monthName}</h3>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted-foreground">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {daysArray.map((date, idx) => {
          if (!date) {
            return (
              <div
                key={`empty-${idx}`}
                className="h-24 rounded-lg bg-muted/10 border border-transparent p-1.5 opacity-30"
              />
            );
          }

          const dateIso = date.toISOString().slice(0, 10);
          const isToday = dateIso === todayStr;

          const dayStart = date.getTime();
          const dayEnd = dayStart + 24 * 60 * 60 * 1000 - 1;

          const dayTasks = tasks.filter(
            (t) =>
              t.dueDate !== undefined &&
              t.dueDate >= dayStart &&
              t.dueDate <= dayEnd
          );

          return (
            <div
              key={dateIso}
              className={cn(
                "h-24 rounded-lg border p-1.5 space-y-1 overflow-hidden transition-all flex flex-col",
                isToday
                  ? "border-primary/60 bg-primary/5"
                  : "border-border/40 bg-card/60 hover:border-border"
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full",
                    isToday ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                  )}
                >
                  {date.getDate()}
                </span>
                {dayTasks.length > 0 && (
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {dayTasks.length}
                  </span>
                )}
              </div>

              <div className="space-y-1 overflow-y-auto custom-scrollbar flex-1">
                {dayTasks.map((task) => (
                  <div
                    key={task._id}
                    onClick={() => onSelectTask(task._id)}
                    className={cn(
                      "px-1.5 py-0.5 rounded text-[10px] font-medium border truncate cursor-pointer transition-all",
                      task.status === "completed"
                        ? "bg-muted/40 text-muted-foreground line-through border-border/40"
                        : task.priority === "high"
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                        : task.priority === "medium"
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                        : "bg-blue-500/15 text-blue-300 border-blue-500/30"
                    )}
                  >
                    {task.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
