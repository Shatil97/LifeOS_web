"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Check, MoreHorizontal, Tag, Edit2, Trash2 } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { TopicItemData, EXAM_TYPE_CONFIG } from "./types";
import { SpacedRepetitionLadder } from "./ReviewScheduleLadder";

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
          ? "bg-[var(--card-elevated)] border-[#292929] hover:border-[var(--border-hover)]"
          : "bg-card border-border hover:border-[#303030]"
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
                  const config =
                    EXAM_TYPE_CONFIG[exam.type] || EXAM_TYPE_CONFIG.mid;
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
      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border">
        {topic.studied &&
        topic.reviewSchedules &&
        topic.reviewSchedules.length > 0 ? (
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
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div
              className="absolute right-0 top-full mt-1 w-36 rounded-xl bg-[var(--card-elevated)] border border-border p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
              onClick={(e) => e.stopPropagation()}
            >
              {onOpenExamAssign && (
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenExamAssign(topic);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] flex items-center gap-2 cursor-pointer"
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
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] flex items-center gap-2 cursor-pointer"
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
