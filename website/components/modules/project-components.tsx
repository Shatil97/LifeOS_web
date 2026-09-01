"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Id } from "@/convex/_generated/dataModel";
import {
  Check,
  Calendar,
  Plus,
  Clock,
  Flag,
  MoreHorizontal,
  FolderGit2,
  Trash2,
  Edit2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Circle,
  AlertTriangle,
  PlayCircle,
  PauseCircle,
  Rocket,
  Archive,
  Lightbulb,
  ListTodo,
  ExternalLink,
  ChevronRight,
  X,
} from "lucide-react";

export type ProjectStatus = "idea" | "planning" | "active" | "paused" | "shipped" | "archived";

export interface ProjectItemData {
  _id: Id<"projects">;
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: number;
  targetDate?: number;
  milestonesCount?: number;
  completedMilestonesCount?: number;
  tasksCount?: number;
  completedTasksCount?: number;
  progress?: number;
  daysLeft?: number | null;
  isOverdue?: boolean;
  _creationTime?: number;
}

export interface MilestoneItemData {
  _id: Id<"milestones">;
  projectId: Id<"projects">;
  title: string;
  dueDate?: number;
  done: boolean;
  order: number;
}

export const PROJECT_STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; bg: string; text: string; border: string; icon: React.ComponentType<{ className?: string }> }
> = {
  idea: {
    label: "Idea",
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "border-purple-500/25",
    icon: Lightbulb,
  },
  planning: {
    label: "Planning",
    bg: "bg-sky-500/10",
    text: "text-sky-400",
    border: "border-sky-500/25",
    icon: Calendar,
  },
  active: {
    label: "Active",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/25",
    icon: PlayCircle,
  },
  paused: {
    label: "Paused",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/25",
    icon: PauseCircle,
  },
  shipped: {
    label: "Shipped",
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/25",
    icon: Rocket,
  },
  archived: {
    label: "Archived",
    bg: "bg-neutral-500/10",
    text: "text-neutral-400",
    border: "border-neutral-500/25",
    icon: Archive,
  },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const config = PROJECT_STATUS_CONFIG[status] || PROJECT_STATUS_CONFIG.planning;
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0 transition-colors",
        config.bg,
        config.text,
        config.border
      )}
    >
      <Icon className="w-3 h-3" />
      <span>{config.label}</span>
    </span>
  );
}

export function ProjectStatusSelector({
  value = "planning",
  onChange,
  className,
}: {
  value?: string;
  onChange?: (val: ProjectStatus) => void;
  className?: string;
}) {
  const statuses: ProjectStatus[] = ["idea", "planning", "active", "paused", "shipped", "archived"];
  const normalizedValue = (value?.toLowerCase() || "planning") as ProjectStatus;

  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">Project Status</label>
      <div className="flex flex-wrap gap-1 p-1 bg-[#141414] rounded-lg border border-[#262626]">
        {statuses.map((status) => {
          const config = PROJECT_STATUS_CONFIG[status];
          const Icon = config.icon;
          const isSelected = normalizedValue === status;

          return (
            <button
              key={status}
              type="button"
              onClick={() => onChange?.(status)}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                isSelected
                  ? cn(config.bg, config.text, "border shadow-xs", config.border)
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-[#1E1E1E]"
              )}
            >
              <Icon className="w-3 h-3" />
              <span>{config.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProjectDateRange({
  startDate = "Aug 15, 2026",
  targetDate = "Sep 30, 2026",
}: {
  startDate?: string;
  targetDate?: string;
}) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-[#161616] border border-[#262626] text-xs text-neutral-400">
      <Calendar className="w-4 h-4 text-primary shrink-0" />
      <div className="flex items-center gap-2">
        <span>
          Start: <strong className="text-neutral-200 font-medium">{startDate}</strong>
        </span>
        <span>→</span>
        <span>
          Target: <strong className="text-primary font-semibold">{targetDate}</strong>
        </span>
      </div>
    </div>
  );
}

export function ProjectLogEntry({
  timestamp = "Aug 28, 2026 • 10:45 PM",
  author = "Shetu",
  content = "Implemented all shared DRD UI components with exact dark theme tokens and TickTick style input bar.",
}: {
  timestamp?: string;
  author?: string;
  content?: string;
}) {
  return (
    <div className="p-2.5 rounded-lg bg-[#161616] border border-[#262626] space-y-1 text-xs">
      <div className="flex items-center justify-between text-neutral-500 text-[11px]">
        <span className="font-semibold text-neutral-300">{author}</span>
        <span>{timestamp}</span>
      </div>
      <p className="text-neutral-200 leading-relaxed">{content}</p>
    </div>
  );
}

export function ProjectCountdownBadge({
  daysLeft,
  isOverdue,
  targetDate,
  status,
}: {
  daysLeft?: number | null;
  isOverdue?: boolean;
  targetDate?: number;
  status: ProjectStatus;
}) {
  if (status === "shipped") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-blue-400 font-mono font-medium">
        <Rocket className="w-3 h-3" /> Shipped
      </span>
    );
  }

  if (!targetDate || daysLeft === undefined || daysLeft === null) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 font-mono">
        <Clock className="w-3 h-3" /> No target date
      </span>
    );
  }

  if (isOverdue) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-400 font-mono font-semibold animate-pulse">
        <AlertTriangle className="w-3 h-3" /> {Math.abs(daysLeft)}d overdue
      </span>
    );
  }

  if (daysLeft === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-400 font-mono font-semibold">
        <Clock className="w-3 h-3" /> Due today
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-800/80 border border-neutral-700/60 text-[11px] text-neutral-300 font-mono font-medium">
      <Clock className="w-3 h-3 text-neutral-400" /> {daysLeft}d left
    </span>
  );
}

