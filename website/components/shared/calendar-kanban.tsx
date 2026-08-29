"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal, Check, Calendar } from "lucide-react";

/* -------------------------------------------------------------------------- */
/* 4.5 Calendar & Time Components                                             */
/* -------------------------------------------------------------------------- */

export function CalendarEventChip({
  title,
  type = "task",
}: {
  title: string;
  type?: "task" | "habit" | "exam" | "milestone";
}) {
  const styles = {
    task: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    habit: "bg-primary/15 text-primary border-primary/30",
    exam: "bg-red-500/15 text-red-400 border-red-500/30",
    milestone: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  };
  return (
    <div className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border truncate", styles[type])}>
      {title}
    </div>
  );
}

export function HeatmapGrid() {
  // 52 weeks x 7 days GitHub style activity grid with crisp squares
  const weeks = Array.from({ length: 24 });
  const days = Array.from({ length: 7 });

  const getIntensity = (w: number, d: number) => {
    const val = (w * 3 + d * 5) % 5;
    if (val === 0) return "bg-muted/40";
    if (val === 1) return "bg-primary/30";
    if (val === 2) return "bg-primary/60";
    if (val === 3) return "bg-primary/80";
    return "bg-primary";
  };

  return (
    <div className="space-y-2 p-4 rounded-lg bg-card border border-border">
      <div className="flex justify-between items-center text-xs">
        <span className="font-semibold text-foreground">Activity Heatmap (Year 2026)</span>
        <span className="text-muted-foreground font-mono">342 completions</span>
      </div>
      <div className="flex items-center gap-1 overflow-x-auto pb-1 custom-scrollbar">
        {weeks.map((_, w) => (
          <div key={w} className="flex flex-col gap-1">
            {days.map((_, d) => (
              <div
                key={d}
                className={cn("w-3.5 h-3.5 rounded-[2px] transition-all hover:scale-125 cursor-pointer", getIntensity(w, d))}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4.6 Kanban Components                                                      */
/* -------------------------------------------------------------------------- */

export function KanbanCard({
  title,
  priority = "medium",
  tags = ["dev"],
  completed = false,
}: {
  title: string;
  priority?: "high" | "medium" | "low" | "none";
  tags?: string[];
  completed?: boolean;
}) {
  const [checked, setChecked] = useState(completed);

  const priorityBorderColors = {
    high: "border-rose-500 hover:bg-rose-500/10",
    medium: "border-amber-500 hover:bg-amber-500/10",
    low: "border-blue-500 hover:bg-blue-500/10",
    none: "border-muted-foreground/40 hover:border-primary",
  };

  return (
    <div
      className={cn(
        "p-3 rounded-lg border shadow-xs space-y-2 cursor-grab active:cursor-grabbing transition-all",
        checked
          ? "bg-card/40 border-border/50 opacity-60"
          : "bg-card border-border hover:border-primary/40"
      )}
    >
      <div className="flex items-start gap-2.5">
        {/* Square Priority Checkbox */}
        <button
          onClick={() => setChecked(!checked)}
          className={cn(
            "w-4 h-4 rounded-[4px] flex items-center justify-center transition-all shrink-0 border-2 mt-0.5 cursor-pointer",
            checked
              ? "bg-neutral-800 border-neutral-700 text-neutral-400"
              : priorityBorderColors[priority] || priorityBorderColors.none
          )}
        >
          {checked && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
        </button>

        <p className={cn("text-xs font-semibold tracking-tight transition-colors flex-1", checked ? "line-through text-muted-foreground" : "text-foreground")}>
          {title}
        </p>
      </div>

      <div className="flex items-center justify-between pt-0.5">
        <div className="flex items-center gap-1.5">
          {tags.map((t) => (
            <span key={t} className="text-[10px] font-sans text-muted-foreground bg-muted px-1.5 py-0.2 rounded">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function KanbanColumn({
  title,
  count = 0,
  cards = [],
}: {
  title: string;
  count?: number;
  cards: { title: string; priority?: "high" | "medium" | "low" | "none"; tags?: string[]; completed?: boolean }[];
}) {
  return (
    <div className="w-72 shrink-0 rounded-lg bg-card/40 border border-border p-3 space-y-3 flex flex-col max-h-[500px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h4 className="text-xs font-bold text-foreground tracking-tight">{title}</h4>
          <Badge variant="secondary" className="px-1.5 py-0 text-[10px] font-mono rounded-md">{count}</Badge>
        </div>
        <Button variant="ghost" size="icon-xs" className="rounded-md"><Plus className="w-3.5 h-3.5" /></Button>
      </div>

      <div className="space-y-2 overflow-y-auto pr-1 flex-1 custom-scrollbar">
        {cards.map((c, i) => (
          <KanbanCard key={i} title={c.title} priority={c.priority} tags={c.tags} completed={c.completed} />
        ))}
      </div>
    </div>
  );
}

export function KanbanBoard() {
  const columns = [
    {
      title: "Backlog",
      count: 2,
      cards: [
        { title: "Setup Convex schema for study module", priority: "high" as const, tags: ["backend"] },
        { title: "Draft landing text for LifeOS", priority: "medium" as const, tags: ["content"] },
      ],
    },
    {
      title: "In Progress",
      count: 1,
      cards: [
        { title: "Build DRD components showcase catalog", priority: "high" as const, tags: ["frontend"] },
      ],
    },
    {
      title: "Review",
      count: 1,
      cards: [
        { title: "Verify dark theme tokens and contrast", priority: "low" as const, tags: ["qa"] },
      ],
    },
    {
      title: "Done",
      count: 2,
      cards: [
        { title: "Setup Next.js 16 app router", priority: "none" as const, tags: ["core"], completed: true },
        { title: "Configure Tailwind CSS v4 globals", priority: "none" as const, tags: ["core"], completed: true },
      ],
    },
  ];

  return (
    <div className="flex items-start gap-4 overflow-x-auto pb-4 pt-1 custom-scrollbar">
      {columns.map((col) => (
        <KanbanColumn key={col.title} title={col.title} count={col.count} cards={col.cards} />
      ))}
    </div>
  );
}
