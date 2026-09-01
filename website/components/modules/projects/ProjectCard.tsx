"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Id } from "@/convex/_generated/dataModel";
import {
  Calendar,
  Clock,
  Flag,
  MoreHorizontal,
  Trash2,
  Edit2,
  ArrowRight,
  AlertTriangle,
  Rocket,
  ListTodo,
} from "lucide-react";
import { ProjectItemData, ProjectStatus } from "./types";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

export function ProjectDateRange({
  startDate = "Aug 15, 2026",
  targetDate = "Sep 30, 2026",
}: {
  startDate?: string;
  targetDate?: string;
}) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-card border border-border text-xs text-neutral-400">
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
      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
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
    <div className="group relative rounded-xl bg-card border border-border hover:border-[#3A3A3A] transition-all duration-200 p-5 flex flex-col justify-between hover:shadow-xl hover:shadow-black/40">
      <div className="space-y-3">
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
                className="p-1 rounded-md text-muted-foreground hover:text-neutral-200 hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMenu && (
                <div
                  className="absolute right-0 top-full mt-1 w-36 rounded-xl bg-[var(--card-elevated)] border border-border p-1.5 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowMenu(false);
                        onEdit(project);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] text-left text-neutral-300 hover:text-white cursor-pointer"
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

        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-orange-400 rounded-full transition-all duration-500"
            style={{ width: `${project.progress || 0}%` }}
          />
        </div>

        {formattedTargetDate && (
          <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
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
