"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Id, Doc } from "@/convex/_generated/dataModel";
import {
  CheckSquare,
  FolderGit2,
  Trash2,
  Link as LinkIcon,
  Tag as TagIcon,
  Sparkles,
  ExternalLink,
  Plus,
  X,
  Edit2,
  Clock,
  Send,
  CornerDownLeft,
  Calendar,
  Flag,
  ListTodo,
  Layers,
  Search,
  Check,
} from "lucide-react";

export interface NoteItemData {
  _id: Id<"notes">;
  text: string;
  tagIds: Id<"tags">[];
  tags: Doc<"tags">[];
  convertedToTaskId?: Id<"tasks">;
  convertedToProjectId?: Id<"projects">;
  convertedTask?: { _id: Id<"tasks">; title: string; status: string } | null;
  convertedProject?: { _id: Id<"projects">; name: string; status: string } | null;
  _creationTime?: number;
}

export function ConversionBadge({
  type = "task",
  targetTitle = "Prepare CSE327 report",
}: {
  type?: "task" | "project";
  targetTitle?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
      {type === "task" ? <CheckSquare className="w-3 h-3" /> : <FolderGit2 className="w-3 h-3" />}
      <span>Converted to {type === "task" ? "Task" : "Project"}</span>
      <ExternalLink className="w-3 h-3 opacity-70" />
    </div>
  );
}

export function LinkedProjectChip({
  projectName = "Life OS Web Landing",
}: {
  projectName?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#181818] border border-[#2A2A2A] text-xs font-medium text-neutral-400 hover:text-neutral-200 hover:border-primary/50 transition-all cursor-pointer">
      <LinkIcon className="w-3 h-3 text-primary" />
      <span>{projectName}</span>
    </div>
  );
}

export function NoteEditor({
  initialTitle = "Ambient Glow for Web Hero Section",
  initialContent = "Use Tailwind radial gradient background with #FF9E43 light orange hue at 12% opacity to give subtle illumination behind the desktop mockup.",
}: {
  initialTitle?: string;
  initialContent?: string;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);

  return (
    <div className="p-4 rounded-xl bg-[#161616] border border-[#262626] space-y-3">
      <div className="flex items-center justify-between">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title..."
          className="border-none bg-transparent shadow-none text-base font-bold px-0 focus-visible:ring-0 text-white"
        />
        <LinkedProjectChip />
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        placeholder="Type note or markdown..."
        className="w-full bg-[#121212] p-2.5 rounded-md border border-[#2A2A2A] text-xs sm:text-sm text-neutral-200 outline-none resize-none leading-relaxed"
      />
    </div>
  );
}

export function ConversionStatusBadges({
  convertedTask,
  convertedProject,
}: {
  convertedTask?: { _id: Id<"tasks">; title: string; status: string } | null;
  convertedProject?: { _id: Id<"projects">; name: string; status: string } | null;
}) {
  if (!convertedTask && !convertedProject) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      {convertedTask && (
        <Link
          href="/tasks"
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-semibold text-emerald-400 hover:bg-emerald-500/20 transition-colors"
        >
          <CheckSquare className="w-3 h-3" />
          <span className="truncate max-w-[140px]">Task: {convertedTask.title}</span>
          <ExternalLink className="w-2.5 h-2.5 opacity-70" />
        </Link>
      )}

      {convertedProject && (
        <Link
          href={`/projects/${convertedProject._id}`}
          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/10 border border-primary/25 text-[11px] font-semibold text-primary hover:bg-primary/20 transition-colors"
        >
          <FolderGit2 className="w-3 h-3" />
          <span className="truncate max-w-[140px]">Project: {convertedProject.name}</span>
          <ExternalLink className="w-2.5 h-2.5 opacity-70" />
        </Link>
      )}
    </div>
  );
}

