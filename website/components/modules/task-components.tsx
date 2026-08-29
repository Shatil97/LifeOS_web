"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Check,
  Plus,
  Trash2,
  Paperclip,
  Clock,
  RotateCcw,
  Bell,
  Calendar,
  X,
  FileText,
  ArrowRight,
  CornerDownLeft,
} from "lucide-react";

export function SubtaskList({
  items,
  onToggle,
  onAdd,
  onRemove,
}: {
  items?: { id: string | number; text: string; done: boolean }[];
  onToggle?: (id: string | number) => void;
  onAdd?: (text: string) => void;
  onRemove?: (id: string | number) => void;
}) {
  const [internalSubtasks, setInternalSubtasks] = useState([
    { id: 1, text: "Draft ER Diagram & Schema", done: true },
    { id: 2, text: "Write Class Hierarchy Specifications", done: false },
  ]);
  const [input, setInput] = useState("");

  const subtasks = items ?? internalSubtasks;

  const handleAdd = () => {
    if (!input.trim()) return;
    if (onAdd) {
      onAdd(input.trim());
    } else {
      setInternalSubtasks([
        ...internalSubtasks,
        { id: Date.now(), text: input.trim(), done: false },
      ]);
    }
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold text-foreground">
        <span>
          Subtasks ({subtasks.filter((s) => s.done).length}/{subtasks.length})
        </span>
      </div>
      <div className="space-y-1 pl-2 border-l-2 border-border">
        {subtasks.map((st) => (
          <div
            key={st.id}
            className="flex items-center justify-between text-xs p-1.5 rounded-md bg-card/40 hover:bg-muted/50"
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  if (onToggle) onToggle(st.id);
                  else {
                    setInternalSubtasks(
                      internalSubtasks.map((s) =>
                        s.id === st.id ? { ...s, done: !s.done } : s
                      )
                    );
                  }
                }}
                className={cn(
                  "w-4 h-4 rounded-[3px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                  st.done
                    ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                    : "border-border hover:border-muted-foreground bg-transparent"
                )}
              >
                {st.done && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
              </button>
              <span
                className={cn(
                  "truncate",
                  st.done && "line-through text-muted-foreground"
                )}
              >
                {st.text}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onRemove) onRemove(st.id);
                else {
                  setInternalSubtasks(
                    internalSubtasks.filter((s) => s.id !== st.id)
                  );
                }
              }}
              className="text-muted-foreground hover:text-destructive cursor-pointer p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {/* Subtask Add Bar with Arrow Icon Button */}
      <div className="flex items-center gap-1.5 pt-1">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add subtask..."
          className="h-8 text-xs rounded-md"
        />
        <Button
          size="xs"
          onClick={handleAdd}
          className="h-8 px-2.5 rounded-md shrink-0 gap-1"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}

export function AttachmentGallery() {
  return (
    <div className="space-y-2">
      <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
        <Paperclip className="w-3.5 h-3.5 text-primary" /> Attachments (2)
      </span>
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2.5 rounded-lg bg-card border border-border flex items-center gap-2.5 text-xs">
          <FileText className="w-6 h-6 text-primary shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold truncate">Lab_Spec.pdf</p>
            <p className="text-[10px] text-muted-foreground">1.2 MB</p>
          </div>
        </div>
        <div className="p-2.5 rounded-lg bg-card border border-border flex items-center gap-2.5 text-xs">
          <FileText className="w-6 h-6 text-primary shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold truncate">Diagram.png</p>
            <p className="text-[10px] text-muted-foreground">450 KB</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TaskDetailPanel({
  isOpen = true,
  onClose,
  title = "Finish CSE327 lab report tomorrow",
  notes = "Complete Section 3 software architecture diagrams and submit PDF via portal.",
  listName = "CSE327 List",
  subtasks,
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
  listName?: string;
  subtasks?: { id: string | number; text: string; done: boolean }[];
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

  if (title !== prevTitle) {
    setPrevTitle(title);
    setEditTitle(title);
  }
  if (notes !== prevNotes) {
    setPrevNotes(notes);
    setEditNotes(notes);
  }

  if (!isOpen) return null;

  return (
    <div className="w-96 border-l border-border bg-card/90 p-5 space-y-6 shrink-0 h-screen overflow-y-auto sticky top-0 custom-scrollbar select-none">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <Badge variant="default" className="rounded-md">
          {listName}
        </Badge>
        <div className="flex items-center gap-2">
          {onDeleteTask && (
            <button
              onClick={onDeleteTask}
              className="hover:text-rose-400 text-muted-foreground cursor-pointer p-1 rounded hover:bg-rose-500/10 transition-colors"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="hover:text-foreground text-muted-foreground cursor-pointer p-1 rounded hover:bg-muted"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {onTitleChange ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={() => onTitleChange(editTitle)}
            className="w-full bg-transparent text-base font-bold text-foreground outline-none border-b border-transparent focus:border-border pb-1"
          />
        ) : (
          <h3 className="text-base font-bold text-foreground">{title}</h3>
        )}

        {onNotesChange ? (
          <textarea
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            onBlur={() => onNotesChange(editNotes)}
            placeholder="Add details, links, or notes..."
            rows={3}
            className="w-full rounded-lg border border-border/60 bg-muted/30 p-2 text-xs text-muted-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 resize-y font-sans"
          />
        ) : (
          <p className="text-xs text-muted-foreground">{notes}</p>
        )}

        <SubtaskList
          items={subtasks}
          onToggle={onToggleSubtask}
          onAdd={onAddSubtask}
          onRemove={onRemoveSubtask}
        />

        <AttachmentGallery />

        <div className="pt-2 text-xs text-muted-foreground flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-primary" />
          <span>
            Total focus logged: <strong>1h 45m</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
