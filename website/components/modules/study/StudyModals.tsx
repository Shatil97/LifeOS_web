"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Check, Search, Tag } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import {
  ExamType,
  TrimesterItemData,
  CourseItemData,
  ExamItemData,
  TopicItemData,
  EXAM_TYPE_CONFIG,
} from "./types";

// 1. Trimester Modal
export function TrimesterModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    startDate?: number;
    endDate?: number;
  }) => Promise<void>;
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
      <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialData ? "Edit Trimester / Term" : "Create New Trimester"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]"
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
              className="border-[var(--border-hover)] hover:bg-[var(--card-elevated)]"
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
      <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialData ? "Edit Course" : "Enroll New Course"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]"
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
              className="border-[var(--border-hover)] hover:bg-[var(--card-elevated)]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !code.trim() || !name.trim()}
              className="bg-primary text-black font-semibold hover:bg-primary/90"
            >
              {isSubmitting
                ? "Saving..."
                : initialData
                ? "Update Course"
                : "Add Course"}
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
  onSave: (data: {
    type: ExamType;
    label?: string;
    date?: number;
  }) => Promise<void>;
  initialData?: ExamItemData | null;
}) {
  const [type, setType] = useState<ExamType>(initialData?.type || "mid");
  const [label, setLabel] = useState(initialData?.label || "");
  const [date, setDate] = useState(
    initialData?.date
      ? new Date(initialData.date).toISOString().split("T")[0]
      : ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setLabel(initialData.label || "");
      setDate(
        initialData.date
          ? new Date(initialData.date).toISOString().split("T")[0]
          : ""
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
      <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialData ? "Edit Exam / CT" : "Add Exam / Class Test"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]"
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
                    if (t === "ct" && (!label || label.includes("Exam")))
                      setLabel("CT-1");
                  }}
                  className={cn(
                    "p-2.5 rounded-xl border text-xs font-semibold capitalize transition-all cursor-pointer",
                    type === t
                      ? "bg-primary/15 border-primary text-primary"
                      : "bg-[#202020] border-[#2F2F2F] text-neutral-400 hover:text-white"
                  )}
                >
                  {t === "mid"
                    ? "Midterm"
                    : t === "final"
                    ? "Final"
                    : "Class Test"}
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
              className="border-[var(--border-hover)] hover:bg-[var(--card-elevated)]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary text-black font-semibold hover:bg-primary/90"
            >
              {isSubmitting
                ? "Saving..."
                : initialData
                ? "Update Exam"
                : "Add Exam"}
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
      <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {initialData ? "Edit Syllabus Topic" : "Add Syllabus Topic"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]"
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
                  Automatically initializes 5-stage spaced review schedule (1d,
                  3d, 7d, 14d, 30d).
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
                          ? "bg-secondary border-primary/40 text-white"
                          : "bg-[var(--card-elevated)] border-border text-neutral-400 hover:text-white"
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
                      {isChecked && (
                        <Check className="w-3.5 h-3.5 text-primary" />
                      )}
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
              className="border-[var(--border-hover)] hover:bg-[var(--card-elevated)]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="bg-primary text-black font-semibold hover:bg-primary/90"
            >
              {isSubmitting
                ? "Saving..."
                : initialData
                ? "Update Topic"
                : "Add Topic"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 5. Exam Topic Assignment Modal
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
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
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
    exam.label ||
    (exam.type === "mid"
      ? "Midterm"
      : exam.type === "final"
      ? "Final"
      : "Class Test");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-card border border-border rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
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
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]"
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
        <div className="space-y-1.5 max-h-72 overflow-y-auto custom-scrollbar pr-1 border border-border rounded-xl p-2 bg-card">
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
                      ? "bg-popover border-primary/40 text-white"
                      : "bg-card border-border text-neutral-400 hover:text-white"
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
            className="border-[var(--border-hover)] hover:bg-[var(--card-elevated)]"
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
