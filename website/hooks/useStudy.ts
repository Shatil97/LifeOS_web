"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  TrimesterItemData,
  CourseItemData,
  ExamItemData,
  TopicItemData,
  ReviewScheduleItemData,
} from "@/components/modules/study-components";

export function useStudy(options?: {
  selectedTrimesterId?: Id<"trimesters">;
  courseId?: Id<"courses">;
}) {
  const { isAuthenticated } = useConvexAuth();
  const [selectedTrimesterId, setSelectedTrimesterId] = useState<
    Id<"trimesters"> | undefined
  >(options?.selectedTrimesterId);

  // Queries
  const trimestersRaw = useQuery(
    api.study.listTrimesters,
    isAuthenticated ? { includeArchived: false } : "skip"
  );

  const allTrimestersWithArchived = useQuery(
    api.study.listTrimesters,
    isAuthenticated ? { includeArchived: true } : "skip"
  );

  const coursesRaw = useQuery(
    api.study.listCourses,
    isAuthenticated ? { trimesterId: selectedTrimesterId } : "skip"
  );

  const dueReviewsRaw = useQuery(api.study.listDueReviews, isAuthenticated ? {} : "skip");
  const statsRaw = useQuery(
    api.study.getStudyStats,
    isAuthenticated ? { trimesterId: selectedTrimesterId } : "skip"
  );

  // Single Course Query (if courseId provided)
  const singleCourseData = useQuery(
    api.study.getCourse,
    options?.courseId ? { courseId: options.courseId } : "skip"
  );

  // Mutations
  const createTrimesterMutation = useMutation(api.study.createTrimester);
  const updateTrimesterMutation = useMutation(api.study.updateTrimester);
  const toggleArchiveTrimesterMutation = useMutation(
    api.study.toggleArchiveTrimester
  );
  const removeTrimesterMutation = useMutation(api.study.removeTrimester);

  const createCourseMutation = useMutation(api.study.createCourse);
  const updateCourseMutation = useMutation(api.study.updateCourse);
  const removeCourseMutation = useMutation(api.study.removeCourse);

  const createExamMutation = useMutation(api.study.createExam);
  const updateExamMutation = useMutation(api.study.updateExam);
  const removeExamMutation = useMutation(api.study.removeExam);

  const createTopicMutation = useMutation(api.study.createTopic);
  const updateTopicMutation = useMutation(api.study.updateTopic);
  const removeTopicMutation = useMutation(api.study.removeTopic);
  const markTopicStudiedMutation = useMutation(api.study.markTopicStudied);
  const completeReviewMutation = useMutation(api.study.completeReview);
  const setTopicExamsMutation = useMutation(api.study.setTopicExams);
  const setExamTopicsMutation = useMutation(api.study.setExamTopics);

  // Computed summary metrics
  const summaryStats = useMemo(() => {
    const courses = (coursesRaw || []) as CourseItemData[];
    const enrolledCredits = courses.reduce(
      (sum, c) => sum + (c.credit || 0),
      0
    );

    const totalTopics = courses.reduce(
      (sum, c) => sum + (c.totalTopics || 0),
      0
    );
    const totalStudied = courses.reduce(
      (sum, c) => sum + (c.studiedTopics || 0),
      0
    );

    const overallSyllabusProgress =
      totalTopics > 0 ? Math.round((totalStudied / totalTopics) * 100) : 0;

    const pendingReviewsCount = dueReviewsRaw?.counts?.totalDueNow ?? 0;

    return {
      enrolledCredits,
      totalCourses: courses.length,
      totalTopics,
      totalStudied,
      overallSyllabusProgress,
      pendingReviewsCount,
      upcomingExamsCount: statsRaw?.upcomingExamsCount ?? 0,
    };
  }, [coursesRaw, dueReviewsRaw, statsRaw]);


  const handleMarkTopicStudied = useCallback(
    async (topicId: Id<"topics">, studied: boolean) => {
      await markTopicStudiedMutation({
        topicId,
        studied,
      });
    },
    [markTopicStudiedMutation]
  );

  const handleCompleteReview = useCallback(
    async (reviewScheduleId: Id<"reviewSchedules">, done?: boolean) => {
      await completeReviewMutation({
        reviewScheduleId,
        done,
      });
    },
    [completeReviewMutation]
  );

  return {
    selectedTrimesterId,
    setSelectedTrimesterId,
    trimesters: (trimestersRaw || []) as TrimesterItemData[],
    allTrimesters: (allTrimestersWithArchived || []) as TrimesterItemData[],
    courses: (coursesRaw || []) as CourseItemData[],
    dueReviews: dueReviewsRaw,
    // Convenience: number of reviews due today for Today Command Center
    dueReviewsToday: dueReviewsRaw?.counts?.totalDueNow ?? 0,
    singleCourse: singleCourseData,
    summaryStats,
    handleMarkTopicStudied,
    handleCompleteReview,
    createTrimester: createTrimesterMutation,
    updateTrimester: updateTrimesterMutation,
    toggleArchiveTrimester: toggleArchiveTrimesterMutation,
    removeTrimester: removeTrimesterMutation,
    createCourse: createCourseMutation,
    updateCourse: updateCourseMutation,
    removeCourse: removeCourseMutation,
    createExam: createExamMutation,
    updateExam: updateExamMutation,
    removeExam: removeExamMutation,
    createTopic: createTopicMutation,
    updateTopic: updateTopicMutation,
    removeTopic: removeTopicMutation,
    markTopicStudied: markTopicStudiedMutation,
    completeReview: completeReviewMutation,
    setTopicExams: setTopicExamsMutation,
    setExamTopics: setExamTopicsMutation,
  };
}


