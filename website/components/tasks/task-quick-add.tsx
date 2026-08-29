"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Plus,
  Calendar,
  Flag,
  Tag as TagIcon,
  Folder,
  ArrowRight,
  Sparkles,
  Sun,
  Sunrise,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { parseNaturalLanguageTask } from "@/lib/nl-parser";
import { Id } from "@/convex/_generated/dataModel";

export function TaskQuickAdd({
  defaultListId,
  onTaskCreated,
}: {
  defaultListId?: Id<"lists">;
  onTaskCreated?: (taskId: Id<"tasks">) => void;
}) {
  const [input, setInput] = useState("");
  const [selectedListId, setSelectedListId] = useState<Id<"lists"> | undefined>(
    defaultListId
  );
  const [explicitPriority, setExplicitPriority] = useState<
    "high" | "medium" | "low" | "none" | null
  >(null);
  const [explicitDueDate, setExplicitDueDate] = useState<number | null>(null);

  const createTask = useMutation(api.tasks.create);
  const createTag = useMutation(api.tags.create);
  const lists = useQuery(api.lists.listLists) || [];
  const existingTags = useQuery(api.tags.list) || [];

  // Parse live preview
  const parsed = parseNaturalLanguageTask(input);
  const activePriority = explicitPriority ?? parsed.priority;
  const activeDueDate =
    explicitDueDate !== null ? explicitDueDate : parsed.dueDate;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    // Resolve or create tags
    const tagIds: Id<"tags">[] = [];
    for (const tagName of parsed.tags) {
      const found = existingTags.find(
        (t) => t.name.toLowerCase() === tagName.toLowerCase()
      );
      if (found) {
        tagIds.push(found._id);
      } else {
        const newTagId = await createTag({ name: tagName });
        tagIds.push(newTagId);
      }
    }

    const taskId = await createTask({
      title: parsed.title || input.trim(),
      listId: selectedListId ?? defaultListId,
      priority: activePriority,
      dueDate: activeDueDate ?? undefined,
      dueTime: parsed.dueTime,
      allDay: parsed.allDay,
      tagIds,
    });

    setInput("");
    setExplicitPriority(null);
    setExplicitDueDate(null);
    onTaskCreated?.(taskId);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  const setDatePreset = (preset: "today" | "tomorrow" | "nextWeek") => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    if (preset === "tomorrow") {
      d.setDate(d.getDate() + 1);
    } else if (preset === "nextWeek") {
      d.setDate(d.getDate() + 7);
    }
    setExplicitDueDate(d.getTime());
  };

  return (
    <div className="rounded-xl border border-border/80 bg-card/60 backdrop-blur-md p-2.5 shadow-sm space-y-2 transition-all focus-within:border-primary/50 focus-within:bg-card">
      <div className="flex items-center gap-2">
        <Plus className="w-4 h-4 text-primary shrink-0 ml-1" />
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Add task... e.g. "Submit report tomorrow at 5pm !high #study"'
          className="flex-1 bg-transparent text-xs sm:text-sm text-foreground placeholder:text-muted-foreground outline-none font-sans"
        />
        <Button
          size="xs"
          onClick={() => handleSubmit()}
          disabled={!input.trim()}
          className="h-7 px-2.5 rounded-lg shrink-0 gap-1 font-semibold"
        >
          <span>Add</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Quick metadata triggers and live chips */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/40 text-xs flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Quick Date Presets */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setDatePreset("today")}
              className={cn(
                "px-2 py-0.5 rounded-md border text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer",
                activeDueDate !== undefined &&
                  new Date(activeDueDate).getDate() === new Date().getDate()
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : "bg-muted/40 text-muted-foreground border-border/50 hover:bg-muted"
              )}
            >
              <Sun className="w-3 h-3 text-amber-400" />
              Today
            </button>

            <button
              type="button"
              onClick={() => setDatePreset("tomorrow")}
              className="px-2 py-0.5 rounded-md border border-border/50 bg-muted/40 text-muted-foreground text-[11px] font-medium flex items-center gap-1 hover:bg-muted transition-all cursor-pointer"
            >
              <Sunrise className="w-3 h-3 text-sky-400" />
              Tomorrow
            </button>
          </div>

          {/* Priority selector */}
          <div className="flex items-center gap-1">
            {(["high", "medium", "low"] as const).map((prio) => (
              <button
                key={prio}
                type="button"
                onClick={() =>
                  setExplicitPriority(activePriority === prio ? "none" : prio)
                }
                className={cn(
                  "p-1 rounded-md border text-[10px] font-medium uppercase transition-all cursor-pointer",
                  activePriority === prio
                    ? prio === "high"
                      ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
                      : prio === "medium"
                      ? "bg-amber-500/20 text-amber-400 border-amber-500/40"
                      : "bg-blue-500/20 text-blue-400 border-blue-500/40"
                    : "bg-muted/30 text-muted-foreground border-border/40 hover:bg-muted"
                )}
                title={`Set priority: ${prio}`}
              >
                <Flag className="w-3 h-3" />
              </button>
            ))}
          </div>

          {/* List Selector */}
          {lists.length > 0 && (
            <select
              value={selectedListId ?? ""}
              onChange={(e) =>
                setSelectedListId(
                  e.target.value ? (e.target.value as Id<"lists">) : undefined
                )
              }
              className="px-2 py-0.5 rounded-md border border-border/50 bg-muted/40 text-muted-foreground text-[11px] outline-none cursor-pointer"
            >
              <option value="">Inbox</option>
              {lists.map((list) => (
                <option key={list._id} value={list._id}>
                  {list.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Parsed natural language chips */}
        {(parsed.dueDate || parsed.tags.length > 0 || parsed.dueTime) && (
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Sparkles className="w-3 h-3 text-primary shrink-0" />
            <span>Parsed:</span>
            {parsed.dueDate && (
              <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                {new Date(parsed.dueDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            )}
            {parsed.dueTime && (
              <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                {parsed.dueTime}
              </span>
            )}
            {parsed.tags.map((t) => (
              <span
                key={t}
                className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
