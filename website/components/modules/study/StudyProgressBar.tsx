"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function StudyProgressBar({
  label = "Mid Exam Progress",
  studied = 0,
  total = 0,
  percentage,
  className,
}: {
  label?: string;
  studied?: number;
  total?: number;
  percentage?: number;
  className?: string;
}) {
  const percent =
    percentage !== undefined
      ? percentage
      : total > 0
      ? Math.round((studied / total) * 100)
      : 0;

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex justify-between items-center text-xs">
        <span className="font-medium text-neutral-300 truncate">{label}</span>
        <span className="font-mono text-neutral-400 text-[11px] shrink-0">
          {total > 0 && `${studied}/${total} `}
          <strong className="text-primary">{percent}%</strong>
        </span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-[#242424] overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-500 rounded-full",
            percent === 100
              ? "bg-emerald-400"
              : percent > 50
              ? "bg-primary"
              : "bg-amber-400"
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
