"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Id } from "@/convex/_generated/dataModel";
import {
  GraduationCap,
  BookOpen,
  Clock,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Calendar,
  CalendarDays,
  Plus,
  Search,
  MoreHorizontal,
  Edit2,
  Trash2,
  Check,
  ChevronRight,
  Sparkles,
  ArrowRight,
  ExternalLink,
  BookMarked,
  Tag,
  Layers,
  X,
  RotateCcw,
  CheckCheck,
  Flame,
  Award,
  BookCheck,
  FileText,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export type ExamType = "mid" | "final" | "ct";

export interface TrimesterItemData {
  _id: Id<"trimesters">;
  name: string;
  startDate?: number;
  endDate?: number;
  archived: boolean;
  courseCount?: number;
  totalCredits?: number;
  _creationTime?: number;
}

export interface ExamItemData {
  _id: Id<"exams">;
  courseId: Id<"courses">;
  type: ExamType;
  label?: string;
  date?: number;
  totalTopics?: number;
  studiedTopics?: number;
  progress?: number;
  topicIds?: Id<"topics">[];
}

export interface ReviewScheduleItemData {
  _id: Id<"reviewSchedules">;
  topicId: Id<"topics">;
  intervalDays: number;
  dueAt: number;
  done: boolean;
  doneAt?: number;
  topicTitle?: string;
  topicStudiedAt?: number;
  courseId?: Id<"courses">;
  courseCode?: string;
  courseName?: string;
  isOverdue?: boolean;
  isDueToday?: boolean;
  isUpcoming7Days?: boolean;
  isCompleted?: boolean;
}

export interface TopicItemData {
  _id: Id<"topics">;
  courseId: Id<"courses">;
  title: string;
  studied: boolean;
  studiedAt?: number;
  linkedExamIds?: Id<"exams">[];
  linkedExams?: ExamItemData[];
  reviewSchedules?: ReviewScheduleItemData[];
}

export interface CourseItemData {
  _id: Id<"courses">;
  trimesterId: Id<"trimesters">;
  code: string;
  name: string;
  credit: number;
  totalTopics?: number;
  studiedTopics?: number;
  syllabusProgress?: number;
  exams?: ExamItemData[];
  midProgress?: number | null;
  finalProgress?: number | null;
  ctProgress?: number | null;
  nextExam?: ExamItemData | null;
  _creationTime?: number;
}

export const EXAM_TYPE_CONFIG: Record<
  ExamType,
  { label: string; bg: string; text: string; border: string }
> = {
  mid: {
    label: "Midterm Exam",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/30",
  },
  final: {
    label: "Final Exam",
    bg: "bg-rose-500/10",
    text: "text-rose-400",
    border: "border-rose-500/30",
  },
  ct: {
    label: "Class Test",
    bg: "bg-sky-500/10",
    text: "text-sky-400",
    border: "border-sky-500/30",
  },
};

// ============================================================================
// Progress & Stat Bars
// ============================================================================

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

// ============================================================================
// Stats Header Bar
// ============================================================================

export function StudyStatsHeader({
  enrolledCredits = 0,
  syllabusProgress = 0,
  pendingReviews = 0,
  totalCourses = 0,
  upcomingExamsCount = 0,
}: {
  enrolledCredits?: number;
  syllabusProgress?: number;
  pendingReviews?: number;
  totalCourses?: number;
  upcomingExamsCount?: number;
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {/* 1. Enrolled Credits */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Enrolled Credits
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-white">
              {enrolledCredits.toFixed(1)}
            </span>
            <span className="text-xs text-neutral-400">
              in {totalCourses} {totalCourses === 1 ? "course" : "courses"}
            </span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
          <GraduationCap className="w-5 h-5" />
        </div>
      </div>

      {/* 2. Syllabus Completion */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Syllabus Covered
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {syllabusProgress}%
            </span>
            <span className="text-xs text-neutral-400">overall</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
          <BookCheck className="w-5 h-5" />
        </div>
      </div>

      {/* 3. Spaced Repetition Due */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Reviews Due
          </p>
          <div className="flex items-baseline gap-1.5">
            <span
              className={cn(
                "text-2xl font-bold font-mono",
                pendingReviews > 0 ? "text-primary animate-pulse" : "text-neutral-200"
              )}
            >
              {pendingReviews}
            </span>
            <span className="text-xs text-neutral-400">
              {pendingReviews === 0 ? "All caught up" : "Pending action"}
            </span>
          </div>
        </div>
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
            pendingReviews > 0
              ? "bg-primary/10 border-primary/30 text-primary"
              : "bg-neutral-800/40 border-neutral-700/40 text-neutral-400"
          )}
        >
          <RotateCcw className="w-5 h-5" />
        </div>
      </div>

      {/* 4. Upcoming Exams */}
      <div className="bg-[#181818] border border-[#262626] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
            Upcoming Exams
          </p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-sky-400">
              {upcomingExamsCount}
            </span>
            <span className="text-xs text-neutral-400">scheduled</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
          <CalendarDays className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Spaced Repetition Ladder (5 intervals)
// ============================================================================

export function SpacedRepetitionLadder({
  schedules = [],
  onCompleteReview,
}: {
  schedules?: ReviewScheduleItemData[];
  onCompleteReview?: (scheduleId: Id<"reviewSchedules">) => void;
}) {
  const intervals = [1, 3, 7, 14, 30];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1">
      {intervals.map((days) => {
        const item = schedules.find((s) => s.intervalDays === days);
        const isDone = item?.done;
        const now = Date.now();
        const isDue = item && !item.done && item.dueAt <= now + 24 * 60 * 60 * 1000;
        const isOverdue = item && !item.done && item.dueAt < now;

        return (
          <div
            key={days}
            onClick={() => {
              if (item && onCompleteReview) {
                onCompleteReview(item._id);
              }
            }}
            title={
              item
                ? `${days}d Review: ${
                    isDone
                      ? `Done on ${item.doneAt ? new Date(item.doneAt).toLocaleDateString() : "earlier"}`
                      : isOverdue
                      ? `Overdue (Due ${new Date(item.dueAt).toLocaleDateString()})`
                      : `Due ${new Date(item.dueAt).toLocaleDateString()}`
                  }`
                : `${days}d Interval`
            }
            className={cn(
              "px-2 py-1 rounded-md text-[11px] font-mono text-center border transition-all select-none",
              item ? "cursor-pointer" : "opacity-40 cursor-default",
              isDone
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400 font-bold hover:bg-emerald-500/25"
                : isOverdue
                ? "bg-rose-500/15 border-rose-500/40 text-rose-400 font-bold hover:bg-rose-500/25 animate-pulse"
                : isDue
                ? "bg-primary/20 border-primary/40 text-primary font-bold hover:bg-primary/30"
                : item
                ? "bg-neutral-800/60 border-neutral-700 text-neutral-400 hover:text-neutral-200"
                : "bg-neutral-900 border-neutral-800 text-neutral-600"
            )}
          >
            <div className="flex items-center justify-center gap-1">
              {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
              <span>{days}d</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function SpacedRepetitionSchedule({
  intervals = [
    { label: "1 Day", done: true },
    { label: "3 Days", done: true },
    { label: "7 Days", done: false, active: true },
    { label: "14 Days", done: false },
    { label: "30 Days", done: false },
  ],
}: {
  intervals?: { label: string; done?: boolean; active?: boolean }[];
}) {
  return (
    <div className="space-y-2 p-3 rounded-xl bg-[#181818] border border-[#262626]">
      <span className="text-xs font-semibold text-white">Spaced Repetition Ladder</span>
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {intervals.map((item, idx) => (
          <div
            key={idx}
            className={cn(
              "flex-1 py-1 px-2 rounded-md text-[11px] font-mono text-center border transition-all",
              item.done
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400 font-bold"
                : item.active
                ? "bg-primary/20 border-primary text-primary font-bold animate-pulse"
                : "bg-neutral-800/40 border-border text-neutral-400"
            )}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Review Queue Deck
// ============================================================================

export function ReviewQueueDeck({
  reviews = [],
  onCompleteReview,
}: {
  reviews: ReviewScheduleItemData[];
  onCompleteReview: (reviewScheduleId: Id<"reviewSchedules">) => void;
}) {
  const [activeFilter, setActiveFilter] = useState<"all" | "overdue" | "today" | "upcoming">("all");

  const overdue = useMemo(() => reviews.filter((r) => r.isOverdue), [reviews]);
  const dueToday = useMemo(() => reviews.filter((r) => r.isDueToday), [reviews]);
  const upcoming = useMemo(() => reviews.filter((r) => r.isUpcoming7Days), [reviews]);

  const displayedList = useMemo(() => {
    if (activeFilter === "overdue") return overdue;
    if (activeFilter === "today") return dueToday;
    if (activeFilter === "upcoming") return upcoming;
    return reviews.filter((r) => !r.isCompleted);
  }, [reviews, activeFilter, overdue, dueToday, upcoming]);

  if (reviews.length === 0 || reviews.every((r) => r.isCompleted)) {
    return (
      <div className="bg-[#181818] border border-[#262626] rounded-2xl p-6 text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCheck className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-white">All Spaced Repetition Reviews Completed!</h4>
        <p className="text-xs text-neutral-400 max-w-md mx-auto">
          Great job! You have no pending reviews due today. Keep studying new syllabus topics to fuel your spaced repetition ladder.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#181818] border border-[#262626] rounded-2xl p-5 space-y-4 shadow-sm">
      {/* Header with Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#242424] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/25 flex items-center justify-center text-primary">
            <RotateCcw className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Spaced Repetition Queue</h3>
            <p className="text-xs text-neutral-400">
              5-interval automated recall engine (1d, 3d, 7d, 14d, 30d)
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setActiveFilter("all")}
            className={cn(
              "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeFilter === "all"
                ? "bg-[#2A2A2A] text-white shadow-xs"
                : "text-neutral-400 hover:text-white"
            )}
          >
            All Due ({reviews.filter((r) => !r.isCompleted).length})
          </button>
          {overdue.length > 0 && (
            <button
              onClick={() => setActiveFilter("overdue")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5",
                activeFilter === "overdue"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                  : "text-rose-400 hover:bg-rose-500/10"
              )}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
              Overdue ({overdue.length})
            </button>
          )}
          {dueToday.length > 0 && (
            <button
              onClick={() => setActiveFilter("today")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeFilter === "today"
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              Today ({dueToday.length})
            </button>
          )}
          {upcoming.length > 0 && (
            <button
              onClick={() => setActiveFilter("upcoming")}
              className={cn(
                "px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeFilter === "upcoming"
                  ? "bg-[#2A2A2A] text-sky-400 shadow-xs"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              Next 7d ({upcoming.length})
            </button>
          )}
        </div>
      </div>

      {/* Review Item List */}
      <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
        {displayedList.slice(0, 8).map((rev) => {
          return (
            <div
              key={rev._id}
              className={cn(
                "flex items-center justify-between gap-3 p-3 rounded-xl border transition-all group",
                rev.isOverdue
                  ? "bg-rose-500/5 border-rose-500/20 hover:border-rose-500/40"
                  : rev.isDueToday
                  ? "bg-[#202020] border-[#2E2E2E] hover:border-primary/40"
                  : "bg-[#1C1C1C] border-[#262626] hover:border-[#333333]"
              )}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={() => onCompleteReview(rev._id)}
                  title="Mark Interval Reviewed"
                  className={cn(
                    "w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-transform active:scale-90 cursor-pointer",
                    rev.done
                      ? "bg-emerald-500 border-emerald-500 text-black"
                      : "border-neutral-600 hover:border-emerald-400 hover:bg-emerald-500/10 text-transparent hover:text-emerald-400"
                  )}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-[#292929] text-primary border border-primary/20">
                      {rev.courseCode}
                    </span>
                    <h5 className="text-xs font-semibold text-neutral-200 truncate group-hover:text-white">
                      {rev.topicTitle}
                    </h5>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-400">
                    <span className="font-mono text-neutral-300">
                      Stage: {rev.intervalDays} Day Recall
                    </span>
                    <span>•</span>
                    <span
                      className={cn(
                        rev.isOverdue
                          ? "text-rose-400 font-semibold"
                          : rev.isDueToday
                          ? "text-amber-400 font-semibold"
                          : "text-neutral-400"
                      )}
                    >
                      Due {new Date(rev.dueAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Action */}
              <Button
                size="xs"
                variant="outline"
                onClick={() => onCompleteReview(rev._id)}
                className="text-xs font-semibold border-[#333333] hover:bg-emerald-500/20 hover:text-emerald-300 hover:border-emerald-500/40 rounded-lg shrink-0 gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Done
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// Exam Countdown Card
// ============================================================================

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
    exam.label || (exam.type === "mid" ? "Midterm" : exam.type === "final" ? "Final" : "Class Test");

  return (
    <Card className="bg-[#181818] border-[#262626] p-4 rounded-xl space-y-3 shadow-xs hover:border-[#333333] transition-colors">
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
              {daysRemaining <= 0
                ? "Today / Past"
                : `${daysRemaining}d Left`}
            </span>
          </div>
        )}
      </div>

      {/* Date and Topics Count */}
      <div className="flex items-center justify-between text-xs text-neutral-400 pt-1 border-t border-[#262626]">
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

// ============================================================================
// Course Card
// ============================================================================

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
  const displayName = course?.name || fullTitle || "Software Engineering & Architecture";
  const displayCredits = course?.credit ?? credits;
  const courseHref = course ? `/study/${course._id}` : "/study";

  return (
    <Card className="bg-[#181818] border-[#262626] p-4 rounded-xl space-y-3.5 shadow-sm hover:border-[#333333] transition-all relative group flex flex-col justify-between">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[#252525] text-primary border border-primary/25">
                {displayCode}
              </span>
              <Badge
                variant="outline"
                className="text-[11px] border-[#333333] text-neutral-400 bg-neutral-900"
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
              className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <div
                className="absolute right-0 top-full mt-1 w-32 rounded-xl bg-[#1E1E1E] border border-[#2D2D2D] p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
                onClick={(e) => e.stopPropagation()}
              >
                {onEdit && course && (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      onEdit(course);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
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
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#242424] text-center">
          <div className="bg-[#1D1D1D] p-2 rounded-lg border border-[#282828]">
            <p className="text-[10px] text-neutral-400 uppercase font-semibold">Midterm</p>
            <p className="text-xs font-mono font-bold text-amber-400 mt-0.5">
              {course ? (course.midProgress !== null ? `${course.midProgress}%` : "—") : "80%"}
            </p>
          </div>
          <div className="bg-[#1D1D1D] p-2 rounded-lg border border-[#282828]">
            <p className="text-[10px] text-neutral-400 uppercase font-semibold">Final</p>
            <p className="text-xs font-mono font-bold text-rose-400 mt-0.5">
              {course ? (course.finalProgress !== null ? `${course.finalProgress}%` : "—") : "40%"}
            </p>
          </div>
          <div className="bg-[#1D1D1D] p-2 rounded-lg border border-[#282828]">
            <p className="text-[10px] text-neutral-400 uppercase font-semibold">CT Avg</p>
            <p className="text-xs font-mono font-bold text-sky-400 mt-0.5">
              {course ? (course.ctProgress !== null ? `${course.ctProgress}%` : "—") : "75%"}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Link */}
      <div className="pt-2 border-t border-[#242424] flex items-center justify-between text-xs">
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

// ============================================================================
// Topic Row in Syllabus Workspace
// ============================================================================

export function TopicRow({
  topic,
  onToggleStudied,
  onEdit,
  onDelete,
  onCompleteReview,
  onOpenExamAssign,
}: {
  topic: TopicItemData;
  onToggleStudied: (topicId: Id<"topics">, studied: boolean) => void;
  onEdit?: (topic: TopicItemData) => void;
  onDelete?: (topicId: Id<"topics">) => void;
  onCompleteReview?: (reviewScheduleId: Id<"reviewSchedules">) => void;
  onOpenExamAssign?: (topic: TopicItemData) => void;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border transition-all group",
        topic.studied
          ? "bg-[#1A1A1A] border-[#292929] hover:border-[#383838]"
          : "bg-[#161616] border-[#242424] hover:border-[#303030]"
      )}
    >
      {/* Left: Studied Checkbox & Title */}
      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
        <button
          onClick={() => onToggleStudied(topic._id, !topic.studied)}
          className={cn(
            "w-5 h-5 mt-0.5 sm:mt-0 rounded border flex items-center justify-center shrink-0 transition-transform active:scale-90 cursor-pointer",
            topic.studied
              ? "bg-emerald-500 border-emerald-500 text-black"
              : "border-neutral-600 hover:border-emerald-400 bg-neutral-900"
          )}
          title={topic.studied ? "Mark as unstudied" : "Mark as studied"}
        >
          {topic.studied && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "text-xs sm:text-sm font-semibold transition-colors",
                topic.studied
                  ? "text-neutral-200 line-through opacity-85"
                  : "text-white"
              )}
            >
              {topic.title}
            </span>

            {/* Exam Tag Badges */}
            {topic.linkedExams && topic.linkedExams.length > 0 && (
              <div className="flex items-center gap-1">
                {topic.linkedExams.map((exam) => {
                  const config = EXAM_TYPE_CONFIG[exam.type] || EXAM_TYPE_CONFIG.mid;
                  const label =
                    exam.label ||
                    (exam.type === "mid"
                      ? "Mid"
                      : exam.type === "final"
                      ? "Final"
                      : "CT");
                  return (
                    <span
                      key={exam._id}
                      className={cn(
                        "text-[10px] font-bold px-1.5 py-0.2 rounded border",
                        config.bg,
                        config.text,
                        config.border
                      )}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {topic.studied && topic.studiedAt && (
            <p className="text-[10px] text-neutral-400">
              Studied on {new Date(topic.studiedAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      {/* Right: Spaced Repetition Mini-Ladder & Menu */}
      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#242424]">
        {topic.studied && topic.reviewSchedules && topic.reviewSchedules.length > 0 ? (
          <SpacedRepetitionLadder
            schedules={topic.reviewSchedules}
            onCompleteReview={onCompleteReview}
          />
        ) : (
          <span className="text-[11px] text-neutral-400 italic">
            Not studied yet
          </span>
        )}

        {/* Action Menu */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div
              className="absolute right-0 top-full mt-1 w-36 rounded-xl bg-[#1E1E1E] border border-[#2D2D2D] p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
              onClick={(e) => e.stopPropagation()}
            >
              {onOpenExamAssign && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenExamAssign(topic);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
                >
                  <Tag className="w-3.5 h-3.5 text-primary" />
                  <span>Assign Exams</span>
                </button>
              )}
              {onEdit && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onEdit(topic);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-neutral-800 flex items-center gap-2 cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Title</span>
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onDelete(topic._id);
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
    </div>
  );
}

// ============================================================================
// Modals
// ============================================================================

// 1. Trimester Modal
export function TrimesterModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; startDate?: number; endDate?: number }) => Promise<void>;
  initialData?: TrimesterItemData | null;
}) {
  const [name, setName] = useState(initialData?.name || "");
  const [startDate, setStartDate] = useState(
    initialData?.startDate
      ? new Date(initialData.startDate).toISOString().split("T")[0]
      : ""
  );
  const [endDate, setEndDate] = useState(
    initialData?.endDate
      ? new Date(initialData.endDate).toISOString().split("T")[0]
      : ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setStartDate(
        initialData.startDate
          ? new Date(initialData.startDate).toISOString().split("T")[0]
          : ""
      );
      setEndDate(
        initialData.endDate
          ? new Date(initialData.endDate).toISOString().split("T")[0]
          : ""
      );
    } else {
      setName("");
      setStartDate("");
      setEndDate("");
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setIsSubmitting(true);
      await onSave({
        name: name.trim(),
        startDate: startDate ? new Date(startDate).getTime() : undefined,
        endDate: endDate ? new Date(endDate).getTime() : undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-[#181818] border border-[#2D2D2D] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialData ? "Edit Trimester / Term" : "Create New Trimester"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Trimester Name <span className="text-primary">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Fall 2026, Spring 2027"
              required
              className="bg-[#202020] border-[#303030] text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Start Date
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-[#202020] border-[#303030] text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                End Date
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-[#202020] border-[#303030] text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-[#333333] hover:bg-neutral-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="bg-primary text-black font-semibold hover:bg-primary/90"
            >
              {isSubmitting ? "Saving..." : initialData ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 2. Course Modal
export function CourseModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  trimesters = [],
  defaultTrimesterId,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    trimesterId: Id<"trimesters">;
    code: string;
    name: string;
    credit: number;
  }) => Promise<void>;
  initialData?: CourseItemData | null;
  trimesters: TrimesterItemData[];
  defaultTrimesterId?: Id<"trimesters">;
}) {
  const [trimesterId, setTrimesterId] = useState<string>(
    initialData?.trimesterId || defaultTrimesterId || trimesters[0]?._id || ""
  );
  const [code, setCode] = useState(initialData?.code || "");
  const [name, setName] = useState(initialData?.name || "");
  const [credit, setCredit] = useState(initialData?.credit?.toString() || "3.0");
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (initialData) {
      setTrimesterId(initialData.trimesterId);
      setCode(initialData.code);
      setName(initialData.name);
      setCredit(initialData.credit.toString());
    } else {
      setTrimesterId(defaultTrimesterId || trimesters[0]?._id || "");
      setCode("");
      setName("");
      setCredit("3.0");
    }
  }, [initialData, defaultTrimesterId, trimesters, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim() || !trimesterId) return;

    try {
      setIsSubmitting(true);
      await onSave({
        trimesterId: trimesterId as Id<"trimesters">,
        code: code.trim().toUpperCase(),
        name: name.trim(),
        credit: parseFloat(credit) || 3.0,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-[#181818] border border-[#2D2D2D] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialData ? "Edit Course" : "Enroll New Course"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Trimester / Term <span className="text-primary">*</span>
            </label>
            <select
              value={trimesterId}
              onChange={(e) => setTrimesterId(e.target.value)}
              className="w-full bg-[#202020] border border-[#303030] rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:border-primary"
              required
            >
              {trimesters.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} {t.archived ? "(Archived)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1 space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Code <span className="text-primary">*</span>
              </label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="CSE 311"
                required
                className="bg-[#202020] border-[#303030] text-white font-mono uppercase"
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Course Name <span className="text-primary">*</span>
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Database Systems"
                required
                className="bg-[#202020] border-[#303030] text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Credit Hours
            </label>
            <Input
              type="number"
              step="0.5"
              min="0"
              max="12"
              value={credit}
              onChange={(e) => setCredit(e.target.value)}
              placeholder="3.0"
              className="bg-[#202020] border-[#303030] text-white font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-[#333333] hover:bg-neutral-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !code.trim() || !name.trim()}
              className="bg-primary text-black font-semibold hover:bg-primary/90"
            >
              {isSubmitting ? "Saving..." : initialData ? "Update Course" : "Add Course"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 3. Exam Modal
export function ExamModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { type: ExamType; label?: string; date?: number }) => Promise<void>;
  initialData?: ExamItemData | null;
}) {
  const [type, setType] = useState<ExamType>(initialData?.type || "mid");
  const [label, setLabel] = useState(initialData?.label || "");
  const [date, setDate] = useState(
    initialData?.date ? new Date(initialData.date).toISOString().split("T")[0] : ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setLabel(initialData.label || "");
      setDate(
        initialData.date ? new Date(initialData.date).toISOString().split("T")[0] : ""
      );
    } else {
      setType("mid");
      setLabel("");
      setDate("");
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsSubmitting(true);
      await onSave({
        type,
        label: label.trim() ? label.trim() : undefined,
        date: date ? new Date(date).getTime() : undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-[#181818] border border-[#2D2D2D] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialData ? "Edit Exam / CT" : "Add Exam / Class Test"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Exam Type <span className="text-primary">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["mid", "final", "ct"] as const).map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => {
                    setType(t);
                    if (t === "mid" && !label) setLabel("Midterm Exam");
                    if (t === "final" && !label) setLabel("Final Exam");
                    if (t === "ct" && (!label || label.includes("Exam"))) setLabel("CT-1");
                  }}
                  className={cn(
                    "p-2.5 rounded-xl border text-xs font-semibold capitalize transition-all cursor-pointer",
                    type === t
                      ? "bg-primary/15 border-primary text-primary"
                      : "bg-[#202020] border-[#2F2F2F] text-neutral-400 hover:text-white"
                  )}
                >
                  {t === "mid" ? "Midterm" : t === "final" ? "Final" : "Class Test"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Exam Label / Title
            </label>
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Midterm, Final, CT-1, Quiz 2"
              className="bg-[#202020] border-[#303030] text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Exam Date
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-[#202020] border-[#303030] text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-[#333333] hover:bg-neutral-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary text-black font-semibold hover:bg-primary/90"
            >
              {isSubmitting ? "Saving..." : initialData ? "Update Exam" : "Add Exam"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 4. Topic Modal
export function TopicModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  exams = [],
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    studied?: boolean;
    examIds?: Id<"exams">[];
  }) => Promise<void>;
  initialData?: TopicItemData | null;
  exams?: ExamItemData[];
}) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [studied, setStudied] = useState(initialData?.studied || false);
  const [selectedExamIds, setSelectedExamIds] = useState<Id<"exams">[]>(
    initialData?.linkedExamIds || []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setStudied(initialData.studied);
      setSelectedExamIds(initialData.linkedExamIds || []);
    } else {
      setTitle("");
      setStudied(false);
      setSelectedExamIds([]);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const toggleExam = (id: Id<"exams">) => {
    setSelectedExamIds((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setIsSubmitting(true);
      await onSave({
        title: title.trim(),
        studied,
        examIds: selectedExamIds,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-[#181818] border border-[#2D2D2D] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialData ? "Edit Syllabus Topic" : "Add Syllabus Topic"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Topic Concept / Title <span className="text-primary">*</span>
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. B-Tree Indexing, Query Optimization"
              required
              className="bg-[#202020] border-[#303030] text-white"
            />
          </div>

          {!initialData && (
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#202020] border border-[#2F2F2F] cursor-pointer">
              <input
                type="checkbox"
                checked={studied}
                onChange={(e) => setStudied(e.target.checked)}
                className="w-4 h-4 rounded text-primary accent-primary"
              />
              <div>
                <span className="text-xs font-semibold text-white">
                  Already Studied
                </span>
                <p className="text-[11px] text-neutral-400">
                  Automatically initializes 5-stage spaced review schedule (1d, 3d, 7d, 14d, 30d).
                </p>
              </div>
            </label>
          )}

          {/* Exam Links */}
          {exams.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Link to Exam(s)
              </label>
              <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar p-1">
                {exams.map((exam) => {
                  const isChecked = selectedExamIds.includes(exam._id);
                  const config = EXAM_TYPE_CONFIG[exam.type] || EXAM_TYPE_CONFIG.mid;
                  const label =
                    exam.label ||
                    (exam.type === "mid"
                      ? "Midterm Exam"
                      : exam.type === "final"
                      ? "Final Exam"
                      : "Class Test");

                  return (
                    <div
                      key={exam._id}
                      onClick={() => toggleExam(exam._id)}
                      className={cn(
                        "flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-colors",
                        isChecked
                          ? "bg-[#252525] border-primary/40 text-white"
                          : "bg-[#1E1E1E] border-[#2A2A2A] text-neutral-400 hover:text-white"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "w-2 h-2 rounded-full",
                            exam.type === "mid"
                              ? "bg-amber-400"
                              : exam.type === "final"
                              ? "bg-rose-400"
                              : "bg-sky-400"
                          )}
                        />
                        <span>{label}</span>
                      </div>
                      {isChecked && <Check className="w-3.5 h-3.5 text-primary" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-[#333333] hover:bg-neutral-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="bg-primary text-black font-semibold hover:bg-primary/90"
            >
              {isSubmitting ? "Saving..." : initialData ? "Update Topic" : "Add Topic"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 5. Exam Topic Assignment Modal (Many-to-Many Manager)
export function ExamTopicAssignmentModal({
  isOpen,
  onClose,
  exam,
  allTopics = [],
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  exam: ExamItemData | null;
  allTopics: TopicItemData[];
  onSave: (examId: Id<"exams">, topicIds: Id<"topics">[]) => Promise<void>;
}) {
  const [selectedIds, setSelectedIds] = useState<Id<"topics">[]>([]);
  const [search, setSearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (exam && exam.topicIds) {
      setSelectedIds(exam.topicIds);
    } else {
      setSelectedIds([]);
    }
  }, [exam, isOpen]);

  if (!isOpen || !exam) return null;

  const filteredTopics = allTopics.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase().trim())
  );

  const toggleTopic = (topicId: Id<"topics">) => {
    setSelectedIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const handleSelectAll = () => {
    setSelectedIds(allTopics.map((t) => t._id));
  };

  const handleClearAll = () => {
    setSelectedIds([]);
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      await onSave(exam._id, selectedIds);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const examLabel =
    exam.label || (exam.type === "mid" ? "Midterm" : exam.type === "final" ? "Final" : "Class Test");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-[#181818] border border-[#2D2D2D] rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">
              Assign Topics: {examLabel}
            </h3>
            <p className="text-xs text-neutral-400">
              Select syllabus concepts included in this exam.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Bulk Select */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search syllabus topics..."
              className="bg-[#202020] border-[#303030] pl-8 text-xs text-white"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-neutral-400 px-1">
            <span>
              {selectedIds.length} of {allTopics.length} topics selected
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-primary hover:underline cursor-pointer"
              >
                Select All
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={handleClearAll}
                className="hover:underline text-neutral-400 cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>

        {/* Topics Checkbox List */}
        <div className="space-y-1.5 max-h-72 overflow-y-auto custom-scrollbar pr-1 border border-[#282828] rounded-xl p-2 bg-[#141414]">
          {filteredTopics.length === 0 ? (
            <p className="text-xs text-neutral-400 text-center py-6">
              No syllabus topics match your query.
            </p>
          ) : (
            filteredTopics.map((topic) => {
              const isChecked = selectedIds.includes(topic._id);
              return (
                <div
                  key={topic._id}
                  onClick={() => toggleTopic(topic._id)}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-colors",
                    isChecked
                      ? "bg-[#222222] border-primary/40 text-white"
                      : "bg-[#181818] border-[#282828] text-neutral-400 hover:text-white"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleTopic(topic._id)}
                      className="w-3.5 h-3.5 rounded text-primary accent-primary pointer-events-none"
                    />
                    <span className="truncate">{topic.title}</span>
                  </div>
                  {topic.studied && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono">
                      Studied
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-[#333333] hover:bg-neutral-800"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-primary text-black font-semibold hover:bg-primary/90"
          >
            {isSubmitting ? "Saving..." : "Save Topic Mappings"}
          </Button>
        </div>
      </div>
    </div>
  );
}
