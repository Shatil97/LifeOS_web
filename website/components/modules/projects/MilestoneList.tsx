"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Id } from "@/convex/_generated/dataModel";
import {
  Check,
  Calendar,
  Plus,
  Flag,
  Trash2,
} from "lucide-react";
import { MilestoneItemData } from "./types";

export function MilestoneList({
  milestones = [],
  onToggle,
  onAdd,
  onDelete,
  onEdit,
}: {
  milestones?: MilestoneItemData[];
  onToggle?: (milestoneId: Id<"milestones">) => void;
  onAdd?: (title: string, dueDate?: number) => void;
  onDelete?: (milestoneId: Id<"milestones">) => void;
  onEdit?: (milestoneId: Id<"milestones">, title: string, dueDate?: number) => void;
}) {
  const [newTitle, setNewTitle] = useState("");
  const [newDueDate, setNewDueDate] = useState<string>("");
  const [isAdding, setIsAdding] = useState(false);

  const completedCount = milestones.filter((m) => m.done).length;

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const dueTimestamp = newDueDate ? new Date(newDueDate).getTime() : undefined;
    onAdd?.(newTitle.trim(), dueTimestamp);
    setNewTitle("");
    setNewDueDate("");
    setIsAdding(false);
  };

  return (
    <div className="space-y-3 select-none">
      <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
        <span className="flex items-center gap-2">
          <Flag className="w-4 h-4 text-primary" />
          Milestones ({completedCount}/{milestones.length})
        </span>

        <Button
          variant="outline"
          size="xs"
          onClick={() => setIsAdding(!isAdding)}
          className="gap-1 rounded-md text-xs bg-[var(--card-elevated)] border-border text-neutral-300 hover:text-white"
        >
          <Plus className="w-3.5 h-3.5" /> Add Milestone
        </Button>
      </div>

      {isAdding && (
        <div className="p-3 rounded-xl bg-card border border-border space-y-2.5 animate-in fade-in duration-150">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
              if (e.key === "Escape") setIsAdding(false);
            }}
            placeholder="Milestone title (e.g. Beta Launch, Design Sign-off)..."
            className="h-8 text-xs bg-background border-border text-neutral-200 placeholder:text-muted-foreground rounded-md"
            autoFocus
          />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="bg-transparent text-xs text-neutral-300 outline-none cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setIsAdding(false)}
                className="text-xs text-neutral-400 hover:text-neutral-200"
              >
                Cancel
              </Button>
              <Button
                size="xs"
                onClick={handleAdd}
                className="h-7 px-3 rounded-md text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        {milestones.length === 0 && !isAdding && (
          <div className="text-center py-6 border border-dashed border-border rounded-xl text-muted-foreground text-xs">
            No milestones added yet. Define key checkpoints for this project.
          </div>
        )}

        {milestones.map((m) => {
          const isOverdue = m.dueDate && !m.done && m.dueDate < Date.now();
          const formattedDate = m.dueDate
            ? new Date(m.dueDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            : null;

          return (
            <div
              key={m._id}
              className={cn(
                "group flex items-center justify-between p-2.5 rounded-lg border transition-all text-xs interactive",
                m.done
                  ? "bg-card/60 border-border text-muted-foreground"
                  : isOverdue
                  ? "bg-rose-500/10 border-rose-500/40 text-foreground"
                  : "bg-card border-border hover:border-[var(--border-hover)] text-neutral-200"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <button
                  type="button"
                  aria-label={m.done ? "Mark milestone incomplete" : "Mark milestone complete"}
                  onClick={() => onToggle?.(m._id)}
                  className={cn(
                    "w-4 h-4 rounded-[4px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                    m.done
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-border hover:border-primary bg-transparent"
                  )}
                >
                  {m.done && <Check className="w-3 h-3 stroke-[3]" />}
                </button>
                <span className={cn("truncate font-medium", m.done && "line-through text-muted-foreground")}>
                  {m.title}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isOverdue && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    Overdue
                  </span>
                )}
                {formattedDate && (
                  <span className={cn("font-mono text-[11px]", isOverdue ? "text-rose-400 font-semibold" : "text-muted-foreground")}>
                    {formattedDate}
                  </span>
                )}
                <button
                  type="button"
                  aria-label="Delete milestone"
                  onClick={() => onDelete?.(m._id)}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-rose-400 p-1 rounded transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
