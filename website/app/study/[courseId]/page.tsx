"use client";

import React, { useState, useMemo, use } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  StudyProgressBar,
  TopicRow,
  SpacedRepetitionLadder,
  ExamModal,
  TopicModal,
  CourseModal,
  ExamTopicAssignmentModal,
  TopicItemData,
  ExamItemData,
  CourseItemData,
  TrimesterItemData,
  ReviewScheduleItemData,
  EXAM_TYPE_CONFIG,
} from "@/components/modules/study-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  GraduationCap,
  BookOpen,
  Calendar,
  Layers,
  RotateCcw,
  Sparkles,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Circle,
  Tag,
  Clock,
  CalendarDays,
  ChevronRight,
  ArrowLeft,
  Check,
  MoreHorizontal,
  FileSpreadsheet,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CourseWorkspacePage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const resolvedParams = use(params);
  const courseId = resolvedParams.courseId as Id<"courses">;
  const router = useRouter();

  // Tab State: "syllabus" | "exams" | "spaced-repetition"
  const [activeTab, setActiveTab] = useState<"syllabus" | "exams" | "spaced-repetition">(
    "syllabus"
  );

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "studied" | "unstudied">("all");
  const [selectedExamFilter, setSelectedExamFilter] = useState<string>("all");
  const [quickTopicTitle, setQuickTopicTitle] = useState("");

  // Modals state
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<TopicItemData | null>(null);

  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<ExamItemData | null>(null);

  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);

  const [assigningExam, setAssigningExam] = useState<ExamItemData | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Convex Queries
  const course = useQuery(api.study.getCourse, { courseId });
  const trimesters = (useQuery(api.study.listTrimesters, {}) || []) as TrimesterItemData[];

  // Convex Mutations
  const updateCourse = useMutation(api.study.updateCourse);
  const removeCourse = useMutation(api.study.removeCourse);

  const createTopic = useMutation(api.study.createTopic);
  const updateTopic = useMutation(api.study.updateTopic);
  const removeTopic = useMutation(api.study.removeTopic);
  const markTopicStudied = useMutation(api.study.markTopicStudied);

  const createExam = useMutation(api.study.createExam);
  const updateExam = useMutation(api.study.updateExam);
  const removeExam = useMutation(api.study.removeExam);
  const setExamTopics = useMutation(api.study.setExamTopics);

  const completeReview = useMutation(api.study.completeReview);

  // Filtered topics for Tab 1
  const filteredTopics = useMemo(() => {
    if (!course || !course.topics) return [];
    let list = course.topics as TopicItemData[];

    // Status filter
    if (statusFilter === "studied") list = list.filter((t) => t.studied);
    if (statusFilter === "unstudied") list = list.filter((t) => !t.studied);

    // Exam tag filter
    if (selectedExamFilter !== "all") {
      list = list.filter(
        (t) => t.linkedExamIds && t.linkedExamIds.includes(selectedExamFilter as Id<"exams">)
      );
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((t) => t.title.toLowerCase().includes(q));
    }

    return list;
  }, [course, statusFilter, selectedExamFilter, searchQuery]);

  // Quick Add Topic Handler
  const handleQuickAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTopicTitle.trim()) return;

    await createTopic({
      courseId,
      title: quickTopicTitle.trim(),
      studied: false,
      examIds: selectedExamFilter !== "all" ? [selectedExamFilter as Id<"exams">] : undefined,
    });
    setQuickTopicTitle("");
  };

  // Topic Save Handler
  const handleSaveTopic = async (data: {
    title: string;
    studied?: boolean;
    examIds?: Id<"exams">[];
  }) => {
    if (editingTopic) {
      await updateTopic({
        topicId: editingTopic._id,
        patch: { title: data.title },
      });
      if (data.examIds) {
        // Update exam links
        await setExamTopics({
          examId: data.examIds[0],
          topicIds: [editingTopic._id],
        });
      }
      setEditingTopic(null);
    } else {
      await createTopic({
        courseId,
        title: data.title,
        studied: data.studied,
        examIds: data.examIds,
      });
    }
  };

  // Exam Save Handler
  const handleSaveExam = async (data: {
    type: "mid" | "final" | "ct";
    label?: string;
    date?: number;
  }) => {
    if (editingExam) {
      await updateExam({
        examId: editingExam._id,
        patch: {
          type: data.type,
          label: data.label,
          date: data.date,
        },
      });
      setEditingExam(null);
    } else {
      await createExam({
        courseId,
        type: data.type,
        label: data.label,
        date: data.date,
      });
    }
  };

  // Course Delete Handler
  const handleDeleteCourse = async () => {
    if (confirm("Are you sure you want to delete this course and all its topics and exams?")) {
      await removeCourse({ courseId });
      router.push("/study");
    }
  };

  if (course === undefined) {
    return (
      <div className="flex h-screen w-full bg-[#0D0D0D] text-foreground items-center justify-center">
        <div className="flex items-center gap-3 text-neutral-400">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono">Loading course workspace...</span>
        </div>
      </div>
    );
  }

  if (course === null) {
    return (
      <div className="flex h-screen w-full bg-[#0D0D0D] text-foreground flex-col items-center justify-center space-y-4">
        <GraduationCap className="w-12 h-12 text-neutral-600" />
        <h3 className="text-base font-bold text-white">Course Not Found</h3>
        <Link href="/study">
          <Button variant="outline" size="sm" className="text-xs border-[#333333]">
            ← Return to Study Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#0D0D0D] text-foreground overflow-hidden font-sans antialiased">
      {/* Sidebar */}
      <Sidebar activeRoute="/study" />

      {/* Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <TopBar
          title={`${course.code} • ${course.name}`}
          breadcrumbs={[
            { label: "Life OS", href: "/today" },
            { label: "Study", href: "/study" },
            { label: course.code },
          ]}
        />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* Header Card */}
          <div className="bg-[#141414] border border-[#242424] rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-[#252525] text-primary border border-primary/25">
                    {course.code}
                  </span>
                  <Badge
                    variant="outline"
                    className="text-xs border-[#333333] text-neutral-400 bg-neutral-900"
                  >
                    {course.credit.toFixed(1)} Credits
                  </Badge>
                  {course.trimester && (
                    <Badge
                      variant="outline"
                      className="text-xs border-[#333333] text-neutral-400 bg-neutral-900"
                    >
                      {course.trimester.name}
                    </Badge>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white truncate">
                  {course.name}
                </h1>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingExam(null);
                    setIsExamModalOpen(true);
                  }}
                  className="text-xs bg-[#1A1A1A] border-[#2E2E2E] hover:bg-neutral-800 text-neutral-200"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add Exam / CT
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingTopic(null);
                    setIsTopicModalOpen(true);
                  }}
                  className="text-xs bg-primary text-black font-bold hover:bg-primary/90 shadow-xs"
                >
                  <Plus className="w-4 h-4 stroke-[2.5] mr-1" />
                  Add Topic
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsCourseModalOpen(true)}
                  className="text-xs text-neutral-400 hover:text-white"
                  title="Edit Course Details"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDeleteCourse}
                  className="text-xs text-neutral-400 hover:text-rose-400"
                  title="Delete Course"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            {/* Course Syllabus Progress Bar */}
            <div className="pt-2 border-t border-[#222222]">
              <StudyProgressBar
                label="Master Syllabus Completion"
                studied={course.studiedTopics ?? 0}
                total={course.totalTopics ?? 0}
                percentage={course.syllabusProgress ?? 0}
              />
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#242424] pb-2">
            <button
              onClick={() => setActiveTab("syllabus")}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
                activeTab === "syllabus"
                  ? "bg-[#242424] text-white shadow-xs border border-[#333333]"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800/40"
              )}
            >
              <BookOpen className="w-3.5 h-3.5 text-primary" />
              <span>Syllabus & Topics</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-neutral-800 text-neutral-300">
                {course.totalTopics ?? 0}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("exams")}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
                activeTab === "exams"
                  ? "bg-[#242424] text-white shadow-xs border border-[#333333]"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800/40"
              )}
            >
              <CalendarDays className="w-3.5 h-3.5 text-sky-400" />
              <span>Exams Breakdown</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-neutral-800 text-neutral-300">
                {course.exams?.length ?? 0}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("spaced-repetition")}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
                activeTab === "spaced-repetition"
                  ? "bg-[#242424] text-white shadow-xs border border-[#333333]"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800/40"
              )}
            >
              <RotateCcw className="w-3.5 h-3.5 text-purple-400" />
              <span>Spaced Repetition Ladder</span>
            </button>
          </div>

          {/* TAB 1: SYLLABUS & TOPICS */}
          {activeTab === "syllabus" && (
            <div className="space-y-4">
              {/* Quick Add Topic Input */}
              <form
                onSubmit={handleQuickAddTopic}
                className="flex items-center gap-2 bg-[#141414] border border-[#262626] rounded-xl p-2 shadow-xs"
              >
                <Plus className="w-4 h-4 text-neutral-400 ml-2 shrink-0" />
                <input
                  type="text"
                  value={quickTopicTitle}
                  onChange={(e) => setQuickTopicTitle(e.target.value)}
                  placeholder="Quick add syllabus topic (e.g. Relational Algebra, Normalization)..."
                  className="bg-transparent border-none text-xs text-white placeholder-neutral-500 focus:outline-hidden flex-1 px-2"
                />
                <Button
                  type="submit"
                  size="xs"
                  disabled={!quickTopicTitle.trim()}
                  className="bg-primary text-black font-semibold hover:bg-primary/90 text-xs px-3"
                >
                  Add Topic
                </Button>
              </form>

              {/* Filters Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#141414] border border-[#222222] p-2.5 rounded-xl">
                {/* Search */}
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search topics..."
                    className="bg-[#1C1C1C] border-[#2A2A2A] pl-8 text-xs text-white h-8"
                  />
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Status */}
                  <div className="flex items-center bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-0.5 text-xs">
                    <button
                      onClick={() => setStatusFilter("all")}
                      className={cn(
                        "px-2.5 py-1 rounded-md transition-colors cursor-pointer",
                        statusFilter === "all" ? "bg-[#292929] text-white font-bold" : "text-neutral-400"
                      )}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setStatusFilter("studied")}
                      className={cn(
                        "px-2.5 py-1 rounded-md transition-colors cursor-pointer",
                        statusFilter === "studied" ? "bg-[#292929] text-emerald-400 font-bold" : "text-neutral-400"
                      )}
                    >
                      Studied
                    </button>
                    <button
                      onClick={() => setStatusFilter("unstudied")}
                      className={cn(
                        "px-2.5 py-1 rounded-md transition-colors cursor-pointer",
                        statusFilter === "unstudied" ? "bg-[#292929] text-amber-400 font-bold" : "text-neutral-400"
                      )}
                    >
                      Unstudied
                    </button>
                  </div>

                  {/* Exam Tag Filter */}
                  {course.exams && course.exams.length > 0 && (
                    <select
                      value={selectedExamFilter}
                      onChange={(e) => setSelectedExamFilter(e.target.value)}
                      className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-lg px-2.5 py-1.5 text-xs text-neutral-300 focus:outline-hidden"
                    >
                      <option value="all">All Exams</option>
                      {course.exams.map((exam: ExamItemData) => (
                        <option key={exam._id} value={exam._id}>
                          {exam.label || (exam.type === "mid" ? "Midterm" : exam.type === "final" ? "Final" : "Class Test")}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {/* Topics List */}
              {filteredTopics.length === 0 ? (
                <div className="bg-[#141414] border border-dashed border-[#262626] rounded-2xl p-8 text-center space-y-2">
                  <BookOpen className="w-8 h-8 text-neutral-600 mx-auto" />
                  <h4 className="text-xs font-bold text-white">No Topics Found</h4>
                  <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                    Add syllabus topics to track learning progress and initialize spaced repetition reviews.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredTopics.map((topic) => (
                    <TopicRow
                      key={topic._id}
                      topic={topic}
                      onToggleStudied={(id, studied) =>
                        markTopicStudied({ topicId: id, studied })
                      }
                      onEdit={(t) => {
                        setEditingTopic(t);
                        setIsTopicModalOpen(true);
                      }}
                      onDelete={(id) => removeTopic({ topicId: id })}
                      onCompleteReview={(id) => completeReview({ reviewScheduleId: id })}
                      onOpenExamAssign={(t) => {
                        // Open quick assignment modal
                        if (course.exams && course.exams.length > 0) {
                          setAssigningExam(course.exams[0] as ExamItemData);
                          setIsAssignModalOpen(true);
                        }
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EXAMS BREAKDOWN */}
          {activeTab === "exams" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Course Exams & Class Tests</h3>
                  <p className="text-xs text-neutral-400">
                    Track Midterm, Final, and CT syllabus coverage with many-to-many topic mapping.
                  </p>
                </div>
                <Button
                  size="xs"
                  onClick={() => {
                    setEditingExam(null);
                    setIsExamModalOpen(true);
                  }}
                  className="bg-primary text-black font-semibold hover:bg-primary/90 text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add Exam / CT
                </Button>
              </div>

              {/* Exam Cards Grid */}
              {!course.exams || course.exams.length === 0 ? (
                <div className="bg-[#141414] border border-dashed border-[#262626] rounded-2xl p-8 text-center space-y-2">
                  <CalendarDays className="w-8 h-8 text-neutral-600 mx-auto" />
                  <h4 className="text-xs font-bold text-white">No Exams Added</h4>
                  <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                    Add your Midterm, Final, or Class Tests (CT-1, CT-2) to assign syllabus concepts and track readiness.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {course.exams.map((exam: ExamItemData) => {
                    const config = EXAM_TYPE_CONFIG[exam.type] || EXAM_TYPE_CONFIG.mid;
                    const label =
                      exam.label ||
                      (exam.type === "mid"
                        ? "Midterm Exam"
                        : exam.type === "final"
                        ? "Final Exam"
                        : "Class Test");

                    // Assigned topic objects
                    const assignedTopics = (course.topics as TopicItemData[]).filter(
                      (t) => exam.topicIds && exam.topicIds.includes(t._id)
                    );

                    return (
                      <Card
                        key={exam._id}
                        className="bg-[#141414] border-[#262626] p-4 rounded-xl space-y-3.5 flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1">
                              <span
                                className={cn(
                                  "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                                  config.bg,
                                  config.text,
                                  config.border
                                )}
                              >
                                {config.label}
                              </span>
                              <h4 className="text-sm font-bold text-white">{label}</h4>
                            </div>

                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => {
                                  setEditingExam(exam as ExamItemData);
                                  setIsExamModalOpen(true);
                                }}
                                className="p-1 h-7 text-neutral-400 hover:text-white"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={() => removeExam({ examId: exam._id })}
                                className="p-1 h-7 text-neutral-400 hover:text-rose-400"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>

                          {/* Date and Topics Count */}
                          <div className="flex items-center justify-between text-xs text-neutral-400 pt-1 border-t border-[#222222]">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                              <span>
                                {exam.date ? new Date(exam.date).toLocaleDateString() : "No Date Set"}
                              </span>
                            </div>
                            <span className="font-mono text-neutral-300">
                              {exam.studiedTopics ?? 0}/{exam.totalTopics ?? 0} Studied
                            </span>
                          </div>

                          {/* Exam Progress */}
                          <StudyProgressBar
                            label="Exam Readiness"
                            percentage={exam.progress ?? 0}
                          />

                          {/* Assigned Topics Preview */}
                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-[11px] text-neutral-400">
                              <span className="font-semibold uppercase tracking-wider">
                                Assigned Topics ({assignedTopics.length})
                              </span>
                              <button
                                onClick={() => {
                                  setAssigningExam(exam as ExamItemData);
                                  setIsAssignModalOpen(true);
                                }}
                                className="text-primary hover:underline font-semibold cursor-pointer"
                              >
                                + Manage
                              </button>
                            </div>

                            <div className="space-y-1 max-h-36 overflow-y-auto custom-scrollbar pr-1">
                              {assignedTopics.length === 0 ? (
                                <p className="text-[11px] text-neutral-500 italic py-2">
                                  No topics assigned. Click &quot;Manage&quot; to link syllabus concepts.
                                </p>
                              ) : (
                                assignedTopics.map((topic) => (
                                  <div
                                    key={topic._id}
                                    className="flex items-center justify-between p-1.5 rounded-lg bg-[#1C1C1C] border border-[#282828] text-xs"
                                  >
                                    <span
                                      className={cn(
                                        "truncate text-[11px]",
                                        topic.studied ? "text-neutral-300 line-through opacity-75" : "text-white"
                                      )}
                                    >
                                      {topic.title}
                                    </span>
                                    {topic.studied ? (
                                      <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                                    ) : (
                                      <Circle className="w-3 h-3 text-neutral-600 shrink-0" />
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Assign Topics Button */}
                        <div className="pt-2 border-t border-[#222222]">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setAssigningExam(exam as ExamItemData);
                              setIsAssignModalOpen(true);
                            }}
                            className="w-full text-xs bg-[#181818] border-[#2A2A2A] hover:bg-neutral-800 text-neutral-200 justify-center"
                          >
                            <Tag className="w-3.5 h-3.5 mr-1.5 text-primary" />
                            Manage Topics Assignment
                          </Button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SPACED REPETITION LADDER */}
          {activeTab === "spaced-repetition" && (
            <div className="space-y-4">
              {/* Educational Banner */}
              <div className="bg-[#141414] border border-[#262626] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-purple-400" />
                    <h3 className="text-sm font-bold text-white">
                      Automated 5-Interval Spaced Repetition Ladder
                    </h3>
                  </div>
                  <p className="text-xs text-neutral-400 max-w-2xl">
                    Marking any topic as &quot;Studied&quot; schedules automated recall reviews at 1 day, 3 days, 7 days, 14 days, and 30 days to cement long-term memory retention.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-mono">
                  <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Done
                  </span>
                  <span className="px-2 py-1 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
                    Overdue
                  </span>
                  <span className="px-2 py-1 rounded bg-primary/20 text-primary border border-primary/30">
                    Due Today
                  </span>
                </div>
              </div>

              {/* Topics Spaced Repetition Matrix */}
              {course.topics.length === 0 ? (
                <div className="bg-[#141414] border border-dashed border-[#262626] rounded-2xl p-8 text-center space-y-2">
                  <RotateCcw className="w-8 h-8 text-neutral-600 mx-auto" />
                  <h4 className="text-xs font-bold text-white">No Topics in this Course</h4>
                  <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                    Add and mark syllabus topics as studied to see their 5-stage spaced repetition ladders.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {(course.topics as TopicItemData[]).map((topic) => {
                    const schedules = topic.reviewSchedules || [];
                    const completedCount = schedules.filter((s) => s.done).length;

                    return (
                      <div
                        key={topic._id}
                        className="bg-[#161616] border border-[#242424] p-4 rounded-xl space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-xs sm:text-sm font-bold text-white">
                                {topic.title}
                              </h4>
                              {topic.studied ? (
                                <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]">
                                  Studied ({completedCount}/5 Reviews Done)
                                </Badge>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className="text-neutral-500 border-neutral-700 text-[10px]"
                                >
                                  Unstudied
                                </Badge>
                              )}
                            </div>
                            {topic.studiedAt && (
                              <p className="text-[11px] text-neutral-400">
                                Initial study date: {new Date(topic.studiedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>

                          {!topic.studied && (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => markTopicStudied({ topicId: topic._id, studied: true })}
                              className="text-xs border-[#333333] hover:bg-emerald-500/20 hover:text-emerald-300 shrink-0"
                            >
                              <Check className="w-3 h-3 mr-1" />
                              Mark Studied
                            </Button>
                          )}
                        </div>

                        {/* 5 Stages Detail Grid */}
                        {topic.studied && schedules.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-[#222222]">
                            {[1, 3, 7, 14, 30].map((days) => {
                              const sch = schedules.find((s) => s.intervalDays === days);
                              const isDone = sch?.done;
                              const now = Date.now();
                              const isDue = sch && !sch.done && sch.dueAt <= now + 24 * 60 * 60 * 1000;
                              const isOverdue = sch && !sch.done && sch.dueAt < now;

                              return (
                                <div
                                  key={days}
                                  className={cn(
                                    "p-2.5 rounded-lg border flex flex-col justify-between gap-1.5 text-xs transition-all",
                                    isDone
                                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                                      : isOverdue
                                      ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                                      : isDue
                                      ? "bg-primary/10 border-primary/30 text-primary"
                                      : "bg-[#1E1E1E] border-[#2A2A2A] text-neutral-400"
                                  )}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono font-bold">{days} Day</span>
                                    {isDone ? (
                                      <Check className="w-3.5 h-3.5 stroke-[3] text-emerald-400" />
                                    ) : (
                                      <Clock className="w-3.5 h-3.5 opacity-60" />
                                    )}
                                  </div>

                                  <div className="text-[10px] opacity-80">
                                    {isDone
                                      ? `Done ${sch.doneAt ? new Date(sch.doneAt).toLocaleDateString() : ""}`
                                      : sch
                                      ? `Due ${new Date(sch.dueAt).toLocaleDateString()}`
                                      : "Pending"}
                                  </div>

                                  {sch && !isDone && (
                                    <button
                                      onClick={() => completeReview({ reviewScheduleId: sch._id })}
                                      className="mt-1 w-full py-1 rounded bg-[#2A2A2A] hover:bg-emerald-500/20 hover:text-emerald-300 text-[10px] font-semibold text-neutral-300 transition-colors cursor-pointer"
                                    >
                                      Mark Done
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Topic Modal */}
      <TopicModal
        isOpen={isTopicModalOpen}
        onClose={() => {
          setIsTopicModalOpen(false);
          setEditingTopic(null);
        }}
        onSave={handleSaveTopic}
        initialData={editingTopic}
        exams={course.exams as ExamItemData[]}
      />

      {/* Exam Modal */}
      <ExamModal
        isOpen={isExamModalOpen}
        onClose={() => {
          setIsExamModalOpen(false);
          setEditingExam(null);
        }}
        onSave={handleSaveExam}
        initialData={editingExam}
      />

      {/* Course Edit Modal */}
      <CourseModal
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        onSave={async (data) => {
          await updateCourse({
            courseId: course._id,
            patch: {
              code: data.code,
              name: data.name,
              credit: data.credit,
              trimesterId: data.trimesterId,
            },
          });
        }}
        initialData={course as CourseItemData}
        trimesters={trimesters as TrimesterItemData[]}
        defaultTrimesterId={course.trimesterId}
      />

      {/* Exam Topic Assignment Modal */}
      <ExamTopicAssignmentModal
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          setAssigningExam(null);
        }}
        exam={assigningExam}
        allTopics={course.topics as TopicItemData[]}
        onSave={async (examId, topicIds) => {
          await setExamTopics({ examId, topicIds });
        }}
      />
    </div>
  );
}
