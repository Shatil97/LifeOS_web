"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  ProjectStatus,
  PROJECT_STATUS_CONFIG,
} from "./types";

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
  const statuses: ProjectStatus[] = [
    "idea",
    "planning",
    "active",
    "paused",
    "shipped",
    "archived",
  ];
  const normalizedValue = (value?.toLowerCase() || "planning") as ProjectStatus;

  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
        Project Status
      </label>
      <div className="flex flex-wrap gap-1 p-1 bg-card rounded-lg border border-border">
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
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-[var(--card-elevated)]"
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
