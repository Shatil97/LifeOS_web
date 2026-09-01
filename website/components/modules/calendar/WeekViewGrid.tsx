"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Check, Briefcase, MapPin } from "lucide-react";
import {
  CalendarEventItem,
  getCategoryStyle,
  toLocalDateString,
  formatDisplayTime12h,
  format12Hour,
  ALL_EVENT_ICONS,
  layoutDayEvents,
} from "./types";

export function WeekViewGrid({
  startDate,
  daysCount = 7,
  events = [],
  onSelectSlot,
  onSelectRange,
  onSelectEvent,
  onToggleTask,
}: {
  startDate: Date;
  daysCount?: number;
  events: CalendarEventItem[];
  onSelectSlot?: (date: Date, hour?: number) => void;
  onSelectRange?: (date: Date, startHour: number, endHour: number) => void;
  onSelectEvent: (item: CalendarEventItem) => void;
  onToggleTask: (taskId: string) => void;
}) {
  const days = Array.from({ length: daysCount }).map((_, i) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    return d;
  });

  const hours = Array.from({ length: 24 }).map((_, i) => i);
  const todayKey = toLocalDateString(new Date());

  const [dragState, setDragState] = useState<{
    isDragging: boolean;
    date: Date;
    startHour: number;
    currentHour: number;
  } | null>(null);

  const handleMouseDown = (date: Date, hour: number) => {
    setDragState({
      isDragging: true,
      date,
      startHour: hour,
      currentHour: hour + 1,
    });
  };

  const handleMouseEnter = (hour: number) => {
    if (dragState && dragState.isDragging) {
      setDragState((prev) =>
        prev ? { ...prev, currentHour: Math.max(prev.startHour + 1, hour + 1) } : null
      );
    }
  };

  const handleMouseUp = () => {
    if (dragState && dragState.isDragging) {
      const minH = Math.min(dragState.startHour, dragState.currentHour);
      const maxH = Math.max(dragState.startHour, dragState.currentHour);
      onSelectRange?.(dragState.date, minH, maxH);
      setDragState(null);
    }
  };

  const getDayItems = (date: Date) => {
    const dateKey = toLocalDateString(date);
    const dayAll = events.filter((ev) => {
      const evDateStr = toLocalDateString(ev.date);
      return evDateStr === dateKey;
    });

    const allDayItems = dayAll.filter((e) => e.allDay || (!e.startTime && !e.dueTime));
    const timedItems = dayAll.filter((e) => !e.allDay && (e.startTime || e.dueTime));

    return { allDayItems, timedItems };
  };

  const slotHeight = 60;

  const gridTemplateClass =
    daysCount === 7
      ? "grid-cols-[64px_repeat(7,minmax(0,1fr))]"
      : daysCount === 3
      ? "grid-cols-[64px_repeat(3,minmax(0,1fr))]"
      : "grid-cols-[64px_minmax(0,1fr)]";

  return (
    <div
      onMouseUp={handleMouseUp}
      className="flex-1 rounded-2xl border border-[#262626] bg-[#121212] overflow-hidden flex flex-col min-h-0 select-none"
    >
      <div className={cn("grid border-b border-[#242424] bg-[#141414] sticky top-0 z-20", gridTemplateClass)}>
        <div className="p-3 border-r border-[#242424]" />

        {days.map((d, i) => {
          const isToday = toLocalDateString(d) === todayKey;
          const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
          const dayNum = d.getDate();

          return (
            <div
              key={i}
              className={cn(
                "p-2.5 text-center flex flex-col items-center justify-center gap-1 border-r border-[#242424] last:border-r-0 select-none",
                isToday && "bg-white/[0.02]"
              )}
            >
              <span className="text-xs font-semibold text-neutral-400">
                {weekday}
              </span>
              {isToday ? (
                <span className="w-6 h-6 rounded-full bg-[#007AFF] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                  {dayNum}
                </span>
              ) : (
                <span className="text-sm font-bold text-white tracking-tight">
                  {dayNum}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* All-Day Items Row Tray */}
      <div className={cn("grid border-b border-[#242424] bg-[#141414]/70 min-h-[36px]", gridTemplateClass)}>
        <div className="p-2 border-r border-[#242424] flex items-center justify-end pr-2.5 text-[10px] font-bold text-neutral-500 uppercase">
          All-Day
        </div>

        {days.map((d, i) => {
          const { allDayItems } = getDayItems(d);

          return (
            <div
              key={i}
              className="p-1 space-y-1 border-r border-[#242424] last:border-r-0 min-h-[32px]"
            >
              {allDayItems.map((ev) => {
                const style = getCategoryStyle(ev.colorTheme || ev.tag);
                const isTask = ev.type === "task";

                return (
                  <div
                    key={ev.id}
                    onClick={() => onSelectEvent(ev)}
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[11px] font-semibold border flex items-center gap-1.5 truncate cursor-pointer transition-all shadow-xs",
                      style.bg,
                      style.border,
                      style.text
                    )}
                  >
                    {isTask ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTask(ev.id);
                        }}
                        className={cn(
                          "w-3.5 h-3.5 rounded-[3px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                          ev.completed
                            ? "bg-white/20 border-white/40 text-white"
                            : "border-white/40 hover:border-white bg-transparent"
                        )}
                      >
                        {ev.completed && <Check className="w-2 h-2 stroke-[3]" />}
                      </button>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                    )}

                    <span className={cn("truncate", ev.completed && "line-through opacity-75")}>
                      {ev.title}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Hourly Timeline Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative">
        <div className={cn("grid min-h-full", gridTemplateClass)}>
          <div className="border-r border-[#242424] bg-[#141414] text-right pr-2.5 pt-1 select-none">
            {hours.map((h) => (
              <div
                key={h}
                style={{ height: `${slotHeight}px` }}
                className="text-[11px] font-mono font-medium text-neutral-500 flex items-start justify-end"
              >
                <span>{format12Hour(h)}</span>
              </div>
            ))}
          </div>

          {days.map((d, dIdx) => {
            const { timedItems } = getDayItems(d);
            const positioned = layoutDayEvents(timedItems, slotHeight);
            const isToday = toLocalDateString(d) === todayKey;

            return (
              <div
                key={dIdx}
                className={cn(
                  "relative divide-y divide-[#202020] border-r border-[#242424] last:border-r-0",
                  isToday && "bg-white/[0.01]"
                )}
                style={{ height: `${24 * slotHeight}px` }}
              >
                {hours.map((h) => (
                  <div
                    key={h}
                    style={{ height: `${slotHeight}px` }}
                    onMouseDown={() => handleMouseDown(d, h)}
                    onMouseEnter={() => handleMouseEnter(h)}
                    className="hover:bg-white/[0.02] transition-colors cursor-pointer relative group/slot"
                  />
                ))}

                {dragState &&
                  dragState.isDragging &&
                  toLocalDateString(dragState.date) === toLocalDateString(d) && (
                    <div
                      className="absolute left-1 right-1 rounded-xl bg-[#007AFF]/30 border-2 border-[#007AFF] z-30 pointer-events-none transition-all flex items-center justify-center text-xs font-bold text-white font-mono"
                      style={{
                        top: `${Math.min(dragState.startHour, dragState.currentHour) * slotHeight}px`,
                        height: `${Math.abs(dragState.currentHour - dragState.startHour) * slotHeight}px`,
                      }}
                    >
                      {format12Hour(Math.min(dragState.startHour, dragState.currentHour))} - {format12Hour(Math.max(dragState.startHour, dragState.currentHour))}
                    </div>
                  )}

                {positioned.map(({ event: ev, topPx, heightPx, colIndex, totalCols }) => {
                  const style = getCategoryStyle(ev.colorTheme || ev.tag);
                  const isTask = ev.type === "task";
                  const isCompleted = ev.completed;
                  const timeRangeLabel =
                    ev.startTime && ev.endTime
                      ? `${formatDisplayTime12h(ev.startTime)} - ${formatDisplayTime12h(ev.endTime)}`
                      : formatDisplayTime12h(ev.startTime || ev.dueTime) || "Scheduled";

                  const IconComp = (ev.iconName && ALL_EVENT_ICONS[ev.iconName]) || Briefcase;

                  const colWidthPercent = 100 / totalCols;
                  const leftPercent = colIndex * colWidthPercent;

                  return (
                    <div
                      key={ev.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(ev);
                      }}
                      style={{
                        top: `${topPx}px`,
                        height: `${heightPx}px`,
                        left: `calc(${leftPercent}% + 2px)`,
                        width: `calc(${colWidthPercent}% - 4px)`,
                      }}
                      className={cn(
                        "absolute rounded-xl p-2.5 border flex flex-col justify-between transition-all z-20 cursor-pointer shadow-lg overflow-hidden",
                        style.bg,
                        style.border,
                        style.text,
                        isCompleted && "opacity-60"
                      )}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isTask ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleTask(ev.id);
                              }}
                              className={cn(
                                "w-4 h-4 rounded-[3px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                                isCompleted
                                  ? "bg-white/20 border-white/40 text-white"
                                  : "border-white/40 hover:border-white bg-transparent"
                              )}
                            >
                              {isCompleted && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </button>
                          ) : (
                            <div className="w-4.5 h-4.5 rounded-md flex items-center justify-center bg-black/20 border border-white/10 shrink-0">
                              <IconComp className="w-3 h-3 text-white" />
                            </div>
                          )}

                          <h4
                            className={cn(
                              "text-xs font-bold text-white tracking-tight truncate flex-1",
                              isCompleted && "line-through opacity-75"
                            )}
                          >
                            {ev.title}
                          </h4>
                        </div>

                        <p className="text-[10px] font-mono opacity-80 pl-0.5">
                          {timeRangeLabel}
                        </p>
                      </div>

                      {ev.location && heightPx > 45 && (
                        <p className="text-[10px] truncate opacity-80 flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{ev.location}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DayTimelineView({
  date,
  events,
  onSelectSlot,
  onSelectRange,
  onSelectEvent,
  onToggleTask,
}: {
  date: Date;
  events: CalendarEventItem[];
  onSelectSlot?: (date: Date, hour?: number) => void;
  onSelectRange?: (date: Date, startHour: number, endHour: number) => void;
  onSelectEvent: (item: CalendarEventItem) => void;
  onToggleTask: (taskId: string) => void;
}) {
  return (
    <WeekViewGrid
      startDate={date}
      daysCount={1}
      events={events}
      onSelectSlot={onSelectSlot}
      onSelectRange={onSelectRange}
      onSelectEvent={onSelectEvent}
      onToggleTask={onToggleTask}
    />
  );
}
