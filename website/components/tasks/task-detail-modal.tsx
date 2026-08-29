"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  X,
  Calendar,
  Clock,
  Flag,
  Tag as TagIcon,
  Folder,
  Trash2,
  Check,
  RotateCcw,
  Bell,
  Plus,
  ArrowRight,
  ListTodo,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";

interface TaskDetailModalProps {
  taskId: Id<"tasks"> | null;
  onClose: () => void;
}

export function TaskDetailModal({ taskId, onClose }: TaskDetailModalProps) {
  const task = useQuery(
    api.tasks.get,
    taskId ? { taskId } : "skip"
  );

  const lists = useQuery(api.lists.listLists) || [];
  const allTags = useQuery(api.tags.list) || [];

  const updateTask = useMutation(api.tasks.update);
  const completeTask = useMutation(api.tasks.complete);
  const uncompleteTask = useMutation(api.tasks.uncomplete);
  const removeTask = useMutation(api.tasks.remove);

  const addChecklistItem = useMutation(api.tasks.addChecklistItem);
  const toggleChecklistItem = useMutation(api.tasks.toggleChecklistItem);
  const removeChecklistItem = useMutation(api.tasks.removeChecklistItem);
  const createReminder = useMutation(api.reminders.create);
  const removeReminder = useMutation(api.reminders.remove);
  const createTag = useMutation(api.tags.create);

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [priority, setPriority] = useState<"none" | "low" | "medium" | "high">(
    "none"
  );
  const [selectedListId, setSelectedListId] = useState<
    Id<"lists"> | undefined
  >();
  const [recurrenceRule, setRecurrenceRule] = useState<string>("");
  const [newChecklistText, setNewChecklistText] = useState("");
  const [newTagName, setNewTagName] = useState("");
  const [showTagInput, setShowTagInput] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setNotes(task.notes ?? "");
      setPriority(task.priority);
      setSelectedListId(task.listId);
      setRecurrenceRule(task.recurrenceRule ?? "");
    }
  }, [task]);

  if (!taskId || !task) return null;

  const isCompleted = task.status === "completed";

  const handleTitleBlur = async () => {
    if (title.trim() && title !== task.title) {
      await updateTask({ taskId, patch: { title: title.trim() } });
    }
  };

  const handleNotesBlur = async () => {
    if (notes !== (task.notes ?? "")) {
      await updateTask({ taskId, patch: { notes } });
    }
  };

  const handlePriorityChange = async (
    p: "none" | "low" | "medium" | "high"
  ) => {
    setPriority(p);
    await updateTask({ taskId, patch: { priority: p } });
  };

  const handleListChange = async (listId: string) => {
    const lId = listId ? (listId as Id<"lists">) : null;
    setSelectedListId(lId ?? undefined);
    await updateTask({ taskId, patch: { listId: lId } });
  };

  const handleRecurrenceChange = async (rule: string) => {
    setRecurrenceRule(rule);
    await updateTask({
      taskId,
      patch: { recurrenceRule: rule ? rule : null },
    });
  };

  const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) {
      await updateTask({ taskId, patch: { dueDate: null } });
      return;
    }
    const [year, month, day] = e.target.value.split("-").map(Number);
    const dateMs = new Date(year, month - 1, day).getTime();
    await updateTask({ taskId, patch: { dueDate: dateMs } });
  };

  const handleAddChecklist = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newChecklistText.trim()) return;
    await addChecklistItem({ taskId, text: newChecklistText.trim() });
    setNewChecklistText("");
  };

  const handleToggleTag = async (tagId: Id<"tags">) => {
    const current = task.tagIds || [];
    const updated = current.includes(tagId)
      ? current.filter((id) => id !== tagId)
      : [...current, tagId];
    await updateTask({ taskId, patch: { tagIds: updated } });
  };

  const handleCreateAndAddTag = async () => {
    if (!newTagName.trim()) return;
    const tagId = await createTag({ name: newTagName.trim() });
    await handleToggleTag(tagId);
    setNewTagName("");
    setShowTagInput(false);
  };

  const handleDeleteTask = async () => {
    await removeTask({ taskId });
    onClose();
  };

  const dueDateInputValue = task.dueDate
    ? new Date(task.dueDate).toISOString().slice(0, 10)
    : "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg h-full bg-[#141414] border-l border-border/80 shadow-2xl flex flex-col p-6 overflow-y-auto custom-scrollbar select-none animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60">
          <div className="flex items-center gap-2">
            <button
              onClick={async () => {
                if (isCompleted) {
                  await uncompleteTask({ taskId });
                } else {
                  await completeTask({ taskId });
                }
              }}
              className={cn(
                "w-5 h-5 rounded-[4px] flex items-center justify-center border transition-all cursor-pointer",
                isCompleted
                  ? "bg-primary border-primary text-primary-foreground"
                  : "border-border hover:border-primary"
              )}
            >
              {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </button>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {isCompleted ? "Completed" : "Open Task"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDeleteTask}
              className="text-muted-foreground hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-muted transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-6 pt-4 flex-1">
          {/* Editable Title */}
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleBlur}
              className="w-full bg-transparent text-lg font-bold text-foreground placeholder:text-muted-foreground outline-none border-b border-transparent focus:border-border pb-1"
              placeholder="Task title..."
            />
          </div>

          {/* Core Properties Matrix */}
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-card/40 border border-border/60 text-xs">
            {/* Due Date */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primary" /> Due Date
              </label>
              <input
                type="date"
                value={dueDateInputValue}
                onChange={handleDateChange}
                className="w-full bg-muted/40 border border-border/60 rounded-md px-2 py-1 text-xs text-foreground outline-none cursor-pointer"
              />
            </div>

            {/* Priority */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-amber-400" /> Priority
              </label>
              <select
                value={priority}
                onChange={(e) =>
                  handlePriorityChange(
                    e.target.value as "none" | "low" | "medium" | "high"
                  )
                }
                className="w-full bg-muted/40 border border-border/60 rounded-md px-2 py-1 text-xs text-foreground outline-none cursor-pointer capitalize"
              >
                <option value="none">None</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {/* List */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                <Folder className="w-3.5 h-3.5 text-blue-400" /> List
              </label>
              <select
                value={selectedListId ?? ""}
                onChange={(e) => handleListChange(e.target.value)}
                className="w-full bg-muted/40 border border-border/60 rounded-md px-2 py-1 text-xs text-foreground outline-none cursor-pointer"
              >
                <option value="">Inbox</option>
                {lists.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Recurrence */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-[#FF9E43]" /> Recurrence
              </label>
              <select
                value={recurrenceRule}
                onChange={(e) => handleRecurrenceChange(e.target.value)}
                className="w-full bg-muted/40 border border-border/60 rounded-md px-2 py-1 text-xs text-foreground outline-none cursor-pointer"
              >
                <option value="">Never (One-off)</option>
                <option value="DAILY">Daily</option>
                <option value="WEEKDAYS">Every Weekday</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              Notes & Description
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={handleNotesBlur}
              placeholder="Add details, links, or notes..."
              rows={4}
              className="w-full rounded-xl border border-border/60 bg-card/40 p-3 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 resize-y font-sans"
            />
          </div>

          {/* Checklist / Subtasks */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-foreground">
              <span className="flex items-center gap-1.5">
                <ListTodo className="w-3.5 h-3.5 text-primary" /> Checklist (
                {task.checklistItems.filter((i) => i.done).length}/
                {task.checklistItems.length})
              </span>
            </div>

            <div className="space-y-1.5 pl-2 border-l-2 border-border/60">
              {task.checklistItems.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-card/40 hover:bg-card border border-border/30 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <button
                      onClick={() => toggleChecklistItem({ itemId: item._id })}
                      className={cn(
                        "w-4 h-4 rounded-[3px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                        item.done
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-border hover:border-primary"
                      )}
                    >
                      {item.done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </button>
                    <span
                      className={cn(
                        "truncate text-foreground",
                        item.done && "line-through text-muted-foreground"
                      )}
                    >
                      {item.text}
                    </span>
                  </div>

                  <button
                    onClick={() => removeChecklistItem({ itemId: item._id })}
                    className="text-muted-foreground hover:text-rose-400 p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              <Input
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddChecklist()}
                placeholder="Add checklist item..."
                className="h-8 text-xs rounded-lg"
              />
              <Button
                size="xs"
                onClick={handleAddChecklist}
                className="h-8 px-2.5 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-foreground">
              <span className="flex items-center gap-1.5">
                <TagIcon className="w-3.5 h-3.5 text-blue-400" /> Tags
              </span>
              <button
                onClick={() => setShowTagInput(!showTagInput)}
                className="text-[11px] text-primary hover:underline cursor-pointer"
              >
                + New Tag
              </button>
            </div>

            {showTagInput && (
              <div className="flex items-center gap-1.5 pb-2">
                <Input
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreateAndAddTag()}
                  placeholder="Tag name..."
                  className="h-7 text-xs rounded-md"
                />
                <Button
                  size="xs"
                  onClick={handleCreateAndAddTag}
                  className="h-7 px-2"
                >
                  Add
                </Button>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {allTags.map((tag) => {
                const isSelected = (task.tagIds || []).includes(tag._id);
                return (
                  <button
                    key={tag._id}
                    onClick={() => handleToggleTag(tag._id)}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium border transition-all cursor-pointer flex items-center gap-1",
                      isSelected
                        ? "bg-blue-500/20 text-blue-300 border-blue-500/50 shadow-xs"
                        : "bg-card/40 text-muted-foreground border-border/50 hover:bg-muted"
                    )}
                  >
                    <span>#{tag.name}</span>
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
