"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Id, Doc } from "@/convex/_generated/dataModel";
import {
  CheckSquare,
  FolderGit2,
  Edit2,
  X,
  Check,
} from "lucide-react";
import { NoteItemData } from "./types";

export function NoteConvertTaskModal({
  isOpen,
  onClose,
  note,
  projects = [],
  lists = [],
  onConvert,
}: {
  isOpen: boolean;
  onClose: () => void;
  note: NoteItemData | null;
  projects?: Doc<"projects">[];
  lists?: Doc<"lists">[];
  onConvert: (data: {
    noteId: Id<"notes">;
    customTitle: string;
    projectId?: Id<"projects">;
    listId?: Id<"lists">;
    priority: "none" | "low" | "medium" | "high";
    dueDate?: number;
  }) => void;
}) {
  const [customTitle, setCustomTitle] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [selectedListId, setSelectedListId] = useState<string>("");
  const [priority, setPriority] = useState<"none" | "low" | "medium" | "high">("none");
  const [dueDateStr, setDueDateStr] = useState<string>("");

  useEffect(() => {
    if (isOpen && note) {
      const lines = note.text.split("\n");
      setCustomTitle(lines[0] || "");
      setSelectedProjectId("");
      setSelectedListId("");
      setPriority("none");
      setDueDateStr("");
    }
  }, [isOpen, note]);

  if (!isOpen || !note) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConvert({
      noteId: note._id,
      customTitle: customTitle.trim() || "Untitled Task",
      projectId: selectedProjectId ? (selectedProjectId as Id<"projects">) : undefined,
      listId: selectedListId ? (selectedListId as Id<"lists">) : undefined,
      priority,
      dueDate: dueDateStr ? new Date(dueDateStr).getTime() : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs select-none animate-in fade-in">
      <div className="w-full max-w-md rounded-2xl bg-[#161616] border border-[#2A2A2A] shadow-2xl p-6 space-y-4 animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[#252525] pb-3">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-neutral-100">Convert Note to Task</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-200 hover:bg-[#222222] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Task Title *</label>
            <Input
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Assign to Project</label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full bg-[#121212] border border-[#2A2A2A] text-neutral-200 rounded-lg text-xs p-2 outline-none cursor-pointer"
              >
                <option value="">No Project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Assign to List</label>
              <select
                value={selectedListId}
                onChange={(e) => setSelectedListId(e.target.value)}
                className="w-full bg-[#121212] border border-[#2A2A2A] text-neutral-200 rounded-lg text-xs p-2 outline-none cursor-pointer"
              >
                <option value="">Inbox</option>
                {lists.map((l) => (
                  <option key={l._id} value={l._id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Priority</label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as "none" | "low" | "medium" | "high")
                }
                className="w-full bg-[#121212] border border-[#2A2A2A] text-neutral-200 rounded-lg text-xs p-2 outline-none cursor-pointer"
              >
                <option value="none">None</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Due Date</label>
              <Input
                type="date"
                value={dueDateStr}
                onChange={(e) => setDueDateStr(e.target.value)}
                className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#252525]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-lg text-xs bg-transparent border-[#2A2A2A] text-neutral-300 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-lg text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-4"
            >
              Create Task
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NoteConvertProjectModal({
  isOpen,
  onClose,
  note,
  onConvert,
}: {
  isOpen: boolean;
  onClose: () => void;
  note: NoteItemData | null;
  onConvert: (data: {
    noteId: Id<"notes">;
    customName: string;
    status: "idea" | "planning" | "active" | "paused" | "shipped" | "archived";
    targetDate?: number;
  }) => void;
}) {
  const [customName, setCustomName] = useState("");
  const [status, setStatus] = useState<
    "idea" | "planning" | "active" | "paused" | "shipped" | "archived"
  >("planning");
  const [targetDateStr, setTargetDateStr] = useState<string>("");

  useEffect(() => {
    if (isOpen && note) {
      const lines = note.text.split("\n");
      setCustomName(lines[0] || "");
      setStatus("planning");
      setTargetDateStr("");
    }
  }, [isOpen, note]);

  if (!isOpen || !note) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConvert({
      noteId: note._id,
      customName: customName.trim() || "Untitled Project",
      status,
      targetDate: targetDateStr ? new Date(targetDateStr).getTime() : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs select-none animate-in fade-in">
      <div className="w-full max-w-md rounded-2xl bg-[#161616] border border-[#2A2A2A] shadow-2xl p-6 space-y-4 animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[#252525] pb-3">
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-neutral-100">Convert Note to Project</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-200 hover:bg-[#222222] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Project Name *</label>
            <Input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Initial Status</label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as "idea" | "planning" | "active" | "paused" | "shipped" | "archived"
                  )
                }
                className="w-full bg-[#121212] border border-[#2A2A2A] text-neutral-200 rounded-lg text-xs p-2 outline-none cursor-pointer"
              >
                <option value="idea">Idea</option>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Target Launch Date</label>
              <Input
                type="date"
                value={targetDateStr}
                onChange={(e) => setTargetDateStr(e.target.value)}
                className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#252525]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-lg text-xs bg-transparent border-[#2A2A2A] text-neutral-300 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-lg text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-4"
            >
              Create Project
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NoteEditorModal({
  isOpen,
  onClose,
  note,
  allTags = [],
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  note: NoteItemData | null;
  allTags?: Doc<"tags">[];
  onSubmit: (noteId: Id<"notes">, text: string, tagIds: Id<"tags">[]) => void;
}) {
  const [text, setText] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<Id<"tags">[]>([]);

  useEffect(() => {
    if (isOpen && note) {
      setText(note.text);
      setSelectedTagIds(note.tagIds);
    }
  }, [isOpen, note]);

  if (!isOpen || !note) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSubmit(note._id, text.trim(), selectedTagIds);
    onClose();
  };

  const toggleTag = (tagId: Id<"tags">) => {
    if (selectedTagIds.includes(tagId)) {
      setSelectedTagIds(selectedTagIds.filter((id) => id !== tagId));
    } else {
      setSelectedTagIds([...selectedTagIds, tagId]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs select-none animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-[#161616] border border-[#2A2A2A] shadow-2xl p-6 space-y-4 animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[#252525] pb-3">
          <div className="flex items-center gap-2">
            <Edit2 className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-neutral-100">Edit Note</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-200 hover:bg-[#222222] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            placeholder="Edit note text..."
            className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg p-3 text-xs sm:text-sm text-neutral-200 placeholder:text-neutral-500 outline-none resize-none focus:border-primary/60 leading-relaxed"
            required
            autoFocus
          />

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Tags</label>
            <div className="flex flex-wrap gap-1.5 p-2 rounded-lg bg-[#121212] border border-[#2A2A2A]">
              {allTags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag._id);
                return (
                  <button
                    key={tag._id}
                    type="button"
                    onClick={() => toggleTag(tag._id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer",
                      isSelected
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "bg-[#1E1E1E] text-neutral-400 hover:text-neutral-200 hover:bg-[#262626]"
                    )}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: tag.color || "#FF9E43" }}
                    />
                    <span>{tag.name}</span>
                    {isSelected && <Check className="w-3 h-3 ml-0.5 text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#252525]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-lg text-xs bg-transparent border-[#2A2A2A] text-neutral-300 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-lg text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-4"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
