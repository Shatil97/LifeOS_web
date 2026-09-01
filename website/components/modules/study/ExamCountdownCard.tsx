"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Calendar, BookOpen, ChevronRight } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { ExamItemData, EXAM_TYPE_CONFIG } from "./types";
import { StudyProgressBar } from "./StudyProgressBar";

export function ExamCountdownCard({
  exam,
  courseCode,
  courseName,
  courseId,
}: {
  exam: ExamItemData;
  courseCode?: string;
  courseName?: string;
  courseId?: Id<"courses">;
}) {
  const config = EXAM_TYPE_CONFIG[exam.type] || EXAM_TYPE_CONFIG.mid;
  const examDate = exam.date ? new Date(exam.date) : null;
  const now = Date.now();

  let daysRemaining: number | null = null;
  if (exam.date) {
    const diff = exam.date - now;
    daysRemaining = Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  const labelText =
    exam.label ||
    (exam.type === "mid"
      ? "Midterm"
      : exam.type === "final"
      ? "Final"
      : "Class Test");

  return (
    <Card className="bg-card border-border p-4 rounded-xl space-y-3 shadow-xs hover:border-[var(--border-hover)] transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                config.bg,
                config.text,
                config.border
              )}
            >
              {labelText}
            </span>
            {courseCode && (
              <span className="text-xs font-mono font-bold text-neutral-300">
                {courseCode}
              </span>
            )}
          </div>
          {courseName && (
            <h4 className="text-xs font-semibold text-neutral-300 truncate">
              {courseName}
            </h4>
          )}
        </div>

        {/* Days Left Badge */}
        {daysRemaining !== null && (
          <div className="text-right shrink-0">
            <span
              className={cn(
                "text-xs font-bold font-mono px-2 py-0.5 rounded-md",
                daysRemaining <= 3
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                  : daysRemaining <= 7
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : "bg-neutral-800 text-neutral-300"
              )}
            >
              {daysRemaining <= 0 ? "Today / Past" : `${daysRemaining}d Left`}
            </span>
          </div>
        )}
      </div>

      {/* Date and Topics Count */}
      <div className="flex items-center justify-between text-xs text-neutral-400 pt-1 border-t border-border">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-neutral-400" />
          <span>{examDate ? examDate.toLocaleDateString() : "TBD"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-neutral-400" />
          <span>
            {exam.studiedTopics ?? 0}/{exam.totalTopics ?? 0} Topics Studied
          </span>
        </div>
      </div>

      {/* Coverage Progress */}
      <StudyProgressBar
        label="Exam Syllabus Coverage"
        percentage={exam.progress ?? 0}
      />

      {courseId && (
        <div className="pt-1 text-right">
          <Link
            href={`/study/${courseId}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            <span>Open Course Workspace</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
      )}
    </Card>
  );
}
