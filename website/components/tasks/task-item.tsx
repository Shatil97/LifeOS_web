"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  Check,
  Calendar,
  Clock,
  RotateCcw,
  Bell,
  Trash2,
  MoreHorizontal,
  Flag,
  ListTodo,
  Tag as TagIcon,
} from "lucide-react";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

interface TaskItemProps {
  task: Doc<"tasks">;
  checklistCount?: { total: number; done: number };
  tags?: Doc<"tags">[];
  listName?: string;
  listColor?: string;
  onSelect?: (taskId: Id<"tasks">) => void;
  selected?: boolean;
}

export function TaskItem({
  task,
  checklistCount,
  tags = [],
  listName,
  listColor,
  onSelect,
  selected = false,
}: TaskItemProps) {
  const completeTask = useMutation(api.tasks.complete);
  const uncompleteTask = useMutation(api.tasks.uncomplete);
  const removeTask = useMutation(api.tasks.remove);

  const isCompleted = task.status === "completed";

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isCompleted) {
      await uncompleteTask({ taskId: task._id });
    } else {
      await completeTask({ taskId: task._id });
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await removeTask({ taskId: task._id });
  };

  // Due date status
  const now = new Date();
  const todayEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  ).getTime();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();

  let dueBadgeText = "";
  let dueBadgeColor = "text-muted-foreground bg-muted/40 border-border/40";

  if (task.dueDate) {
    const d = new Date(task.dueDate);
    const dateFormatted = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    if (task.dueDate < todayStart && !isCompleted) {
      dueBadgeText = `Overdue • ${dateFormatted}`;
      dueBadgeColor = "text-rose-400 bg-rose-500/10 border-rose-500/30";
    } else if (task.dueDate <= todayEnd) {
      dueBadgeText = `Today${task.dueTime ? ` ${task.dueTime}` : ""}`;
      dueBadgeColor = "text-amber-400 bg-amber-500/10 border-amber-500/30";
    } else {
      dueBadgeText = `${dateFormatted}${task.dueTime ? ` ${task.dueTime}` : ""}`;
      dueBadgeColor = "text-muted-foreground bg-muted/40 border-border/60";
    }
  }

  const priorityColors = {
    high: "text-rose-500",
    medium: "text-amber-500",
    low: "text-blue-500",
    none: "text-neutral-500",
  };

  return (
    <div
      onClick={() => onSelect?.(task._id)}
      className={cn(
        "group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer select-none",
        selected
          ? "bg-primary/10 border-primary/40 shadow-xs"
          : "bg-card/70 hover:bg-card border-border hover:border-border/80",
        isCompleted && "opacity-60 bg-muted/20 hover:opacity-80"
      )}
    >
      {/* Left: Checkbox + Title + Meta */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={handleToggle}
          className={cn(
            "w-4.5 h-4.5 rounded-[4px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
            isCompleted
              ? "bg-neutral-800 border-neutral-700 text-neutral-400"
              : task.priority === "high"
              ? "border-rose-500 hover:bg-rose-500/20"
              : task.priority === "medium"
              ? "border-amber-500 hover:bg-amber-500/20"
              : task.priority === "low"
              ? "border-blue-500 hover:bg-blue-500/20"
              : "border-border hover:border-primary hover:bg-primary/10"
          )}
        >
          {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
        </button>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-xs sm:text-sm font-medium tracking-tight text-foreground truncate",
                isCompleted && "line-through text-muted-foreground font-normal"
              )}
            >
              {task.title}
            </span>

            {task.recurrenceRule && (
              <span title={`Repeats: ${task.recurrenceRule}`}>
                <RotateCcw className="w-3 h-3 text-[#FF9E43] shrink-0" />
              </span>
            )}
          </div>

          {/* Sub-line metadata */}
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground flex-wrap">
            {dueBadgeText && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-medium leading-none",
                  dueBadgeColor
                )}
              >
                <Calendar className="w-2.5 h-2.5" />
                {dueBadgeText}
              </span>
            )}

            {listName && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted/30 border border-border/40 text-[10px]">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: listColor ?? "#FF9E43" }}
                />
                {listName}
              </span>
            )}

            {checklistCount && checklistCount.total > 0 && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted/40 text-[10px] text-muted-foreground">
                <ListTodo className="w-2.5 h-2.5 text-primary" />
                {checklistCount.done}/{checklistCount.total}
              </span>
            )}

            {tags.map((tag) => (
              <span
                key={tag._id}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted/30 border border-border/40 text-[10px]"
              >
                <TagIcon className="w-2.5 h-2.5 text-blue-400" />
                {tag.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Priority Flag + Action */}
      <div className="flex items-center gap-1 shrink-0">
        {task.priority !== "none" && (
          <span
            className={cn("p-1 rounded", priorityColors[task.priority])}
            title={`Priority: ${task.priority}`}
          >
            <Flag className="w-3.5 h-3.5 fill-current" />
          </span>
        )}

        <button
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-rose-400 p-1 rounded-md hover:bg-rose-500/10 transition-all cursor-pointer"
          title="Delete task"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
