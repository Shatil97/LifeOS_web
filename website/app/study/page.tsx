"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  StudyStatsHeader,
  CourseCard,
  ReviewQueueDeck,
  ExamCountdownCard,
  TrimesterModal,
  CourseModal,
  CourseItemData,
  TrimesterItemData,
  ExamItemData,
  ReviewScheduleItemData,
} from "@/components/modules/study-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  Plus,
  Search,
  BookOpen,
  Calendar,
  Layers,
  RotateCcw,
  Sparkles,
  Archive,
  Grid,
  List,
  Edit2,
  Trash2,
  ChevronDown,
  CheckCircle2,
  CalendarDays,
  Clock,
  BookCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function StudyDashboardPage() {
  const [selectedTrimesterId, setSelectedTrimesterId] = useState<Id<"trimesters"> | undefined>(undefined);
  const [includeArchived, setIncludeArchived] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Modals state
  const [isTrimesterModalOpen, setIsTrimesterModalOpen] = useState(false);
  const [editingTrimester, setEditingTrimester] = useState<TrimesterItemData | null>(null);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseItemData | null>(null);

  // Convex Queries
  const trimesters = (useQuery(api.study.listTrimesters, { includeArchived }) || []) as TrimesterItemData[];
  
  // Set default selected trimester if not set yet
  const activeTrimester = useMemo(() => {
    if (selectedTrimesterId) {
      return trimesters.find((t: TrimesterItemData) => t._id === selectedTrimesterId) || trimesters[0];
    }
    return trimesters.find((t: TrimesterItemData) => !t.archived) || trimesters[0];
  }, [trimesters, selectedTrimesterId]);

  const currentTrimesterId = activeTrimester?._id;

  const courses = (useQuery(api.study.listCourses, {
    trimesterId: currentTrimesterId,
  }) || []) as CourseItemData[];

  const dueReviews = useQuery(api.study.listDueReviews, {}) || {
    all: [],
    overdue: [],
    dueToday: [],
    upcoming7Days: [],
    recentlyCompleted: [],
    counts: { overdue: 0, dueToday: 0, upcoming7Days: 0, totalDueNow: 0, completed: 0 },
  };

  const stats = useQuery(api.study.getStudyStats, {
    trimesterId: currentTrimesterId,
  }) || {
    totalCourses: 0,
    totalEnrolledCredits: 0,
    totalTopics: 0,
    studiedTopics: 0,
    syllabusProgress: 0,
    pendingReviewsDue: 0,
    completedReviews: 0,
    totalReviews: 0,
    upcomingExamsCount: 0,
    nextExam: null,
  };

  // Convex Mutations
  const createTrimester = useMutation(api.study.createTrimester);
  const updateTrimester = useMutation(api.study.updateTrimester);
  const toggleArchiveTrimester = useMutation(api.study.toggleArchiveTrimester);
  const removeTrimester = useMutation(api.study.removeTrimester);

  const createCourse = useMutation(api.study.createCourse);
  const updateCourse = useMutation(api.study.updateCourse);
  const removeCourse = useMutation(api.study.removeCourse);
  const completeReview = useMutation(api.study.completeReview);

  // Filter courses by search
  const filteredCourses = useMemo(() => {
    let list = courses as CourseItemData[];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q)
      );
    }
    return list;
  }, [courses, searchQuery]);

  // Aggregate upcoming exams across all active courses
  const upcomingExams = useMemo(() => {
    const list: { exam: ExamItemData; course: CourseItemData }[] = [];
    for (const course of courses as CourseItemData[]) {
      if (course.exams) {
        for (const exam of course.exams) {
          if (exam.date && exam.date >= Date.now()) {
            list.push({ exam, course });
          }
        }
      }
    }
    return list.sort((a, b) => (a.exam.date ?? 0) - (b.exam.date ?? 0));
  }, [courses]);

  // Trimester save handler
  const handleSaveTrimester = async (data: {
    name: string;
    startDate?: number;
    endDate?: number;
  }) => {
    if (editingTrimester) {
      await updateTrimester({
        trimesterId: editingTrimester._id,
        patch: {
          name: data.name,
          startDate: data.startDate,
          endDate: data.endDate,
        },
      });
      setEditingTrimester(null);
    } else {
      const newId = await createTrimester({
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
      });
      setSelectedTrimesterId(newId);
    }
  };

  // Course save handler
  const handleSaveCourse = async (data: {
    trimesterId: Id<"trimesters">;
    code: string;
    name: string;
    credit: number;
  }) => {
    if (editingCourse) {
      await updateCourse({
        courseId: editingCourse._id,
        patch: {
          code: data.code,
          name: data.name,
          credit: data.credit,
          trimesterId: data.trimesterId,
        },
      });
      setEditingCourse(null);
    } else {
      await createCourse({
        trimesterId: data.trimesterId,
        code: data.code,
        name: data.name,
        credit: data.credit,
      });
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0D0D0D] text-foreground overflow-hidden font-sans antialiased">
      {/* Sidebar Rail */}
      <Sidebar activeRoute="/study" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <TopBar
          title="Study & Spaced Repetition"
          breadcrumbs={[
            { label: "Life OS", href: "/today" },
            { label: "Study Management" },
          ]}
        />

        {/* Scrollable Body */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* Header Action Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    Academic Workspace
                  </h1>
                  <p className="text-xs text-neutral-400">
                    Trimester courses, syllabus mapping & automated 5-interval spaced recall
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingTrimester(null);
                  setIsTrimesterModalOpen(true);
                }}
                className="gap-1.5 text-xs bg-[#181818] border-[#2A2A2A] hover:bg-neutral-800 text-neutral-200"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Trimester</span>
              </Button>

              <Button
                size="sm"
                onClick={() => {
                  setEditingCourse(null);
                  setIsCourseModalOpen(true);
                }}
                className="gap-1.5 text-xs bg-primary text-black font-bold hover:bg-primary/90 shadow-xs"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Enroll Course</span>
              </Button>
            </div>
          </div>

          {/* Trimester Switcher Bar */}
          <div className="bg-[#141414] border border-[#242424] rounded-2xl p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar py-1">
              <span className="text-[11px] font-bold tracking-wider text-neutral-400 uppercase shrink-0 pl-1">
                Term:
              </span>
              {trimesters.length === 0 ? (
                <span className="text-xs text-neutral-400 italic">
                  No trimesters created yet. Click &quot;New Trimester&quot; to begin.
                </span>
              ) : (
                trimesters.map((t: TrimesterItemData) => {
                  const isSelected = activeTrimester?._id === t._id;
                  return (
                    <button
                      key={t._id}
                      onClick={() => setSelectedTrimesterId(t._id)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer",
                        isSelected
                          ? "bg-primary text-black shadow-xs font-bold"
                          : "bg-[#1E1E1E] text-neutral-300 hover:text-white hover:bg-[#282828] border border-[#2B2B2B]"
                      )}
                    >
                      <span>{t.name}</span>
                      {t.archived && (
                        <span className="text-[10px] opacity-75 font-normal">
                          (Archived)
                        </span>
                      )}
                      <span
                        className={cn(
                          "px-1.5 py-0.2 rounded-full text-[10px] font-mono",
                          isSelected
                            ? "bg-black/20 text-black font-bold"
                            : "bg-[#2A2A2A] text-neutral-400"
                        )}
                      >
                        {t.totalCredits ? `${t.totalCredits} cr` : "0 cr"}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Trimester Options */}
            {activeTrimester && (
              <div className="flex items-center gap-2 shrink-0 self-end md:self-auto border-t md:border-t-0 border-[#242424] pt-2 md:pt-0">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    setEditingTrimester(activeTrimester as TrimesterItemData);
                    setIsTrimesterModalOpen(true);
                  }}
                  className="text-xs text-neutral-400 hover:text-white"
                >
                  <Edit2 className="w-3 h-3 mr-1" />
                  Edit Term
                </Button>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => toggleArchiveTrimester({ trimesterId: activeTrimester._id })}
                  className="text-xs text-neutral-400 hover:text-white"
                >
                  <Archive className="w-3 h-3 mr-1" />
                  {activeTrimester.archived ? "Unarchive" : "Archive"}
                </Button>
              </div>
            )}
          </div>

          {/* Academic Stats Header */}
          <StudyStatsHeader
            enrolledCredits={stats.totalEnrolledCredits}
            syllabusProgress={stats.syllabusProgress}
            pendingReviews={stats.pendingReviewsDue}
            totalCourses={stats.totalCourses}
            upcomingExamsCount={upcomingExams.length}
          />

          {/* Spaced Repetition Due Queue Deck */}
          <section className="space-y-3">
            <ReviewQueueDeck
              reviews={dueReviews.all as ReviewScheduleItemData[]}
              onCompleteReview={(id) => completeReview({ reviewScheduleId: id })}
            />
          </section>

          {/* Upcoming Exams Timeline / Countdown Grid */}
          {upcomingExams.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-sky-400" />
                  <h3 className="text-sm font-bold text-white">
                    Upcoming Exams & Tests Countdown
                  </h3>
                </div>
                <span className="text-xs text-neutral-400 font-mono">
                  {upcomingExams.length} scheduled
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {upcomingExams.slice(0, 3).map(({ exam, course }) => (
                  <ExamCountdownCard
                    key={exam._id}
                    exam={exam}
                    courseCode={course.code}
                    courseName={course.name}
                    courseId={course._id}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Courses List / Grid Section */}
          <section className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222222] pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-bold text-white">
                  Enrolled Courses ({filteredCourses.length})
                </h3>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter courses..."
                    className="bg-[#181818] border-[#2A2A2A] pl-8 text-xs text-white h-8 w-44 sm:w-56"
                  />
                </div>

                {/* Grid / List Switcher */}
                <div className="flex items-center bg-[#181818] border border-[#282828] rounded-lg p-0.5">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "p-1.5 rounded-md text-xs transition-colors cursor-pointer",
                      viewMode === "grid"
                        ? "bg-[#292929] text-white"
                        : "text-neutral-400 hover:text-white"
                    )}
                  >
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "p-1.5 rounded-md text-xs transition-colors cursor-pointer",
                      viewMode === "list"
                        ? "bg-[#292929] text-white"
                        : "text-neutral-400 hover:text-white"
                    )}
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Courses View */}
            {filteredCourses.length === 0 ? (
              <div className="bg-[#141414] border border-dashed border-[#262626] rounded-2xl p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#1C1C1C] border border-[#292929] flex items-center justify-center text-neutral-400 mx-auto">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">No courses in this trimester</h4>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                    Enroll your first university course to structure topics, track midterm/final exams, and automate spaced repetition reviews.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingCourse(null);
                    setIsCourseModalOpen(true);
                  }}
                  className="bg-primary text-black font-semibold hover:bg-primary/90 text-xs"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Enroll First Course
                </Button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course._id}
                    course={course}
                    onEdit={(c) => {
                      setEditingCourse(c);
                      setIsCourseModalOpen(true);
                    }}
                    onDelete={(id) => removeCourse({ courseId: id })}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredCourses.map((course) => (
                  <div
                    key={course._id}
                    className="bg-[#181818] border border-[#262626] hover:border-[#333333] p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-[#242424] text-primary border border-primary/20">
                        {course.code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/study/${course._id}`}
                          className="text-sm font-bold text-white hover:text-primary transition-colors truncate block"
                        >
                          {course.name}
                        </Link>
                        <p className="text-xs text-neutral-400">
                          {course.credit.toFixed(1)} Credits • {course.totalTopics ?? 0} Topics •{" "}
                          <span className="text-emerald-400 font-mono">
                            {course.syllabusProgress ?? 0}% Syllabus
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Link
                        href={`/study/${course._id}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Open Workspace →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Trimester Modal */}
      <TrimesterModal
        isOpen={isTrimesterModalOpen}
        onClose={() => {
          setIsTrimesterModalOpen(false);
          setEditingTrimester(null);
        }}
        onSave={handleSaveTrimester}
        initialData={editingTrimester}
      />

      {/* Course Modal */}
      <CourseModal
        isOpen={isCourseModalOpen}
        onClose={() => {
          setIsCourseModalOpen(false);
          setEditingCourse(null);
        }}
        onSave={handleSaveCourse}
        initialData={editingCourse}
        trimesters={trimesters as TrimesterItemData[]}
        defaultTrimesterId={currentTrimesterId}
      />
    </div>
  );
}
