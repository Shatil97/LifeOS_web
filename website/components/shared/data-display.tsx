"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Check,
  Calendar,
  Clock,
  Flame,
  RotateCcw,
  Briefcase,
  BookOpen,
  Share2,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  MoreVertical,
  Flag,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* 4.4 Data Display Components                                                */
/* -------------------------------------------------------------------------- */

export function PriorityBadge({ level }: { level: "high" | "medium" | "low" | "none" }) {
  const configs = {
    high: { color: "text-rose-400 fill-rose-400" },
    medium: { color: "text-amber-400 fill-amber-400" },
    low: { color: "text-blue-400 fill-blue-400" },
    none: { color: "text-muted-foreground" },
  };
  const cfg = configs[level] || configs.none;
  return (
    <span className="inline-flex items-center justify-center p-1">
      <Flag className={cn("w-4 h-4", cfg.color)} />
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const isGreen = status.toLowerCase() === "active" || status.toLowerCase() === "done" || status.toLowerCase() === "completed";
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-medium capitalize rounded-md px-2 py-0.5",
        isGreen
          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-semibold"
          : "bg-card/60 text-muted-foreground border-border"
      )}
    >
      {status}
    </Badge>
  );
}

export function StreakBadge({ streak }: { streak: number }) {
  return (
    <Badge variant="secondary" className="gap-1.5 font-mono text-xs bg-primary/10 text-primary border-primary/20 rounded-md px-2.5 py-0.5">
      <Flame className="w-3.5 h-3.5 fill-primary text-primary" />
      <span>{streak} days</span>
    </Badge>
  );
}

