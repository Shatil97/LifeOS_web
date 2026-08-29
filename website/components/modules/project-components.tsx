"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Calendar, Plus, Clock, MessageSquare, Flag } from "lucide-react";

export function ProjectStatusSelector({
  value = "Active",
  onChange,
}: {
  value?: string;
  onChange?: (val: string) => void;
}) {
  const statuses = ["Idea", "Planning", "Active", "Paused", "Shipped", "Archived"];
  const [selected, setSelected] = useState(value);

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Project Status</label>
      <div className="flex flex-wrap gap-1 p-1 bg-muted/40 rounded-lg border border-border">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => {
              setSelected(status);
              onChange?.(status);
            }}
            className={cn(
              "px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
              selected === status
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            {status}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProjectDateRange({
  startDate = "Aug 15, 2026",
  targetDate = "Sep 30, 2026",
}: {
  startDate?: string;
  targetDate?: string;
}) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border text-xs text-muted-foreground">
      <Calendar className="w-4 h-4 text-primary shrink-0" />
      <div className="flex items-center gap-2">
        <span>Start: <strong className="text-foreground font-medium">{startDate}</strong></span>
        <span>→</span>
        <span>Target: <strong className="text-primary font-semibold">{targetDate}</strong></span>
      </div>
    </div>
  );
}

export function MilestoneList() {
  const [milestones, setMilestones] = useState([
    { id: 1, title: "Design System & Theme Tokens", date: "Aug 20", completed: true },
    { id: 2, title: "DRD Web Components Suite", date: "Aug 28", completed: true },
    { id: 3, title: "Convex Realtime DB Schema", date: "Sep 10", completed: false },
    { id: 4, title: "Public Beta Release", date: "Sep 30", completed: false },
  ]);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs font-semibold text-foreground">
        <span className="flex items-center gap-1.5">
          <Flag className="w-3.5 h-3.5 text-primary" />
          Milestones ({milestones.filter((m) => m.completed).length}/{milestones.length})
        </span>
        <Button variant="ghost" size="icon-xs" className="rounded-md">
          <Plus className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="space-y-1.5">
        {milestones.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between p-2.5 rounded-lg bg-card border border-border text-xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() =>
                  setMilestones(milestones.map((x) => (x.id === m.id ? { ...x, completed: !x.completed } : x)))
                }
                className={cn(
                  "w-4 h-4 rounded-[3px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                  m.completed
                    ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                    : "border-border hover:border-muted-foreground bg-transparent"
                )}
              >
                {m.completed && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
              </button>
              <span className={cn("truncate font-medium", m.completed && "line-through text-muted-foreground")}>
                {m.title}
              </span>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground shrink-0">{m.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectLogEntry({
  timestamp = "Aug 28, 2026 • 10:45 PM",
  author = "Shetu",
  content = "Implemented all shared DRD UI components with exact dark theme tokens and TickTick style input bar.",
}: {
  timestamp?: string;
  author?: string;
  content?: string;
}) {
  return (
    <div className="p-2.5 rounded-lg bg-card border border-border space-y-1 text-xs">
      <div className="flex items-center justify-between text-muted-foreground text-[11px]">
        <span className="font-semibold text-foreground">{author}</span>
        <span>{timestamp}</span>
      </div>
      <p className="text-foreground leading-relaxed">{content}</p>
    </div>
  );
}