export function ProjectCard({
  project,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  project: ProjectItemData;
  onEdit?: (project: ProjectItemData) => void;
  onDelete?: (projectId: Id<"projects">) => void;
  onStatusChange?: (projectId: Id<"projects">, status: ProjectStatus) => void;
}) {
  const [showMenu, setShowMenu] = useState(false);

  const formattedTargetDate = project.targetDate
    ? new Date(project.targetDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="group relative rounded-xl bg-[#161616] border border-[#262626] hover:border-[#3A3A3A] transition-all duration-200 p-5 flex flex-col justify-between hover:shadow-xl hover:shadow-black/40">
      <div className="space-y-3">
        {/* Top bar: Status badge + Menu trigger */}
        <div className="flex items-center justify-between gap-2">
          <ProjectStatusBadge status={project.status} />

          <div className="flex items-center gap-2">
            <ProjectCountdownBadge
              daysLeft={project.daysLeft}
              isOverdue={project.isOverdue}
              targetDate={project.targetDate}
              status={project.status}
            />

            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1 rounded-md text-neutral-500 hover:text-neutral-200 hover:bg-[#252525] transition-colors cursor-pointer"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMenu && (
                <div
                  className="absolute right-0 top-full mt-1 w-36 rounded-xl bg-[#1E1E1E] border border-[#2D2D2D] p-1.5 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        onEdit(project);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 text-left text-neutral-300 hover:text-white cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Project</span>
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        onDelete(project._id);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-rose-500/15 text-left text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Title and description */}
        <Link href={`/projects/${project._id}`} className="block group-hover:text-primary transition-colors">
          <h3 className="text-base font-bold text-neutral-100 tracking-tight line-clamp-1">
            {project.name}
          </h3>
          {project.description && (
            <p className="text-xs text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
              {project.description}
            </p>
          )}
        </Link>
      </div>

      {/* Bottom info: Progress bar & counts */}
      <div className="pt-4 mt-4 border-t border-[#222222] space-y-2.5">
        <div className="flex items-center justify-between text-xs text-neutral-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[11px] font-medium text-neutral-300">
              <Flag className="w-3 h-3 text-primary" />
              {project.completedMilestonesCount || 0}/{project.milestonesCount || 0}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-neutral-300">
              <ListTodo className="w-3 h-3 text-sky-400" />
              {project.completedTasksCount || 0}/{project.tasksCount || 0}
            </span>
          </div>

          <span className="font-mono text-xs font-bold text-neutral-200">
            {project.progress || 0}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-[#252525] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-orange-400 rounded-full transition-all duration-500"
            style={{ width: `${project.progress || 0}%` }}
          />
        </div>

        {/* Target date preview */}
        {formattedTargetDate && (
          <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-1">
            <span>Target: {formattedTargetDate}</span>
            <Link
              href={`/projects/${project._id}`}
              className="inline-flex items-center gap-1 text-primary hover:text-orange-400 font-medium transition-colors"
            >
              Open <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function MilestoneList({
  milestones = [],
  onToggle,
  onAdd,
  onDelete,
  onEdit,
}: {
  milestones?: MilestoneItemData[];
  onToggle?: (milestoneId: Id<"milestones">) => void;
  onAdd?: (title: string, dueDate?: number) => void;
  onDelete?: (milestoneId: Id<"milestones">) => void;
  onEdit?: (milestoneId: Id<"milestones">, title: string, dueDate?: number) => void;
}) {
  const [newTitle, setNewTitle] = useState("");
  const [newDueDate, setNewDueDate] = useState<string>("");
  const [isAdding, setIsAdding] = useState(false);

  const completedCount = milestones.filter((m) => m.done).length;

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const dueTimestamp = newDueDate ? new Date(newDueDate).getTime() : undefined;
    onAdd?.(newTitle.trim(), dueTimestamp);
    setNewTitle("");
    setNewDueDate("");
    setIsAdding(false);
  };

  return (
    <div className="space-y-3 select-none">
      <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
        <span className="flex items-center gap-2">
          <Flag className="w-4 h-4 text-primary" />
          Milestones ({completedCount}/{milestones.length})
        </span>

        <Button
          variant="outline"
          size="xs"
          onClick={() => setIsAdding(!isAdding)}
          className="gap-1 rounded-md text-xs bg-[#1A1A1A] border-[#2E2E2E] text-neutral-300 hover:text-white"
        >
          <Plus className="w-3.5 h-3.5" /> Add Milestone
        </Button>
      </div>

      {/* Milestone Inline Creator */}
      {isAdding && (
        <div className="p-3 rounded-xl bg-[#181818] border border-[#2D2D2D] space-y-2.5 animate-in fade-in duration-150">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
              if (e.key === "Escape") setIsAdding(false);
            }}
            placeholder="Milestone title (e.g. Beta Launch, Design Sign-off)..."
            className="h-8 text-xs bg-[#121212] border-[#2A2A2A] text-neutral-200 placeholder:text-neutral-500 rounded-md"
            autoFocus
          />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Calendar className="w-3.5 h-3.5 text-neutral-500" />
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="bg-transparent text-xs text-neutral-300 outline-none cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setIsAdding(false)}
                className="text-xs text-neutral-400 hover:text-neutral-200"
              >
                Cancel
              </Button>
              <Button
                size="xs"
                onClick={handleAdd}
                className="h-7 px-3 rounded-md text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Milestone List items */}
      <div className="space-y-1.5">
        {milestones.length === 0 && !isAdding && (
          <div className="text-center py-6 border border-dashed border-[#262626] rounded-xl text-neutral-500 text-xs">
            No milestones added yet. Define key checkpoints for this project.
          </div>
        )}

        {milestones.map((m) => {
          const formattedDate = m.dueDate
            ? new Date(m.dueDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            : null;

          return (
            <div
              key={m._id}
              className={cn(
                "group flex items-center justify-between p-2.5 rounded-lg border transition-all text-xs",
                m.done
                  ? "bg-[#141414]/60 border-[#222222] text-neutral-500"
                  : "bg-[#171717] border-[#262626] hover:border-[#333333] text-neutral-200"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onToggle?.(m._id)}
                  className={cn(
                    "w-4 h-4 rounded-[4px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                    m.done
                      ? "bg-primary border-primary text-primary-foreground"
                      : "border-[#3E3E3E] hover:border-primary bg-transparent"
                  )}
                >
                  {m.done && <Check className="w-3 h-3 stroke-[3]" />}
                </button>
                <span className={cn("truncate font-medium", m.done && "line-through text-neutral-500")}>
                  {m.title}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {formattedDate && (
                  <span className="font-mono text-[11px] text-neutral-400">{formattedDate}</span>
                )}
                <button
                  type="button"
                  onClick={() => onDelete?.(m._id)}
                  className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-rose-400 p-1 rounded transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProjectFormModal({
  isOpen,
  onClose,
  initialProject,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialProject?: ProjectItemData | null;
  onSubmit: (data: {
    name: string;
    description?: string;
    status: ProjectStatus;
    startDate?: number;
    targetDate?: number;
    milestones?: { title: string; dueDate?: number }[];
  }) => void;
}) {
  const [name, setName] = useState(initialProject?.name || "");
  const [description, setDescription] = useState(initialProject?.description || "");
  const [status, setStatus] = useState<ProjectStatus>(initialProject?.status || "planning");
  const [startDateStr, setStartDateStr] = useState(
    initialProject?.startDate ? new Date(initialProject.startDate).toISOString().split("T")[0] : ""
  );
  const [targetDateStr, setTargetDateStr] = useState(
    initialProject?.targetDate ? new Date(initialProject.targetDate).toISOString().split("T")[0] : ""
  );

  useEffect(() => {
    if (isOpen) {
      setName(initialProject?.name || "");
      setDescription(initialProject?.description || "");
      setStatus(initialProject?.status || "planning");
      setStartDateStr(
        initialProject?.startDate ? new Date(initialProject.startDate).toISOString().split("T")[0] : ""
      );
      setTargetDateStr(
        initialProject?.targetDate ? new Date(initialProject.targetDate).toISOString().split("T")[0] : ""
      );
    }
  }, [isOpen, initialProject]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      status,
      startDate: startDateStr ? new Date(startDateStr).getTime() : undefined,
      targetDate: targetDateStr ? new Date(targetDateStr).getTime() : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs select-none animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-[#161616] border border-[#2A2A2A] shadow-2xl p-6 space-y-5 animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[#252525] pb-3">
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-primary" />
            <h2 className="text-base font-bold text-neutral-100">
              {initialProject ? "Edit Project" : "Create New Project"}
            </h2>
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
          {/* Project Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Project Name *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. LifeOS Mobile App, Thesis Research, Website Redesign"
              className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-sm"
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key objectives, scope, or high-level outline..."
              rows={3}
              className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg p-2.5 text-xs sm:text-sm text-neutral-200 placeholder:text-neutral-500 outline-none resize-none focus:border-primary/60 transition-colors"
            />
          </div>

          {/* Status Selector */}
          <ProjectStatusSelector value={status} onChange={setStatus} />

          {/* Date Range: Start Date & Target Date */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Start Date</label>
              <Input
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Target Launch / Due Date</label>
              <Input
                type="date"
                value={targetDateStr}
                onChange={(e) => setTargetDateStr(e.target.value)}
                className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-xs"
              />
            </div>
          </div>

          {/* Actions */}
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
              {initialProject ? "Save Changes" : "Create Project"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
