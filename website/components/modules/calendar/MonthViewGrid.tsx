"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import {
  CalendarEventItem,
  getCategoryStyle,
  toLocalDateString,
  formatDisplayTime12h,
} from "./types";

export function MonthViewGrid({
  currentDate,
  events,
  onSelectSlot,
  onSelectEvent,
  onToggleTask,
}: {
  currentDate: Date;
  events: CalendarEventItem[];
  onSelectSlot: (date: Date) => void;
  onSelectEvent: (item: CalendarEventItem) => void;
  onToggleTask: (taskId: string) => void;
}) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const firstDayOfWeek = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const today = new Date();
  const todayKey = toLocalDateString(today);

  const cells: {
    date: Date;
    dayNum: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    dateKey: string;
  }[] = [];

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const dateObj = new Date(year, month - 1, d);
    cells.push({
      date: dateObj,
      dayNum: d,
      isCurrentMonth: false,
      isToday: toLocalDateString(dateObj) === todayKey,
      dateKey: toLocalDateString(dateObj),
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month, d);
    cells.push({
      date: dateObj,
      dayNum: d,
      isCurrentMonth: true,
      isToday: toLocalDateString(dateObj) === todayKey,
      dateKey: toLocalDateString(dateObj),
    });
  }

  const totalSlotsNeeded = Math.ceil(cells.length / 7) * 7;
  const remaining = (totalSlotsNeeded < 35 ? 35 : totalSlotsNeeded) - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const dateObj = new Date(year, month + 1, d);
    cells.push({
      date: dateObj,
      dayNum: d,
      isCurrentMonth: false,
      isToday: toLocalDateString(dateObj) === todayKey,
      dateKey: toLocalDateString(dateObj),
    });
  }

  const weekDayHeaders = ["Mon", "Tues", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const getEventsForDate = (dateKey: string) => {
    return events.filter((ev) => {
      const evDateStr = toLocalDateString(ev.date);
      return evDateStr === dateKey;
    });
  };

  const numRows = cells.length > 35 ? 6 : 5;

  return (
    <div className="flex-1 rounded-2xl border border-[#262626] bg-[#121212] overflow-hidden flex flex-col min-h-0 select-none shadow-xl">
      <div className="grid grid-cols-7 border-b border-[#242424] bg-[#161616] text-center py-2 shrink-0">
        {weekDayHeaders.map((name) => (
          <div
            key={name}
            className="text-xs font-semibold text-neutral-400 tracking-wide"
          >
            {name}
          </div>
        ))}
      </div>

      <div
        className={cn(
          "grid grid-cols-7 divide-x divide-y divide-[#222222] flex-1 min-h-0",
          numRows === 6 ? "grid-rows-6" : "grid-rows-5"
        )}
      >
        {cells.map((cell, idx) => {
          const dayEvents = getEventsForDate(cell.dateKey);
          const maxVisible = dayEvents.length > 2 ? 2 : 2;
          const visibleEvents = dayEvents.slice(0, maxVisible);
          const overflowCount = dayEvents.length - maxVisible;

          return (
            <div
              key={idx}
              onClick={() => onSelectSlot(cell.date)}
              className={cn(
                "group relative p-1.5 sm:p-2 flex flex-col justify-start min-h-0 overflow-hidden transition-colors cursor-pointer",
                cell.isCurrentMonth
                  ? "bg-[#121212] hover:bg-[#181818]"
                  : "bg-[#0E0E0E] opacity-45 hover:opacity-75 hover:bg-[#141414]"
              )}
            >
              <div className="flex items-center justify-between pb-1 shrink-0">
                {cell.isToday ? (
                  <span className="w-5 h-5 rounded-full bg-[#007AFF] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {cell.dayNum}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "text-xs font-semibold pl-0.5",
                      cell.isCurrentMonth ? "text-neutral-300" : "text-neutral-600"
                    )}
                  >
                    {cell.dayNum}
                  </span>
                )}
              </div>

              <div className="space-y-1 flex-1 min-h-0 overflow-hidden flex flex-col justify-start">
                {visibleEvents.map((ev) => {
                  const style = getCategoryStyle(ev.colorTheme || ev.tag);
                  const isTask = ev.type === "task";
                  const isCompleted = ev.completed;
                  const timeFormatted = formatDisplayTime12h(ev.startTime || ev.dueTime);

                  return (
                    <div
                      key={ev.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(ev);
                      }}
                      className={cn(
                        "w-full h-5.5 px-1.5 rounded-md text-[10.5px] font-medium border flex items-center justify-between gap-1 transition-all shadow-xs shrink-0 truncate",
                        style.bg,
                        style.border,
                        style.text,
                        isCompleted && "opacity-60"
                      )}
                    >
                      <div className="flex items-center gap-1.5 truncate flex-1 min-w-0">
                        {isTask ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleTask(ev.id);
                            }}
                            className={cn(
                              "w-3 h-3 rounded-[3px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                              isCompleted
                                ? "bg-white/20 border-white/40 text-white"
                                : "border-white/40 hover:border-white bg-transparent"
                            )}
                          >
                            {isCompleted && <Check className="w-2 h-2 stroke-[3]" />}
                          </button>
                        ) : (
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: style.dot }}
                          />
                        )}

                        <span
                          className={cn(
                            "truncate font-medium",
                            isCompleted && "line-through opacity-75"
                          )}
                        >
                          {ev.title}
                        </span>
                      </div>

                      {timeFormatted && (
                        <span className="text-[9.5px] font-mono opacity-80 shrink-0">
                          {timeFormatted}
                        </span>
                      )}
                    </div>
                  );
                })}

                {overflowCount > 0 && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSlot(cell.date);
                    }}
                    className="text-[10px] text-neutral-400 hover:text-white font-medium pl-1 shrink-0 cursor-pointer truncate"
                  >
                    +{overflowCount} more...
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
