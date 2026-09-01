"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Check, Briefcase } from "lucide-react";
import {
  CalendarEventItem,
  getCategoryStyle,
  toLocalDateString,
  formatDisplayTime12h,
  ALL_EVENT_ICONS,
} from "./types";

export function AgendaView({
  events,
  onSelectEvent,
  onToggleTask,
}: {
  events: CalendarEventItem[];
  onSelectEvent: (item: CalendarEventItem) => void;
  onToggleTask: (taskId: string) => void;
}) {
  const grouped = useMemo(() => {
    const map = new Map<string, { date: Date; items: CalendarEventItem[] }>();
    const sorted = [...events].sort((a, b) => a.date - b.date);

    for (const ev of sorted) {
      const d = new Date(ev.date);
      const key = toLocalDateString(d);
      if (!map.has(key)) {
        map.set(key, { date: d, items: [] });
      }
      map.get(key)!.items.push(ev);
    }

    return Array.from(map.values());
  }, [events]);

  const todayKey = toLocalDateString(new Date());

  if (grouped.length === 0) {
    return (
      <div className="flex-1 rounded-2xl border border-border bg-background flex items-center justify-center p-8 text-muted-foreground text-sm">
        No scheduled agenda items in range
      </div>
    );
  }

  return (
    <div className="flex-1 rounded-2xl border border-border bg-background overflow-y-auto custom-scrollbar p-6 space-y-8 select-none">
      {grouped.map((group, gIdx) => {
        const isToday = toLocalDateString(group.date) === todayKey;
        const dayNum = group.date.getDate();
        const weekday = group.date.toLocaleDateString("en-US", { weekday: "short" });

        return (
          <div key={gIdx} className="space-y-4">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "text-lg font-bold",
                  isToday ? "text-[#007AFF]" : "text-white"
                )}
              >
                {dayNum}
              </span>
              <span className="text-sm font-semibold text-neutral-400">
                {weekday}
              </span>
            </div>

            <div className="space-y-3 pl-2 border-l border-border ml-2.5">
              {group.items.map((ev) => {
                const style = getCategoryStyle(ev.colorTheme || ev.tag);
                const isTask = ev.type === "task";
                const timeLabel =
                  ev.startTime && ev.endTime
                    ? `${formatDisplayTime12h(ev.startTime)} - ${formatDisplayTime12h(ev.endTime)}`
                    : formatDisplayTime12h(ev.startTime || ev.dueTime) || "All-Day";

                const IconComp = (ev.iconName && ALL_EVENT_ICONS[ev.iconName]) || Briefcase;

                return (
                  <div
                    key={ev.id}
                    onClick={() => onSelectEvent(ev)}
                    className="flex items-center gap-4 group/item cursor-pointer"
                  >
                    <div className="w-14 shrink-0 text-xs font-mono text-muted-foreground group-hover/item:text-white transition-colors">
                      {formatDisplayTime12h(ev.startTime || ev.dueTime) || "Anytime"}
                    </div>

                    <div
                      className="w-2.5 h-2.5 rounded-full border shrink-0 -ml-5.5 bg-background"
                      style={{ borderColor: style.dot }}
                    />

                    <div
                      className={cn(
                        "flex-1 p-3 rounded-xl border flex items-center justify-between gap-4 transition-all shadow-md",
                        style.bg,
                        style.border,
                        style.text
                      )}
                    >
                      <div className="flex items-center gap-3 truncate">
                        {isTask ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleTask(ev.id);
                            }}
                            className={cn(
                              "w-4 h-4 rounded-[4px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                              ev.completed
                                ? "bg-white/20 border-white/40 text-white"
                                : "border-white/40 hover:border-white bg-transparent"
                            )}
                          >
                            {ev.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </button>
                        ) : (
                          <div className="w-5 h-5 rounded-md bg-black/20 border border-white/10 flex items-center justify-center shrink-0">
                            <IconComp className="w-3 h-3 text-white" />
                          </div>
                        )}

                        <div className="space-y-0.5 truncate">
                          <p className="text-[11px] font-mono opacity-80">
                            {timeLabel}
                          </p>
                          <h4
                            className={cn(
                              "text-sm font-bold text-white truncate",
                              ev.completed && "line-through opacity-75"
                            )}
                          >
                            {ev.title}
                          </h4>
                        </div>
                      </div>

                      {ev.tag && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/20 text-white/90">
                          #{ev.tag}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
