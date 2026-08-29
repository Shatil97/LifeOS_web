"use client";

import React, { useState } from "react";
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

export function SubtaskList() {
  const [subtasks, setSubtasks] = useState([
    { id: 1, text: "Draft ER Diagram & Schema", done: true },
    { id: 2, text: "Write Class Hierarchy Specifications", done: false },
  ]);
  const [input, setInput] = useState("");

  const addSubtask = () => {
    if (!input.trim()) return;
    setSubtasks([...subtasks, { id: Date.now(), text: input.trim(), done: false }]);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addSubtask();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold text-foreground">
        <span>Subtasks ({subtasks.filter((s) => s.done).length}/{subtasks.length})</span>
      </div>
      <div className="space-y-1 pl-2 border-l-2 border-border">
        {subtasks.map((st) => (
          <div key={st.id} className="flex items-center justify-between text-xs p-1.5 rounded-md bg-card/40 hover:bg-muted/50">
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setSubtasks(subtasks.map((s) => (s.id === st.id ? { ...s, done: !s.done } : s)))
                }
                className={cn(
                  "w-4 h-4 rounded-[3px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                  st.done
                    ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                    : "border-border hover:border-muted-foreground bg-transparent"
                )}
              >
                {st.done && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
              </button>
              <span className={cn(st.done && "line-through text-muted-foreground")}>{st.text}</span>
            </div>
            <button
              onClick={() => setSubtasks(subtasks.filter((s) => s.id !== st.id))}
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
        <Button size="xs" onClick={addSubtask} className="h-8 px-2.5 rounded-md shrink-0 gap-1">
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

export function TaskDetailPanel({ isOpen = true, onClose }: { isOpen?: boolean; onClose?: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="w-96 border-l border-border bg-card/90 p-5 space-y-6 shrink-0 h-screen overflow-y-auto sticky top-0 custom-scrollbar">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <Badge variant="default" className="rounded-md">CSE327 List</Badge>
        <button onClick={onClose} className="hover:text-foreground text-muted-foreground cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-base font-bold text-foreground">Finish CSE327 lab report tomorrow</h3>
        <p className="text-xs text-muted-foreground">
          Complete Section 3 software architecture diagrams and submit PDF via portal.
        </p>

        <SubtaskList />
        <AttachmentGallery />

        <div className="pt-2 text-xs text-muted-foreground flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-primary" />
          <span>Total focus logged: <strong>1h 45m</strong></span>
        </div>
      </div>
    </div>
  );
}
