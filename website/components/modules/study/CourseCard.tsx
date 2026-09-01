"use client";

import React, { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Edit2, Trash2, ArrowRight } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { CourseItemData } from "./types";
import { StudyProgressBar } from "./StudyProgressBar";

export function CourseCard({
  course,
  title,
  fullTitle,
  credits = 3,
  onEdit,
  onDelete,
}: {
  course?: CourseItemData;
  title?: string;
  fullTitle?: string;
  credits?: number;
  onEdit?: (course: CourseItemData) => void;
  onDelete?: (courseId: Id<"courses">) => void;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const displayCode = course?.code || title || "CSE 311";
  const displayName =
    course?.name || fullTitle || "Software Engineering & Architecture";
  const displayCredits = course?.credit ?? credits;
  const courseHref = course ? `/study/${course._id}` : "/study";

  return (
    <Card className="bg-card border-border p-4 rounded-xl space-y-3.5 shadow-sm hover:border-[var(--border-hover)] transition-all relative group flex flex-col justify-between">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-secondary text-primary border border-primary/25">
                {displayCode}
              </span>
              <Badge
                variant="outline"
                className="text-[11px] border-[var(--border-hover)] text-neutral-400 bg-neutral-900"
              >
                {displayCredits.toFixed(1)} Credits
              </Badge>
            </div>
            <Link
              href={courseHref}
              className="text-sm font-bold text-white hover:text-primary transition-colors block truncate"
            >
              {displayName}
            </Link>
          </div>

          {/* Action Menu */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(!isMenuOpen);
              }}
              className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <div
                className="absolute right-0 top-full mt-1 w-32 rounded-xl bg-[var(--card-elevated)] border border-border p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
                onClick={(e) => e.stopPropagation()}
              >
                {onEdit && course && (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onEdit(course);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] flex items-center gap-2 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                {onDelete && course && (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onDelete(course._id);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 flex items-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Overall Syllabus Progress */}
        <div className="space-y-1.5 pt-1">
          <StudyProgressBar
            label="Syllabus Completion"
            studied={course?.studiedTopics ?? 8}
            total={course?.totalTopics ?? 10}
            percentage={course?.syllabusProgress ?? 80}
          />
        </div>

        {/* Breakdown Progresses (Mid, Final, CTs) */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border text-center">
          <div className="bg-[#1D1D1D] p-2 rounded-lg border border-border">
            <p className="text-[10px] text-neutral-400 uppercase font-semibold">
              Midterm
            </p>
            <p className="text-xs font-mono font-bold text-amber-400 mt-0.5">
              {course
                ? course.midProgress !== null
                  ? `${course.midProgress}%`
                  : "—"
                : "80%"}
            </p>
          </div>
          <div className="bg-[#1D1D1D] p-2 rounded-lg border border-border">
            <p className="text-[10px] text-neutral-400 uppercase font-semibold">
              Final
            </p>
            <p className="text-xs font-mono font-bold text-rose-400 mt-0.5">
              {course
                ? course.finalProgress !== null
                  ? `${course.finalProgress}%`
                  : "—"
                : "40%"}
            </p>
          </div>
          <div className="bg-[#1D1D1D] p-2 rounded-lg border border-border">
            <p className="text-[10px] text-neutral-400 uppercase font-semibold">
              CT Avg
            </p>
            <p className="text-xs font-mono font-bold text-sky-400 mt-0.5">
              {course
                ? course.ctProgress !== null
                  ? `${course.ctProgress}%`
                  : "—"
                : "75%"}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Link */}
      <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
        <span className="text-neutral-400 text-[11px]">
          {course?.totalTopics ?? 10} Syllabus Topics
        </span>
        <Link
          href={courseHref}
          className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
        >
          <span>Workspace</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </Card>
  );
}