export function TaskItem({
  title = "Finish CSE327 lab report tomorrow",
  dueDate = "Tomorrow, 5:00 PM",
  priority = "high",
  tags = ["study", "cse327"],
  listName,
  completed = false,
  onToggle,
}: {
  title?: string;
  dueDate?: string;
  priority?: "high" | "medium" | "low" | "none";
  tags?: string[];
  listName?: string;
  completed?: boolean;
  onToggle?: () => void;
}) {
  const [checked, setChecked] = useState(completed);

  // Square unchecked checkbox border color indicates priority level
  const priorityBorderColors = {
    high: "border-rose-500 hover:bg-rose-500/10",
    medium: "border-amber-500 hover:bg-amber-500/10",
    low: "border-blue-500 hover:bg-blue-500/10",
    none: "border-muted-foreground/40 hover:border-primary",
  };

  return (
    <div
      className={cn(
        "group p-3 rounded-lg border flex items-start justify-between gap-3 transition-all shadow-xs",
        checked
          ? "bg-card/40 border-border/50 opacity-60"
          : "bg-card border-border hover:border-primary/40"
      )}
    >
      {/* Left Side: Checkbox placed directly beside title at top/start */}
      <div className="flex items-start gap-2.5 min-w-0 flex-1">
        <button
          onClick={() => {
            setChecked(!checked);
            onToggle?.();
          }}
          className={cn(
            "w-4.5 h-4.5 rounded-[4px] flex items-center justify-center transition-all shrink-0 border-2 mt-0.5 cursor-pointer",
            checked
              ? "bg-neutral-800 border-neutral-700 text-neutral-400"
              : priorityBorderColors[priority] || priorityBorderColors.none
          )}
        >
          {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
        </button>

        <div className="space-y-1 min-w-0 flex-1">
          <p className={cn("text-xs sm:text-sm font-semibold tracking-tight transition-colors truncate", checked ? "line-through text-muted-foreground" : "text-foreground")}>
            {title}
          </p>

          {/* Clean Tags with background tint (no tag icon needed) */}
          {(listName || (tags && tags.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {listName && (
                <span className="text-[11px] font-medium text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
                  {listName}
                </span>
              )}
              {tags && tags.map((t) => (
                <span key={t} className="text-[11px] font-sans text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Side: Due Date at the End */}
      {dueDate && (
        <div className={cn("flex items-center gap-1.5 text-xs font-medium shrink-0 pt-0.5", checked ? "text-muted-foreground line-through" : "text-primary/90")}>
          <Calendar className="w-3.5 h-3.5" />
          <span>{dueDate}</span>
        </div>
      )}
    </div>
  );
}

export function HabitItem({
  name = "Drink 3L Water Daily",
  streak = 14,
  frequency = "Daily",
  completed = false,
}: {
  name?: string;
  streak?: number;
  frequency?: string;
  completed?: boolean;
}) {
  const [checked, setChecked] = useState(completed);
  return (
    <Card className="p-3.5 rounded-lg flex items-center justify-between gap-4">
      <div className="space-y-1">
        <h4 className={cn("text-xs sm:text-sm font-bold tracking-tight transition-colors", checked ? "line-through text-muted-foreground" : "text-foreground")}>
          {name}
        </h4>
        <div className="flex items-center gap-2 text-xs">
          <Badge variant="outline" className="rounded-md px-1.5 py-0 text-[11px]">{frequency}</Badge>
          <StreakBadge streak={checked ? streak + 1 : streak} />
        </div>
      </div>

      {/* Square checkbox on the end / right side */}
      <button
        onClick={() => setChecked(!checked)}
        className={cn(
          "w-5 h-5 rounded-[4px] flex items-center justify-center transition-all shrink-0 border cursor-pointer",
          checked
            ? "bg-neutral-800 border-neutral-700 text-neutral-400"
            : "border-muted-foreground/40 hover:border-primary text-transparent"
        )}
      >
        {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
      </button>
    </Card>
  );
}

export function ProjectCard({
  name = "Life OS Web Landing",
  icon = "🚀",
  status = "Active",
  targetDate = "Sep 15",
  progress = 83,
  tasksLeft = 3,
  tasks = [
    { id: 1, text: "Finalize hero section glow", done: false },
    { id: 2, text: "Wire up task feature picker", done: false },
    { id: 3, text: "Responsive layout tests", done: false },
  ],
}: {
  name?: string;
  icon?: string;
  status?: string;
  targetDate?: string;
  progress?: number;
  tasksLeft?: number;
  tasks?: { id: number; text?: string; title?: string; done?: boolean }[];
}) {
  return (
    <Card className="p-3.5 rounded-lg">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-lg shrink-0 leading-none">{icon}</span>
          <div className="min-w-0 leading-tight">
            <h4 className="text-xs sm:text-sm font-bold text-foreground truncate">{name}</h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              <span className="text-primary font-mono font-semibold">{progress}%</span> • {tasksLeft} tasks left
            </p>
          </div>
        </div>
        {/* Green Active Tag */}
        <StatusBadge status={status} />
      </div>

      {/* 1-3 Sample Unchecked Tasks with exact 16px (mt-4) spacing from header/subtitle */}
      <div className="space-y-1 mt-4 pt-2.5 border-t border-border/40">
        {tasks.slice(0, 3).map((t) => (
          <div key={t.id} className="flex items-center gap-2 text-xs py-0.5">
            <div className="w-3.5 h-3.5 rounded-[3px] border border-muted-foreground/40 shrink-0" />
            <span className="truncate text-foreground/90 text-[11px] sm:text-xs font-medium">{t.text || t.title}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function NoteCard({
  title = "Landing Page Ambient Light",
  snippet = "Implement custom ambient glow for hero section...",
  tags = ["ui", "idea"],
}: {
  title?: string;
  snippet?: string;
  tags?: string[];
}) {
  return (
    <Card className="p-4 space-y-2 rounded-lg">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-foreground">{title}</h4>
        <Badge variant="secondary" className="text-xs rounded-md">Idea</Badge>
      </div>
      <p className="text-xs text-muted-foreground line-clamp-2">{snippet}</p>
      <div className="flex items-center gap-1.5 pt-1">
        {tags.map((t) => (
          <span key={t} className="text-xs font-sans text-foreground bg-muted px-2 py-0.5 rounded-md">
            {t}
          </span>
        ))}
      </div>
    </Card>
  );
}

export function ReviewItem({
  topicName = "Software Architecture Patterns",
  courseCode = "CSE",
  daysOverdue = 2,
  onDone,
}: {
  topicName?: string;
  courseCode?: string;
  daysOverdue?: number;
  onDone?: () => void;
}) {
  const [done, setDone] = useState(false);
  return (
    <div
      className={cn(
        "p-3 rounded-lg border flex items-center justify-between gap-3 shadow-xs transition-all",
        done ? "bg-card/40 border-border/50 opacity-60" : "bg-card border-border"
      )}
    >
      {/* Square Checkbox beside title at Left */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <button
          onClick={() => {
            const next = !done;
            setDone(next);
            if (next) onDone?.();
          }}
          className={cn(
            "w-4.5 h-4.5 rounded-[4px] flex items-center justify-center transition-all shrink-0 border-2 cursor-pointer",
            done
              ? "bg-neutral-800 border-neutral-700 text-neutral-400"
              : "border-rose-500 hover:bg-rose-500/10 text-transparent"
          )}
        >
          {done && <Check className="w-3 h-3 stroke-[2.5]" />}
        </button>

        {/* Topic Title with Short code beside it */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <h4 className={cn("text-xs sm:text-sm font-semibold tracking-tight transition-colors truncate", done ? "line-through text-muted-foreground" : "text-foreground")}>
            {topicName}
          </h4>
          <span className="text-[11px] font-bold text-muted-foreground bg-muted px-1.5 py-0.2 rounded shrink-0">
            {courseCode}
          </span>
        </div>
      </div>

      {/* Due Date at the END (Right) - "Due 2d" */}
      <div className={cn("flex items-center gap-1.5 text-xs font-semibold shrink-0", done ? "text-muted-foreground line-through" : "text-rose-400")}>
        <AlertTriangle className="w-3.5 h-3.5" />
        <span>Due {daysOverdue}d</span>
      </div>
    </div>
  );
}

export function EmptyState({
  title = "No Tasks Due Today",
  description = "You're all caught up! Enjoy your day or add a new task.",
  actionLabel = "Add Task",
  onAction,
}: {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="p-8 text-center border-2 border-dashed border-border rounded-lg space-y-3 bg-card/20">
      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-5 h-5" />
      </div>
      <div className="space-y-1 max-w-sm mx-auto">
        <h4 className="text-sm font-bold text-foreground">{title}</h4>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {actionLabel && (
        <Button size="sm" onClick={onAction} className="rounded-lg">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
