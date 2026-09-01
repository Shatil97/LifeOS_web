"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Id } from "@/convex/_generated/dataModel";
import {
  CheckSquare,
  FolderGit2,
  Trash2,
  Edit2,
  ExternalLink,
  Link as LinkIcon,
} from "lucide-react";
import { NoteItemData } from "./types";

export function ConversionBadge({
  type = "task",
  targetTitle = "Prepare report",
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
  projectName = "Life OS Project",
}: {
  projectName?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-card border border-border text-xs font-medium text-neutral-400 hover:text-neutral-200 hover:border-primary/50 transition-all cursor-pointer">
      <LinkIcon className="w-3 h-3 text-primary" />
      <span>{projectName}</span>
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
    <div className="group relative rounded-xl bg-card border border-border hover:border-[var(--border-hover)] transition-all duration-200 p-4 flex flex-col justify-between space-y-3 hover:shadow-xl hover:shadow-black/40 select-none">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {note.tags.map((tag) => (
              <span
                key={tag._id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#202020] text-neutral-300 border border-border"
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
                className="p-1 rounded-md text-muted-foreground hover:text-neutral-200 hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
                title="Edit Note"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(note._id)}
                className="p-1 rounded-md text-muted-foreground hover:text-rose-400 hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
                title="Delete Note"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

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

        <ConversionStatusBadges
          convertedTask={note.convertedTask}
          convertedProject={note.convertedProject}
        />
      </div>

      <div className="pt-3 border-t border-[#222222] flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="text-[10px] font-mono text-muted-foreground">
          {formattedTime || "Just now"}
        </span>

        <div className="flex items-center gap-1.5">
          {!note.convertedToTaskId && onConvertToTask && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => onConvertToTask(note)}
              className="h-6 px-2 text-[11px] rounded-md bg-[#1B1B1B] hover:bg-[var(--card-elevated)] border-border text-neutral-300 hover:text-emerald-400 gap-1 font-medium"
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
              className="h-6 px-2 text-[11px] rounded-md bg-[#1B1B1B] hover:bg-[var(--card-elevated)] border-border text-neutral-300 hover:text-primary gap-1 font-medium"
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
