"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Check,
  Plus,
  Trash2,
  Calendar,
  X,
  Flag,
  ListChecks,
  MessageSquare,
  MoreHorizontal,
  Inbox,
  Type,
  ArrowRight,
  FolderGit2,
} from "lucide-react";
import {
  TaskDatePickerDialog,
  TaskOptionsMenuPopover,
} from "@/components/shared/inputs";

export function SubtaskList({
  items = [],
  onToggle,
  onAdd,
  onRemove,
}: {
  items?: { id: string | number; text: string; done: boolean }[];
  onToggle?: (id: string | number) => void;
  onAdd?: (text: string) => void;
  onRemove?: (id: string | number) => void;
}) {
  const [input, setInput] = useState("");

  const handleAdd = () => {
    if (!input.trim()) return;
    onAdd?.(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="space-y-2 select-none">
      <div className="flex items-center justify-between text-xs font-semibold text-neutral-400">
        <span>
          Subtasks ({items.filter((s) => s.done).length}/{items.length})
        </span>
      </div>

      {items.length > 0 && (
        <div className="space-y-0.5 pl-2 border-l border-[#2D2D2D]">
          {items.map((st) => (
            <div
              key={st.id}
              className="flex items-center justify-between text-xs py-1 px-1.5 rounded-md bg-transparent hover:bg-neutral-800/40 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onToggle?.(st.id)}
                  className={cn(
                    "w-4 h-4 rounded-[3px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                    st.done
                      ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                      : "border-[#3E3E3E] hover:border-primary bg-transparent"
                  )}
                >
                  {st.done && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                </button>
                <span
                  className={cn(
                    "truncate text-neutral-300 text-xs",
                    st.done && "line-through text-neutral-500"
                  )}
                >
                  {st.text}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onRemove?.(st.id)}
                className="text-neutral-500 hover:text-rose-400 cursor-pointer p-0.5 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Subtask Add Bar */}
      <div className="flex items-center gap-1.5 pt-1">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add subtask..."
          className="h-8 text-xs bg-[#1A1A1A] border-[#2D2D2D] text-neutral-200 placeholder:text-neutral-500 rounded-md"
        />
        <Button
          size="xs"
          onClick={handleAdd}
          className="h-8 px-2.5 rounded-md shrink-0 gap-1 bg-[#282828] hover:bg-[#333333] text-white"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

export function TaskDetailPanel({
  isOpen = true,
  onClose,
  title = "",
  notes = "",
  dueDate,
  priority = "none",
  listName = "Inbox",
  projectName,
  projectId,
  projectsList,
  onProjectChange,
  completed = false,
  subtasks = [],
  onToggleComplete,
  onDueDateChange,
  onPriorityChange,
  onToggleSubtask,
  onAddSubtask,
  onRemoveSubtask,
  onTitleChange,
  onNotesChange,
  onDeleteTask,
}: {
  isOpen?: boolean;
  onClose?: () => void;
  title?: string;
  notes?: string;
  dueDate?: number;
  priority?: "high" | "medium" | "low" | "none";
  listName?: string;
  projectName?: string;
  projectId?: string;
  projectsList?: { id: string; name: string }[];
  onProjectChange?: (projectId?: string) => void;
  completed?: boolean;
  subtasks?: { id: string | number; text: string; done: boolean }[];
  onToggleComplete?: () => void;
  onDueDateChange?: (dateTimestamp?: number) => void;
  onPriorityChange?: (priority: "high" | "medium" | "low" | "none") => void;
  onToggleSubtask?: (id: string | number) => void;
  onAddSubtask?: (text: string) => void;
  onRemoveSubtask?: (id: string | number) => void;
  onTitleChange?: (newTitle: string) => void;
  onNotesChange?: (newNotes: string) => void;
  onDeleteTask?: () => void;
}) {
  const [editTitle, setEditTitle] = useState(title);
  const [editNotes, setEditNotes] = useState(notes);
  const [prevTitle, setPrevTitle] = useState(title);
  const [prevNotes, setPrevNotes] = useState(notes);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showPriorityMenu, setShowPriorityMenu] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showProjectPicker, setShowProjectPicker] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(subtasks.length > 0);

  if (title !== prevTitle) {
    setPrevTitle(title);
    setEditTitle(title);
  }
  if (notes !== prevNotes) {
    setPrevNotes(notes);
    setEditNotes(notes);
  }

  if (!isOpen) return null;

  const priorityColors = {
    high: "text-rose-500 border-rose-500",
    medium: "text-amber-500 border-amber-500",
    low: "text-blue-500 border-blue-500",
    none: "text-neutral-400 border-[#3E3E3E]",
  };

  const formattedDueDate = dueDate
    ? new Date(dueDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <div className="w-96 border-l border-[#252525] bg-[#141414] text-foreground flex flex-col shrink-0 h-screen overflow-hidden select-none animate-in slide-in-from-right duration-200">
      {/* 1. Top Header (Square Checkbox | Due Date ... Priority Flag, Delete Icon, Close) */}
      <div className="px-4 py-3 border-b border-[#252525] flex items-center justify-between gap-2 shrink-0 bg-[#171717]">
        <div className="flex items-center gap-2.5">
          {/* Square Priority-Colored Checkbox */}
          <button
            type="button"
            onClick={onToggleComplete}
            className={cn(
              "w-4.5 h-4.5 rounded-[4px] border-2 flex items-center justify-center transition-all shrink-0 cursor-pointer",
              completed
                ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                : priorityColors[priority] || priorityColors.none
            )}
            title={completed ? "Mark Incomplete" : "Mark Complete"}
          >
            {completed && <Check className="w-3 h-3 stroke-[3]" />}
          </button>

          <span className="text-[#333333] font-mono">|</span>

          {/* Date Picker Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowDatePicker(!showDatePicker)}
              className={cn(
                "flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-all cursor-pointer",
                formattedDueDate
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-neutral-400 hover:text-white hover:bg-[#252525]"
              )}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{formattedDueDate || "Due Date"}</span>
            </button>

            {showDatePicker && (
              <div className="absolute left-0 top-full mt-2 z-50">
                <TaskDatePickerDialog
                  onApply={(data) => {
                    onDueDateChange?.(Date.now());
                    setShowDatePicker(false);
                  }}
                  onClear={() => {
                    onDueDateChange?.(undefined);
                    setShowDatePicker(false);
                  }}
                  onClose={() => setShowDatePicker(false)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Action Icons: Priority Flag, Delete Icon, Close Panel */}
        <div className="flex items-center gap-1">
          {/* Priority Menu Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPriorityMenu(!showPriorityMenu)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#252525] transition-colors cursor-pointer"
              title="Set Priority"
            >
              <Flag
                className={cn(
                  "w-4 h-4",
                  priority === "high"
                    ? "text-rose-500 fill-rose-500"
                    : priority === "medium"
                    ? "text-amber-500 fill-amber-500"
                    : priority === "low"
                    ? "text-blue-500 fill-blue-500"
                    : "text-neutral-400"
                )}
              />
            </button>

            {showPriorityMenu && (
              <div className="absolute right-0 top-full mt-2 z-50">
                <TaskOptionsMenuPopover
                  priority={priority}
                  onSelectPriority={(p) => {
                    onPriorityChange?.(p);
                    setShowPriorityMenu(false);
                  }}
                  onClose={() => setShowPriorityMenu(false)}
                />
              </div>
            )}
          </div>

          {/* Direct Delete Icon in Header */}
          {onDeleteTask && (
            <button
              type="button"
              onClick={onDeleteTask}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-[#252525] transition-colors cursor-pointer"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          {/* Close Panel Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#252525] transition-colors cursor-pointer"
            title="Close Panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Middle Body: Title & Clean Description Text Area */}
      <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-4">
        {/* Title Input with Subtasks Checklist Toggle Button */}
        <div className="flex items-start justify-between gap-2">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={() => onTitleChange?.(editTitle)}
            placeholder="Task name"
            className="w-full bg-transparent text-lg font-bold text-white outline-none placeholder:text-neutral-600 tracking-tight"
          />
          <button
            type="button"
            onClick={() => setShowSubtasks(!showSubtasks)}
            className={cn(
              "p-1 rounded transition-colors cursor-pointer",
              showSubtasks ? "text-primary bg-primary/10" : "text-neutral-500 hover:text-white hover:bg-[#252525]"
            )}
            title={showSubtasks ? "Hide Subtasks" : "Show Subtasks"}
          >
            <ListChecks className="w-4 h-4" />
          </button>
        </div>

        {/* Large Clean Note / Description Area */}
        <textarea
          value={editNotes}
          onChange={(e) => setEditNotes(e.target.value)}
          onBlur={() => onNotesChange?.(editNotes)}
          placeholder="Description"
          rows={6}
          className="w-full bg-transparent text-xs sm:text-sm text-neutral-300 placeholder:text-neutral-600 outline-none resize-none leading-relaxed"
        />

        {/* Subtask Checklist (Visible when showSubtasks is true) */}
        {showSubtasks && (
          <div className="pt-3 border-t border-[#252525] animate-in fade-in duration-150">
            <SubtaskList
              items={subtasks}
              onToggle={onToggleSubtask}
              onAdd={onAddSubtask}
              onRemove={onRemoveSubtask}
            />
          </div>
        )}
      </div>

      {/* 3. Bottom Footer matching reference screenshot */}
      <div className="px-4 py-3 border-t border-[#252525] flex flex-col gap-2 shrink-0 bg-[#171717] text-xs text-neutral-400">
        <div className="flex items-center justify-between gap-2">
          {/* Left: List Assignment Chip */}
          <div className="flex items-center gap-1.5 text-neutral-300 font-medium">
            <Inbox className="w-3.5 h-3.5 text-neutral-400" />
            <span>{listName}</span>
          </div>

          {/* Project Link Chip */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProjectPicker(!showProjectPicker)}
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer",
                projectName
                  ? "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
                  : "text-neutral-500 hover:text-neutral-300 hover:bg-[#252525]"
              )}
            >
              <FolderGit2 className="w-3 h-3" />
              <span>{projectName || "Assign Project"}</span>
            </button>

            {showProjectPicker && projectsList && (
              <div
                className="absolute right-0 bottom-full mb-1 w-44 rounded-xl bg-[#1E1E1E] border border-[#2D2D2D] p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95 max-h-40 overflow-y-auto custom-scrollbar"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    onProjectChange?.(undefined);
                    setShowProjectPicker(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 cursor-pointer"
                >
                  No Project
                </button>
                {projectsList.map((p: { id: string; name: string }) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onProjectChange?.(p.id);
                      setShowProjectPicker(false);
                    }}
                    className={cn(
                      "w-full text-left px-2 py-1.5 rounded-lg transition-colors cursor-pointer truncate",
                      projectId === p.id ? "bg-primary/20 text-primary font-semibold" : "hover:bg-neutral-800 text-neutral-300"
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Format, Comments, and Direct Delete Action */}
        <div className="flex items-center justify-between pt-1 border-t border-[#222222]">
          <div className="flex items-center gap-2">
            <button className="p-1 hover:text-white transition-colors cursor-pointer" title="Formatting">
              <Type className="w-3.5 h-3.5" />
            </button>
            <button className="p-1 hover:text-white transition-colors cursor-pointer" title="Comments">
              <MessageSquare className="w-3.5 h-3.5" />
            </button>
          </div>

          {onDeleteTask && (
            <button
              type="button"
              onClick={onDeleteTask}
              className="p-1 text-neutral-500 hover:text-rose-400 transition-colors cursor-pointer"
              title="Delete Task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function AttachmentGallery() {
  return null;
}