export function NoteCard({
  note,
  onEdit,
  onDelete,
  onConvertToTask,
  onConvertToProject,
}: {
  note: NoteItemData;
  onEdit?: (note: NoteItemData) => void;
  onDelete?: (noteId: Id<"notes">) => void;
  onConvertToTask?: (note: NoteItemData) => void;
  onConvertToProject?: (note: NoteItemData) => void;
}) {
  // Format creation time
  const formattedTime = note._creationTime
    ? new Date(note._creationTime).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;

  const lines = note.text.split("\n");
  const title = lines[0] || "Untitled Note";
  const body = lines.slice(1).join("\n").trim();

  return (
    <div className="group relative rounded-xl bg-[#161616] border border-[#262626] hover:border-[#383838] transition-all duration-200 p-4 flex flex-col justify-between space-y-3 hover:shadow-xl hover:shadow-black/40 select-none">
      <div className="space-y-2">
        {/* Top bar: Tags + Delete / Edit actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {note.tags.map((tag) => (
              <span
                key={tag._id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#202020] text-neutral-300 border border-[#2D2D2D]"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: tag.color || "#FF9E43" }}
                />
                {tag.name}
              </span>
            ))}
            {note.tags.length === 0 && (
              <span className="text-[10px] text-neutral-600 font-mono">#quick-note</span>
            )}
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(note)}
                className="p-1 rounded-md text-neutral-500 hover:text-neutral-200 hover:bg-[#252525] transition-colors cursor-pointer"
                title="Edit Note"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(note._id)}
                className="p-1 rounded-md text-neutral-500 hover:text-rose-400 hover:bg-[#252525] transition-colors cursor-pointer"
                title="Delete Note"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Note Content */}
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-neutral-100 tracking-tight leading-snug break-words">
            {title}
          </h4>
          {body && (
            <p className="text-xs text-neutral-400 leading-relaxed line-clamp-4 whitespace-pre-wrap break-words">
              {body}
            </p>
          )}
        </div>

        {/* Converted status badges */}
        <ConversionStatusBadges
          convertedTask={note.convertedTask}
          convertedProject={note.convertedProject}
        />
      </div>

      {/* Action Footer: Date + Convert-to-Task & Convert-to-Project buttons */}
      <div className="pt-3 border-t border-[#222222] flex items-center justify-between gap-2 text-xs text-neutral-500">
        <span className="text-[10px] font-mono text-neutral-500">
          {formattedTime || "Just now"}
        </span>

        <div className="flex items-center gap-1.5">
          {!note.convertedToTaskId && onConvertToTask && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => onConvertToTask(note)}
              className="h-6 px-2 text-[11px] rounded-md bg-[#1B1B1B] hover:bg-[#252525] border-[#2A2A2A] text-neutral-300 hover:text-emerald-400 gap-1 font-medium"
              title="Convert this note into an actionable task"
            >
              <CheckSquare className="w-3 h-3 text-emerald-400" /> Task
            </Button>
          )}

          {!note.convertedToProjectId && onConvertToProject && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => onConvertToProject(note)}
              className="h-6 px-2 text-[11px] rounded-md bg-[#1B1B1B] hover:bg-[#252525] border-[#2A2A2A] text-neutral-300 hover:text-primary gap-1 font-medium"
              title="Convert this idea into a structured project"
            >
              <FolderGit2 className="w-3 h-3 text-primary" /> Project
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function QuickCaptureComposer({
  allTags = [],
  onSubmit,
  placeholder = "Capture an idea, thought, or snippet... (Ctrl+Enter to save)",
  autoFocus = false,
}: {
  allTags?: Doc<"tags">[];
  onSubmit: (text: string, tagIds: Id<"tags">[]) => void;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<Id<"tags">[]>([]);
  const [showTagSelector, setShowTagSelector] = useState(false);

  const handleSave = () => {
    if (!text.trim()) return;
    onSubmit(text.trim(), selectedTagIds);
    setText("");
    setSelectedTagIds([]);
    setShowTagSelector(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSave();
    }
  };

  const toggleTag = (tagId: Id<"tags">) => {
    if (selectedTagIds.includes(tagId)) {
      setSelectedTagIds(selectedTagIds.filter((id) => id !== tagId));
    } else {
      setSelectedTagIds([...selectedTagIds, tagId]);
    }
  };

  return (
    <div className="p-4 rounded-xl bg-[#161616] border border-[#2A2A2A] focus-within:border-primary/50 shadow-lg space-y-3 transition-colors">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={3}
        className="w-full bg-transparent text-xs sm:text-sm text-neutral-200 placeholder:text-neutral-500 outline-none resize-none leading-relaxed"
        autoFocus={autoFocus}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#222222]">
        {/* Selected Tags list & tag trigger */}
        <div className="flex flex-wrap items-center gap-1.5">
          {selectedTagIds.map((id) => {
            const tag = allTags.find((t) => t._id === id);
            if (!tag) return null;
            return (
              <span
                key={tag._id}
                onClick={() => toggleTag(tag._id)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#222222] text-neutral-300 border border-[#303030] cursor-pointer hover:bg-rose-500/15 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                title="Click to remove tag"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: tag.color || "#FF9E43" }}
                />
                {tag.name}
                <X className="w-3 h-3 ml-0.5" />
              </span>
            );
          })}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTagSelector(!showTagSelector)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-neutral-400 hover:text-neutral-200 hover:bg-[#222222] transition-colors cursor-pointer"
            >
              <TagIcon className="w-3.5 h-3.5" />
              <span>Tag</span>
            </button>

            {showTagSelector && (
              <div
                className="absolute left-0 bottom-full mb-1 w-44 rounded-xl bg-[#1E1E1E] border border-[#2D2D2D] p-1.5 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95 max-h-48 overflow-y-auto custom-scrollbar"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Select Tags
                </div>
                {allTags.map((tag) => {
                  const isSelected = selectedTagIds.includes(tag._id);
                  return (
                    <button
                      key={tag._id}
                      type="button"
                      onClick={() => toggleTag(tag._id)}
                      className={cn(
                        "w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer",
                        isSelected ? "bg-primary/20 text-primary" : "hover:bg-neutral-800 text-neutral-300"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: tag.color || "#FF9E43" }}
                        />
                        <span className="truncate">{tag.name}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-primary" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Submit action */}
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block text-[11px] text-neutral-500 font-mono">
            Ctrl+Enter
          </span>
          <Button
            size="xs"
            onClick={handleSave}
            disabled={!text.trim()}
            className="h-7 px-3 rounded-lg text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-1"
          >
            <Send className="w-3 h-3" /> Save Note
          </Button>
        </div>
      </div>
    </div>
  );
}

export function QuickCaptureModal({
  isOpen,
  onClose,
  allTags = [],
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  allTags?: Doc<"tags">[];
  onSubmit: (text: string, tagIds: Id<"tags">[]) => void;
}) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs select-none animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-[#161616] border border-[#2A2A2A] shadow-2xl p-5 space-y-4 animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-2 border-b border-[#252525]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold text-neutral-200">Zero-Chrome Quick Capture (N)</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-200 hover:bg-[#222222] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <QuickCaptureComposer
          allTags={allTags}
          onSubmit={(text, tagIds) => {
            onSubmit(text, tagIds);
            onClose();
          }}
          autoFocus={true}
          placeholder="Capture anything fast... First line becomes the title when converted."
        />
      </div>
    </div>
  );
}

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

          {/* Tags list */}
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
