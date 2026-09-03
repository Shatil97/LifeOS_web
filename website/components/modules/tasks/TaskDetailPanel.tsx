"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  Check,
  Calendar,
  X,
  Flag,
  ListChecks,
  MessageSquare,
  Inbox,
  Type,
  FolderGit2,
  Trash2,
  Tag as TagIcon,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  TaskDatePickerDialog,
  TaskOptionsMenuPopover,
} from "@/components/shared/inputs";
import { SubtaskList, SubtaskItem } from "./SubtaskList";

export function TaskDetailPanel({
  isOpen = true,
  onClose,
  title = "",
  notes = "",
  dueDate,
  priority = "none",
  listName = "Inbox",
  listId,
  onListChange,
  tagIds = [],
  onToggleTag,
  onCreateTag,
  projectName,
  projectId,
  projectsList,
  onProjectChange,
  completed = false,
  subtasks = [],
  onToggleComplete,
  onDueDateChange,
  onDateAndTimeChange,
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
  listId?: string;
  onListChange?: (listId?: string) => void;
  tagIds?: string[];
  onToggleTag?: (tagId: string) => void;
  onCreateTag?: (tagName: string) => void;
  projectName?: string;
  projectId?: string;
  projectsList?: { id: string; name: string }[];
  onProjectChange?: (projectId?: string) => void;
  completed?: boolean;
  subtasks?: SubtaskItem[];
  onToggleComplete?: () => void;
  onDueDateChange?: (dateTimestamp?: number) => void;
  onDateAndTimeChange?: (data: {
    dueDate?: number;
    dueTime?: string;
    allDay?: boolean;
    durationEstimateMin?: number;
    recurrenceRule?: string;
  }) => void;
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
  const [showProjectPicker, setShowProjectPicker] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(subtasks.length > 0);

  const [showListPicker, setShowListPicker] = useState(false);
  const [showTagsPopover, setShowTagsPopover] = useState(false);
  const dbTags = useQuery(api.tags.list) || [];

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

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose?.();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div
      ref={containerRef}
      className="w-96 border-l border-border bg-card text-foreground flex flex-col shrink-0 h-screen overflow-hidden select-none animate-in slide-in-from-right duration-200"
    >
      {/* 1. Top Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-2 shrink-0 bg-card">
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
                  : "text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]"
              )}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>{formattedDueDate || "Due Date"}</span>
            </button>

            {showDatePicker && (
              <div className="absolute left-0 top-full mt-2 z-50">
                <TaskDatePickerDialog
                  onApply={(data) => {
                    const dueTs = data.timestamp || Date.now();
                    const dueTimeStr = data.time;
                    const durationMins = data.durationMin;
                    const repeatRule = data.repeat && data.repeat !== "None" ? data.repeat : undefined;

                    onDateAndTimeChange?.({
                      dueDate: dueTs,
                      dueTime: dueTimeStr,
                      allDay: dueTimeStr ? false : true,
                      durationEstimateMin: durationMins,
                      recurrenceRule: repeatRule,
                    });
                    onDueDateChange?.(dueTs);
                    setShowDatePicker(false);
                  }}
                  onClear={() => {
                    onDueDateChange?.(undefined);
                    onDateAndTimeChange?.({
                      dueDate: undefined,
                      dueTime: undefined,
                      allDay: true,
                      durationEstimateMin: undefined,
                      recurrenceRule: undefined,
                    });
                    setShowDatePicker(false);
                  }}
                  onClose={() => setShowDatePicker(false)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1">
          {/* Priority Menu Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPriorityMenu(!showPriorityMenu)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
              title="Set Priority & Options"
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
                  currentListId={listId}
                  tagIds={tagIds}
                  onSelectPriority={(p) => {
                    onPriorityChange?.(p);
                  }}
                  onSelectList={(lId) => {
                    onListChange?.(lId);
                  }}
                  onToggleTag={onToggleTag}
                  onCreateTag={onCreateTag}
                  onClose={() => setShowPriorityMenu(false)}
                />
              </div>
            )}
          </div>

          {/* Delete Icon */}
          {onDeleteTask && (
            <button
              type="button"
              onClick={onDeleteTask}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          {/* Close Panel Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
            title="Close Panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Middle Body */}
      <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-4">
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
              showSubtasks
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-white hover:bg-[var(--card-elevated)]"
            )}
            title={showSubtasks ? "Hide Subtasks" : "Show Subtasks"}
          >
            <ListChecks className="w-4 h-4" />
          </button>
        </div>

        {/* Attached Tags Bar */}
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5 pb-1">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTagsPopover(!showTagsPopover)}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-neutral-400 hover:text-white bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer"
            >
              <TagIcon className="w-3 h-3 text-amber-400" />
              <span>{tagIds.length > 0 ? `${tagIds.length} Tags` : "+ Add Tag"}</span>
            </button>

            {showTagsPopover && (
              <div className="absolute left-0 top-full mt-1.5 z-50">
                <TaskOptionsMenuPopover
                  priority={priority}
                  currentListId={listId}
                  tagIds={tagIds}
                  onSelectPriority={onPriorityChange}
                  onSelectList={onListChange}
                  onToggleTag={onToggleTag}
                  onCreateTag={onCreateTag}
                  onClose={() => setShowTagsPopover(false)}
                />
              </div>
            )}
          </div>

          {tagIds.map((tId) => {
            const tag = dbTags.find((t: any) => t._id === tId);
            if (!tag) return null;
            return (
              <span
                key={tId}
                className="px-2 py-0.5 rounded-md text-[11px] font-medium border flex items-center gap-1.5 shrink-0"
                style={{
                  backgroundColor: `${tag.color || "#3B82F6"}20`,
                  color: tag.color || "#3B82F6",
                  borderColor: `${tag.color || "#3B82F6"}40`,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: tag.color || "#3B82F6" }}
                />
                <span>{tag.name}</span>
                <button
                  type="button"
                  onClick={() => onToggleTag?.(tId)}
                  className="hover:opacity-75 text-neutral-400 hover:text-white ml-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>

        <textarea
          value={editNotes}
          onChange={(e) => setEditNotes(e.target.value)}
          onBlur={() => onNotesChange?.(editNotes)}
          placeholder="Description"
          rows={6}
          className="w-full bg-transparent text-xs sm:text-sm text-neutral-300 placeholder:text-neutral-600 outline-none resize-none leading-relaxed"
        />

        {showSubtasks && (
          <div className="pt-3 border-t border-border animate-in fade-in duration-150">
            <SubtaskList
              items={subtasks}
              onToggle={onToggleSubtask}
              onAdd={onAddSubtask}
              onRemove={onRemoveSubtask}
            />
          </div>
        )}
      </div>

      {/* 3. Bottom Footer */}
      <div className="px-4 py-3 border-t border-border flex flex-col gap-2 shrink-0 bg-card text-xs text-neutral-400">
        <div className="flex items-center justify-between gap-2">
          {/* Interactive List Switcher Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowListPicker(!showListPicker)}
              className="flex items-center gap-1.5 text-neutral-300 hover:text-white font-medium px-2 py-1 rounded-md hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
              title="Change Task List"
            >
              <Inbox className="w-3.5 h-3.5 text-neutral-400" />
              <span>{listName}</span>
            </button>

            {showListPicker && (
              <div className="absolute left-0 bottom-full mb-1 z-50">
                <TaskOptionsMenuPopover
                  priority={priority}
                  currentListId={listId}
                  tagIds={tagIds}
                  onSelectList={(lId) => {
                    onListChange?.(lId);
                    setShowListPicker(false);
                  }}
                  onToggleTag={onToggleTag}
                  onCreateTag={onCreateTag}
                  onClose={() => setShowListPicker(false)}
                />
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProjectPicker(!showProjectPicker)}
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer",
                projectName
                  ? "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
                  : "text-muted-foreground hover:text-neutral-300 hover:bg-[var(--card-elevated)]"
              )}
            >
              <FolderGit2 className="w-3 h-3" />
              <span>{projectName || "Assign Project"}</span>
            </button>

            {showProjectPicker && projectsList && (
              <div
                className="absolute right-0 bottom-full mb-1 w-44 rounded-xl bg-[var(--card-elevated)] border border-border p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95 max-h-40 overflow-y-auto custom-scrollbar"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    onProjectChange?.(undefined);
                    setShowProjectPicker(false);
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] text-neutral-400 hover:text-neutral-200 cursor-pointer"
                >
                  No Project
                </button>
                {projectsList.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onProjectChange?.(p.id);
                      setShowProjectPicker(false);
                    }}
                    className={cn(
                      "w-full text-left px-2 py-1.5 rounded-lg transition-colors cursor-pointer truncate",
                      projectId === p.id
                        ? "bg-primary/20 text-primary font-semibold"
                        : "hover:bg-[var(--card-elevated)] text-neutral-300"
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-[#222222]">
          <div className="flex items-center gap-2">
            <button
              className="p-1 hover:text-white transition-colors cursor-pointer"
              title="Formatting"
            >
              <Type className="w-3.5 h-3.5" />
            </button>
            <button
              className="p-1 hover:text-white transition-colors cursor-pointer"
              title="Comments"
            >
              <MessageSquare className="w-3.5 h-3.5" />
            </button>
          </div>

          {onDeleteTask && (
            <button
              type="button"
              onClick={onDeleteTask}
              className="p-1 text-muted-foreground hover:text-rose-400 transition-colors cursor-pointer"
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
