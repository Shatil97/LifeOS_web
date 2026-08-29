"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Plus, MoreHorizontal, Check, Calendar, Flag } from "lucide-react";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

interface TaskKanbanViewProps {
  tasks: Doc<"tasks">[];
  onSelectTask: (taskId: Id<"tasks">) => void;
  tags?: Doc<"tags">[];
  lists?: Doc<"lists">[];
}

export function TaskKanbanView({
  tasks,
  onSelectTask,
  tags = [],
  lists = [],
}: TaskKanbanViewProps) {
  const [groupBy, setGroupBy] = useState<"priority" | "status">("priority");
  const updateTask = useMutation(api.tasks.update);
  const completeTask = useMutation(api.tasks.complete);
  const uncompleteTask = useMutation(api.tasks.uncomplete);

  const tagMap = new Map(tags.map((t) => [t._id, t]));
  const listMap = new Map(lists.map((l) => [l._id, l]));

  const priorityColumns = [
    { id: "high", title: "High Priority", color: "border-rose-500/40 text-rose-400" },
    { id: "medium", title: "Medium Priority", color: "border-amber-500/40 text-amber-400" },
    { id: "low", title: "Low Priority", color: "border-blue-500/40 text-blue-400" },
    { id: "none", title: "No Priority", color: "border-border/60 text-muted-foreground" },
  ] as const;

  const statusColumns = [
    { id: "open", title: "To Do / Open", color: "border-amber-500/40 text-amber-400" },
    { id: "completed", title: "Completed", color: "border-emerald-500/40 text-emerald-400" },
  ] as const;

  return (
    <div className="space-y-4 select-none">
      {/* Grouping switcher */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-muted-foreground font-semibold">Group by:</span>
          <div className="inline-flex rounded-lg border border-border bg-card/60 p-0.5">
            <button
              onClick={() => setGroupBy("priority")}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                groupBy === "priority"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Priority
            </button>
            <button
              onClick={() => setGroupBy("status")}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                groupBy === "status"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Status
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start overflow-x-auto pb-4 custom-scrollbar">
        {(groupBy === "priority" ? priorityColumns : statusColumns).map(
          (col) => {
            const columnTasks = tasks.filter((t) =>
              groupBy === "priority"
                ? t.priority === col.id
                : t.status === col.id
            );

            return (
              <div
                key={col.id}
                className="flex flex-col rounded-xl bg-card/40 border border-border/60 p-3 min-h-[350px] space-y-3"
              >
                {/* Column header */}
                <div className="flex items-center justify-between pb-2 border-b border-border/40">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-xs font-bold uppercase tracking-wider",
                        col.color
                      )}
                    >
                      {col.title}
                    </span>
                    <span className="px-1.5 py-0.2 rounded-full bg-muted/60 text-[10px] font-mono text-muted-foreground">
                      {columnTasks.length}
                    </span>
                  </div>
                </div>

                {/* Cards List */}
                <div className="space-y-2 flex-1">
                  {columnTasks.map((task) => {
                    const isCompleted = task.status === "completed";
                    const taskList = task.listId
                      ? listMap.get(task.listId)
                      : undefined;

                    return (
                      <div
                        key={task._id}
                        onClick={() => onSelectTask(task._id)}
                        className={cn(
                          "p-3 rounded-lg border bg-card border-border/80 hover:border-primary/40 shadow-xs space-y-2 cursor-pointer transition-all",
                          isCompleted && "opacity-60"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (isCompleted) {
                                  await uncompleteTask({ taskId: task._id });
                                } else {
                                  await completeTask({ taskId: task._id });
                                }
                              }}
                              className={cn(
                                "w-4 h-4 rounded-[3px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                                isCompleted
                                  ? "bg-primary border-primary text-primary-foreground"
                                  : "border-border hover:border-primary"
                              )}
                            >
                              {isCompleted && (
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              )}
                            </button>
                            <span
                              className={cn(
                                "text-xs font-semibold text-foreground",
                                isCompleted && "line-through text-muted-foreground"
                              )}
                            >
                              {task.title}
                            </span>
                          </div>
                        </div>

                        {/* Card metadata */}
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-muted-foreground">
                          {task.dueDate && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted/40 border border-border/50">
                              <Calendar className="w-2.5 h-2.5" />
                              {new Date(task.dueDate).toLocaleDateString(
                                "en-US",
                                { month: "short", day: "numeric" }
                              )}
                            </span>
                          )}

                          {taskList && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted/30 border border-border/40">
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{
                                  backgroundColor: taskList.color ?? "#FF9E43",
                                }}
                              />
                              {taskList.name}
                            </span>
                          )}

                          {task.tagIds.map((tagId) => {
                            const tag = tagMap.get(tagId);
                            if (!tag) return null;
                            return (
                              <span
                                key={tag._id}
                                className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              >
                                #{tag.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {columnTasks.length === 0 && (
                    <div className="h-24 flex items-center justify-center border border-dashed border-border/40 rounded-lg text-[11px] text-muted-foreground">
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            );
          }
        )}
      </div>
    </div>
  );
}
