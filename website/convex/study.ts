import { internalMutation, mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";
import { Doc, Id } from "./_generated/dataModel";
import { MutationCtx } from "./_generated/server";

/** Throws unless every exam or topic belongs to one of the user's courses. */
async function assertOwnedViaCourse(
  ctx: MutationCtx,
  userId: Id<"users">,
  ids: Id<"exams" | "topics">[]
) {
  for (const id of ids) {
    const doc = await ctx.db.get(id);
    const course = doc && (await ctx.db.get(doc.courseId));
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Exam or topic not found or permission denied",
      });
    }
  }
}

// 5 intervals in milliseconds:
// 1 Day   = 86,400,000 ms
// 3 Days  = 259,200,000 ms
// 7 Days  = 604,800,000 ms
// 14 Days = 1,209,600,000 ms
// 30 Days = 2,592,000,000 ms
const INTERVAL_DAYS = [1, 3, 7, 14, 30] as const;
const INTERVAL_OFFSETS: Record<number, number> = {
  1: 1 * 24 * 60 * 60 * 1000,
  3: 3 * 24 * 60 * 60 * 1000,
  7: 7 * 24 * 60 * 60 * 1000,
  14: 14 * 24 * 60 * 60 * 1000,
  30: 30 * 24 * 60 * 60 * 1000,
};

export const examTypeValidator = v.union(
  v.literal("mid"),
  v.literal("final"),
  v.literal("ct")
);

// ============================================================================
// Queries
// ============================================================================

/**
 * List all trimesters for the current user
 */
export const listTrimesters = query({
  args: {
    includeArchived: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const trimesters = await ctx.db
      .query("trimesters")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const filtered = args.includeArchived
      ? trimesters
      : trimesters.filter((t) => !t.archived);

    // Enrich with course count & total credits
    const enriched = await Promise.all(
      filtered.map(async (trimester) => {
        const courses = await ctx.db
          .query("courses")
          .withIndex("by_trimester", (q) => q.eq("trimesterId", trimester._id))
          .collect();

        const totalCredits = courses.reduce((sum, c) => sum + (c.credit || 0), 0);

        return {
          ...trimester,
          courseCount: courses.length,
          totalCredits,
        };
      })
    );

    // Sort by creation time desc / startDate
    return enriched.sort((a, b) => {
      if (a.startDate && b.startDate) return b.startDate - a.startDate;
      return b._creationTime - a._creationTime;
    });
  },
});

/**
 * Get a single trimester by ID
 */
export const getTrimester = query({
  args: {
    trimesterId: v.id("trimesters"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const trimester = await ctx.db.get(args.trimesterId);
    if (!trimester || trimester.userId !== userId) {
      return null;
    }
    return trimester;
  },
});

/**
 * List courses with calculated progress for mid, final, and CTs
 */
export const listCourses = query({
  args: {
    trimesterId: v.optional(v.id("trimesters")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    let courses: Doc<"courses">[] = [];
    if (args.trimesterId) {
      const trimester = await ctx.db.get(args.trimesterId);
      if (!trimester || trimester.userId !== userId) {
        return [];
      }
      courses = await ctx.db
        .query("courses")
        .withIndex("by_trimester", (q) => q.eq("trimesterId", args.trimesterId!))
        .filter((q) => q.eq(q.field("userId"), userId))
        .collect();
    } else {
      courses = await ctx.db
        .query("courses")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
    }

    const enrichedCourses = await Promise.all(
      courses.map(async (course) => {
        // Fetch topics for this course
        const topics = await ctx.db
          .query("topics")
          .withIndex("by_course", (q) => q.eq("courseId", course._id))
          .collect();

        const totalTopics = topics.length;
        const studiedTopics = topics.filter((t) => t.studied).length;
        const syllabusProgress =
          totalTopics > 0 ? Math.round((studiedTopics / totalTopics) * 100) : 0;

        // Fetch exams for this course
        const exams = await ctx.db
          .query("exams")
          .withIndex("by_course", (q) => q.eq("courseId", course._id))
          .collect();

        // For each exam, compute coverage (% of linked topics studied)
        const enrichedExams = await Promise.all(
          exams.map(async (exam) => {
            const examTopicLinks = await ctx.db
              .query("examTopics")
              .withIndex("by_exam", (q) => q.eq("examId", exam._id))
              .collect();

            const linkedTopicIds = new Set(examTopicLinks.map((l) => l.topicId));
            const linkedTopics = topics.filter((t) => linkedTopicIds.has(t._id));

            const total = linkedTopics.length;
            const studied = linkedTopics.filter((t) => t.studied).length;
            const progress = total > 0 ? Math.round((studied / total) * 100) : 0;

            return {
              ...exam,
              totalTopics: total,
              studiedTopics: studied,
              progress,
            };
          })
        );

        const midExam = enrichedExams.find((e) => e.type === "mid");
        const finalExam = enrichedExams.find((e) => e.type === "final");
        const ctExams = enrichedExams.filter((e) => e.type === "ct");

        const midProgress = midExam ? midExam.progress : null;
        const finalProgress = finalExam ? finalExam.progress : null;
        const ctProgress =
          ctExams.length > 0
            ? Math.round(
                ctExams.reduce((sum, e) => sum + e.progress, 0) / ctExams.length
              )
            : null;

        // Find upcoming exam date
        const now = Date.now();
        const upcomingExams = enrichedExams
          .filter((e) => e.date && e.date >= now)
          .sort((a, b) => (a.date ?? 0) - (b.date ?? 0));
        const nextExam = upcomingExams[0] || null;

        return {
          ...course,
          totalTopics,
          studiedTopics,
          syllabusProgress,
          exams: enrichedExams,
          midProgress,
          finalProgress,
          ctProgress,
          nextExam,
        };
      })
    );

    return enrichedCourses;
  },
});

/**
 * Get a single course with full topic hierarchy, exam mappings, and review ladder
 */
export const getCourse = query({
  args: {
    courseId: v.id("courses"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const course = await ctx.db.get(args.courseId);
    if (!course || course.userId !== userId) {
      return null;
    }

    const trimester = await ctx.db.get(course.trimesterId);

    // Fetch exams
    const exams = await ctx.db
      .query("exams")
      .withIndex("by_course", (q) => q.eq("courseId", course._id))
      .collect();

    // Fetch topics
    const topics = await ctx.db
      .query("topics")
      .withIndex("by_course", (q) => q.eq("courseId", course._id))
      .collect();

    // Fetch all examTopics links for these exams
    const allExamLinks = await Promise.all(
      exams.map(async (exam) => {
        const links = await ctx.db
          .query("examTopics")
          .withIndex("by_exam", (q) => q.eq("examId", exam._id))
          .collect();
        return { examId: exam._id, links };
      })
    );

    const topicToExamMap = new Map<Id<"topics">, Id<"exams">[]>();
    for (const { examId, links } of allExamLinks) {
      for (const link of links) {
        const existing = topicToExamMap.get(link.topicId) || [];
        existing.push(examId);
        topicToExamMap.set(link.topicId, existing);
      }
    }

    // Enrich topics with review ladder schedules and linked exams
    const enrichedTopics = await Promise.all(
      topics.map(async (topic) => {
        const reviewSchedules = await ctx.db
          .query("reviewSchedules")
          .withIndex("by_topic", (q) => q.eq("topicId", topic._id))
          .collect();

        // Sort schedules by interval
        reviewSchedules.sort((a, b) => a.intervalDays - b.intervalDays);

        const linkedExamIds = topicToExamMap.get(topic._id) || [];
        const linkedExams = exams.filter((e) => linkedExamIds.includes(e._id));

        return {
          ...topic,
          linkedExamIds,
          linkedExams,
          reviewSchedules,
        };
      })
    );

    // Enrich exams with progress and topic list
    const enrichedExams = exams.map((exam) => {
      const examLinks =
        allExamLinks.find((e) => e.examId === exam._id)?.links || [];
      const linkedTopicIds = new Set(examLinks.map((l) => l.topicId));
      const examTopicsList = enrichedTopics.filter((t) =>
        linkedTopicIds.has(t._id)
      );

      const total = examTopicsList.length;
      const studied = examTopicsList.filter((t) => t.studied).length;
      const progress = total > 0 ? Math.round((studied / total) * 100) : 0;

      return {
        ...exam,
        totalTopics: total,
        studiedTopics: studied,
        progress,
        topicIds: Array.from(linkedTopicIds),
      };
    });

    const totalTopics = topics.length;
    const studiedTopics = topics.filter((t) => t.studied).length;
    const syllabusProgress =
      totalTopics > 0 ? Math.round((studiedTopics / totalTopics) * 100) : 0;

    return {
      ...course,
      trimester,
      topics: enrichedTopics,
      exams: enrichedExams,
      totalTopics,
      studiedTopics,
      syllabusProgress,
    };
  },
});

/**
 * Spaced Repetition Queue: List all due reviews across all user courses
 */
export const listDueReviews = query({
  args: {
    courseId: v.optional(v.id("courses")),
    trimesterId: v.optional(v.id("trimesters")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    // Fetch user courses
    let courses: Doc<"courses">[] = [];
    if (args.courseId) {
      const course = await ctx.db.get(args.courseId);
      if (course && course.userId === userId) {
        courses = [course];
      }
    } else if (args.trimesterId) {
      courses = await ctx.db
        .query("courses")
        .withIndex("by_trimester", (q) => q.eq("trimesterId", args.trimesterId!))
        .filter((q) => q.eq(q.field("userId"), userId))
        .collect();
    } else {
      courses = await ctx.db
        .query("courses")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
    }

    const courseMap = new Map(courses.map((c) => [c._id, c]));

    // Fetch all topics for these courses
    const allTopics = await Promise.all(
      courses.map(async (c) => {
        return await ctx.db
          .query("topics")
          .withIndex("by_course", (q) => q.eq("courseId", c._id))
          .collect();
      })
    );

    const topicsFlat = allTopics.flat();
    const topicMap = new Map(topicsFlat.map((t) => [t._id, t]));

    // Fetch review schedules for each topic
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startOfTodayMs = startOfToday.getTime();
    const endOfTodayMs = startOfTodayMs + 24 * 60 * 60 * 1000 - 1;
    const next7DaysMs = endOfTodayMs + 7 * 24 * 60 * 60 * 1000;

    const allSchedules = await Promise.all(
      topicsFlat.map(async (t) => {
        return await ctx.db
          .query("reviewSchedules")
          .withIndex("by_topic", (q) => q.eq("topicId", t._id))
          .collect();
      })
    );

    const schedulesFlat = allSchedules.flat();

    // Map and categorize
    const enriched = schedulesFlat.map((sch) => {
      const topic = topicMap.get(sch.topicId);
      const course = topic ? courseMap.get(topic.courseId) : undefined;

      const isOverdue = !sch.done && sch.dueAt < startOfTodayMs;
      const isDueToday =
        !sch.done && sch.dueAt >= startOfTodayMs && sch.dueAt <= endOfTodayMs;
      const isUpcoming7Days =
        !sch.done && sch.dueAt > endOfTodayMs && sch.dueAt <= next7DaysMs;
      const isCompleted = sch.done;

      return {
        ...sch,
        topicTitle: topic?.title || "Untitled Topic",
        topicStudiedAt: topic?.studiedAt,
        courseId: course?._id,
        courseCode: course?.code || "COURSE",
        courseName: course?.name || "Untitled Course",
        isOverdue,
        isDueToday,
        isUpcoming7Days,
        isCompleted,
      };
    });

    const overdue = enriched
      .filter((r) => r.isOverdue)
      .sort((a, b) => a.dueAt - b.dueAt);

    const dueToday = enriched
      .filter((r) => r.isDueToday)
      .sort((a, b) => a.dueAt - b.dueAt);

    const upcoming7Days = enriched
      .filter((r) => r.isUpcoming7Days)
      .sort((a, b) => a.dueAt - b.dueAt);

    const recentlyCompleted = enriched
      .filter((r) => r.isCompleted)
      .sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0))
      .slice(0, 10);

    return {
      all: enriched.sort((a, b) => a.dueAt - b.dueAt),
      overdue,
      dueToday,
      upcoming7Days,
      recentlyCompleted,
      counts: {
        overdue: overdue.length,
        dueToday: dueToday.length,
        upcoming7Days: upcoming7Days.length,
        totalDueNow: overdue.length + dueToday.length,
        completed: enriched.filter((r) => r.isCompleted).length,
      },
    };
  },
});

/**
 * Academic Stats for Dashboard
 */
export const getStudyStats = query({
  args: {
    trimesterId: v.optional(v.id("trimesters")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    // Get courses for target or active trimester
    let courses: Doc<"courses">[] = [];
    if (args.trimesterId) {
      courses = await ctx.db
        .query("courses")
        .withIndex("by_trimester", (q) => q.eq("trimesterId", args.trimesterId!))
        .filter((q) => q.eq(q.field("userId"), userId))
        .collect();
    } else {
      // Find active trimester first
      const activeTrimester = await ctx.db
        .query("trimesters")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .filter((q) => q.eq(q.field("archived"), false))
        .first();

      if (activeTrimester) {
        courses = await ctx.db
          .query("courses")
          .withIndex("by_trimester", (q) =>
            q.eq("trimesterId", activeTrimester._id)
          )
          .collect();
      } else {
        courses = await ctx.db
          .query("courses")
          .withIndex("by_user", (q) => q.eq("userId", userId))
          .collect();
      }
    }

    const totalEnrolledCredits = courses.reduce(
      (sum, c) => sum + (c.credit || 0),
      0
    );

    // Fetch topics
    const allTopics = await Promise.all(
      courses.map(async (c) => {
        return await ctx.db
          .query("topics")
          .withIndex("by_course", (q) => q.eq("courseId", c._id))
          .collect();
      })
    );

    const topicsFlat = allTopics.flat();
    const totalTopics = topicsFlat.length;
    const studiedTopics = topicsFlat.filter((t) => t.studied).length;
    const syllabusProgress =
      totalTopics > 0 ? Math.round((studiedTopics / totalTopics) * 100) : 0;

    // Review counts
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const endOfTodayMs = endOfToday.getTime();

    const allSchedules = await Promise.all(
      topicsFlat.map(async (t) => {
        return await ctx.db
          .query("reviewSchedules")
          .withIndex("by_topic", (q) => q.eq("topicId", t._id))
          .collect();
      })
    );

    const schedulesFlat = allSchedules.flat();
    const pendingReviewsDue = schedulesFlat.filter(
      (s) => !s.done && s.dueAt <= endOfTodayMs
    ).length;

    const completedReviews = schedulesFlat.filter((s) => s.done).length;

    // Upcoming exams
    const now = Date.now();
    const allExams = await Promise.all(
      courses.map(async (c) => {
        return await ctx.db
          .query("exams")
          .withIndex("by_course", (q) => q.eq("courseId", c._id))
          .collect();
      })
    );

    const examsFlat = allExams.flat();
    const upcomingExams = examsFlat
      .filter((e) => e.date && e.date >= now)
      .sort((a, b) => (a.date ?? 0) - (b.date ?? 0));

    return {
      totalCourses: courses.length,
      totalEnrolledCredits,
      totalTopics,
      studiedTopics,
      syllabusProgress,
      pendingReviewsDue,
      completedReviews,
      totalReviews: schedulesFlat.length,
      upcomingExamsCount: upcomingExams.length,
      nextExam: upcomingExams[0] || null,
    };
  },
});

// ============================================================================
// Mutations
// ============================================================================

// ---------- TRIMESTERS ----------

export const createTrimester = mutation({
  args: {
    name: v.string(),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const trimesterId = await ctx.db.insert("trimesters", {
      userId,
      name: args.name.trim(),
      startDate: args.startDate,
      endDate: args.endDate,
      archived: false,
    });

    return trimesterId;
  },
});

export const updateTrimester = mutation({
  args: {
    trimesterId: v.id("trimesters"),
    patch: v.object({
      name: v.optional(v.string()),
      startDate: v.optional(v.number()),
      endDate: v.optional(v.number()),
      archived: v.optional(v.boolean()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const existing = await ctx.db.get(args.trimesterId);
    if (!existing || existing.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Trimester not found or permission denied",
      });
    }

    await ctx.db.patch(args.trimesterId, {
      ...(args.patch.name !== undefined && { name: args.patch.name.trim() }),
      ...(args.patch.startDate !== undefined && {
        startDate: args.patch.startDate,
      }),
      ...(args.patch.endDate !== undefined && { endDate: args.patch.endDate }),
      ...(args.patch.archived !== undefined && {
        archived: args.patch.archived,
      }),
    });
  },
});

export const toggleArchiveTrimester = mutation({
  args: {
    trimesterId: v.id("trimesters"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const existing = await ctx.db.get(args.trimesterId);
    if (!existing || existing.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Trimester not found or permission denied",
      });
    }

    await ctx.db.patch(args.trimesterId, {
      archived: !existing.archived,
    });
  },
});

export const removeTrimester = mutation({
  args: {
    trimesterId: v.id("trimesters"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const existing = await ctx.db.get(args.trimesterId);
    if (!existing || existing.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Trimester not found or permission denied",
      });
    }

    // Cascade delete courses
    const courses = await ctx.db
      .query("courses")
      .withIndex("by_trimester", (q) => q.eq("trimesterId", args.trimesterId))
      .collect();

    for (const course of courses) {
      // Exams
      const exams = await ctx.db
        .query("exams")
        .withIndex("by_course", (q) => q.eq("courseId", course._id))
        .collect();
      for (const exam of exams) {
        const links = await ctx.db
          .query("examTopics")
          .withIndex("by_exam", (q) => q.eq("examId", exam._id))
          .collect();
        for (const link of links) await ctx.db.delete(link._id);
        await ctx.db.delete(exam._id);
      }

      // Topics
      const topics = await ctx.db
        .query("topics")
        .withIndex("by_course", (q) => q.eq("courseId", course._id))
        .collect();
      for (const topic of topics) {
        const links = await ctx.db
          .query("examTopics")
          .withIndex("by_topic", (q) => q.eq("topicId", topic._id))
          .collect();
        for (const link of links) await ctx.db.delete(link._id);

        const schedules = await ctx.db
          .query("reviewSchedules")
          .withIndex("by_topic", (q) => q.eq("topicId", topic._id))
          .collect();
        for (const s of schedules) await ctx.db.delete(s._id);

        await ctx.db.delete(topic._id);
      }

      await ctx.db.delete(course._id);
    }

    await ctx.db.delete(args.trimesterId);
  },
});

// ---------- COURSES ----------

export const createCourse = mutation({
  args: {
    trimesterId: v.id("trimesters"),
    code: v.string(),
    name: v.string(),
    credit: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const trimester = await ctx.db.get(args.trimesterId);
    if (!trimester || trimester.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Trimester not found or permission denied",
      });
    }

    const courseId = await ctx.db.insert("courses", {
      userId,
      trimesterId: args.trimesterId,
      code: args.code.trim().toUpperCase(),
      name: args.name.trim(),
      credit: args.credit,
    });

    return courseId;
  },
});

export const updateCourse = mutation({
  args: {
    courseId: v.id("courses"),
    patch: v.object({
      code: v.optional(v.string()),
      name: v.optional(v.string()),
      credit: v.optional(v.number()),
      trimesterId: v.optional(v.id("trimesters")),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const existing = await ctx.db.get(args.courseId);
    if (!existing || existing.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Course not found or permission denied",
      });
    }

    if (args.patch.trimesterId) {
      const trimester = await ctx.db.get(args.patch.trimesterId);
      if (!trimester || trimester.userId !== userId) {
        throw new ConvexError({
          code: "UNAUTHORIZED",
          message: "Target trimester not found or permission denied",
        });
      }
    }

    await ctx.db.patch(args.courseId, {
      ...(args.patch.code !== undefined && {
        code: args.patch.code.trim().toUpperCase(),
      }),
      ...(args.patch.name !== undefined && { name: args.patch.name.trim() }),
      ...(args.patch.credit !== undefined && { credit: args.patch.credit }),
      ...(args.patch.trimesterId !== undefined && {
        trimesterId: args.patch.trimesterId,
      }),
    });
  },
});

export const removeCourse = mutation({
  args: {
    courseId: v.id("courses"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const existing = await ctx.db.get(args.courseId);
    if (!existing || existing.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Course not found or permission denied",
      });
    }

    // Delete exams & links
    const exams = await ctx.db
      .query("exams")
      .withIndex("by_course", (q) => q.eq("courseId", args.courseId))
      .collect();
    for (const exam of exams) {
      const links = await ctx.db
        .query("examTopics")
        .withIndex("by_exam", (q) => q.eq("examId", exam._id))
        .collect();
      for (const link of links) await ctx.db.delete(link._id);
      await ctx.db.delete(exam._id);
    }

    // Delete topics, schedules & links
    const topics = await ctx.db
      .query("topics")
      .withIndex("by_course", (q) => q.eq("courseId", args.courseId))
      .collect();
    for (const topic of topics) {
      const links = await ctx.db
        .query("examTopics")
        .withIndex("by_topic", (q) => q.eq("topicId", topic._id))
        .collect();
      for (const link of links) await ctx.db.delete(link._id);

      const schedules = await ctx.db
        .query("reviewSchedules")
        .withIndex("by_topic", (q) => q.eq("topicId", topic._id))
        .collect();
      for (const s of schedules) await ctx.db.delete(s._id);

      await ctx.db.delete(topic._id);
    }

    await ctx.db.delete(args.courseId);
  },
});

// ---------- EXAMS ----------

export const createExam = mutation({
  args: {
    courseId: v.id("courses"),
    type: examTypeValidator,
    label: v.optional(v.string()),
    date: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const course = await ctx.db.get(args.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Course not found or permission denied",
      });
    }

    const examId = await ctx.db.insert("exams", {
      courseId: args.courseId,
      type: args.type,
      label: args.label ? args.label.trim() : undefined,
      date: args.date,
    });

    return examId;
  },
});

export const updateExam = mutation({
  args: {
    examId: v.id("exams"),
    patch: v.object({
      type: v.optional(examTypeValidator),
      label: v.optional(v.string()),
      date: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const exam = await ctx.db.get(args.examId);
    if (!exam) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Exam not found" });
    }
    const course = await ctx.db.get(exam.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    await ctx.db.patch(args.examId, {
      ...(args.patch.type !== undefined && { type: args.patch.type }),
      ...(args.patch.label !== undefined && {
        label: args.patch.label ? args.patch.label.trim() : undefined,
      }),
      ...(args.patch.date !== undefined && { date: args.patch.date }),
    });
  },
});

export const removeExam = mutation({
  args: {
    examId: v.id("exams"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const exam = await ctx.db.get(args.examId);
    if (!exam) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Exam not found" });
    }
    const course = await ctx.db.get(exam.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    // Delete topic mappings for this exam
    const links = await ctx.db
      .query("examTopics")
      .withIndex("by_exam", (q) => q.eq("examId", args.examId))
      .collect();
    for (const link of links) {
      await ctx.db.delete(link._id);
    }

    await ctx.db.delete(args.examId);
  },
});

// ---------- TOPICS & SPACED REPETITION ENGINE ----------

export const createTopic = mutation({
  args: {
    courseId: v.id("courses"),
    title: v.string(),
    studied: v.optional(v.boolean()),
    examIds: v.optional(v.array(v.id("exams"))),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const course = await ctx.db.get(args.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Course not found or permission denied",
      });
    }

    await assertOwnedViaCourse(ctx, userId, args.examIds ?? []);

    const isStudied = args.studied ?? false;
    const now = Date.now();

    const topicId = await ctx.db.insert("topics", {
      courseId: args.courseId,
      title: args.title.trim(),
      studied: isStudied,
      studiedAt: isStudied ? now : undefined,
    });

    // Link exams if provided
    if (args.examIds && args.examIds.length > 0) {
      for (const examId of args.examIds) {
        await ctx.db.insert("examTopics", {
          examId,
          topicId,
        });
      }
    }

    // If marked studied upon creation, generate 5-stage spaced repetition schedule
    if (isStudied) {
      for (const days of INTERVAL_DAYS) {
        const offset = INTERVAL_OFFSETS[days];
        await ctx.db.insert("reviewSchedules", {
          topicId,
          intervalDays: days,
          dueAt: now + offset,
          done: false,
        });
      }
    }

    return topicId;
  },
});

export const updateTopic = mutation({
  args: {
    topicId: v.id("topics"),
    patch: v.object({
      title: v.optional(v.string()),
      courseId: v.optional(v.id("courses")),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const topic = await ctx.db.get(args.topicId);
    if (!topic) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Topic not found" });
    }
    const course = await ctx.db.get(topic.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    if (args.patch.courseId) {
      const target = await ctx.db.get(args.patch.courseId);
      if (!target || target.userId !== userId) {
        throw new ConvexError({
          code: "UNAUTHORIZED",
          message: "Target course not found or permission denied",
        });
      }
    }

    await ctx.db.patch(args.topicId, {
      ...(args.patch.title !== undefined && {
        title: args.patch.title.trim(),
      }),
      ...(args.patch.courseId !== undefined && {
        courseId: args.patch.courseId,
      }),
    });
  },
});

export const removeTopic = mutation({
  args: {
    topicId: v.id("topics"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const topic = await ctx.db.get(args.topicId);
    if (!topic) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Topic not found" });
    }
    const course = await ctx.db.get(topic.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    // Delete exam mappings
    const links = await ctx.db
      .query("examTopics")
      .withIndex("by_topic", (q) => q.eq("topicId", args.topicId))
      .collect();
    for (const link of links) {
      await ctx.db.delete(link._id);
    }

    // Delete review schedules
    const schedules = await ctx.db
      .query("reviewSchedules")
      .withIndex("by_topic", (q) => q.eq("topicId", args.topicId))
      .collect();
    for (const schedule of schedules) {
      await ctx.db.delete(schedule._id);
    }

    await ctx.db.delete(args.topicId);
  },
});

/**
 * Toggle or set topic studied status.
 * Automatically provisions 5 spaced review schedules (1d, 3d, 7d, 14d, 30d) on studied = true,
 * or clears review schedules when studied = false.
 */
export const markTopicStudied = mutation({
  args: {
    topicId: v.id("topics"),
    studied: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const topic = await ctx.db.get(args.topicId);
    if (!topic) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Topic not found" });
    }
    const course = await ctx.db.get(topic.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    const now = Date.now();

    if (args.studied) {
      await ctx.db.patch(args.topicId, {
        studied: true,
        studiedAt: topic.studiedAt || now,
      });

      // Check if review schedules already exist
      const existingSchedules = await ctx.db
        .query("reviewSchedules")
        .withIndex("by_topic", (q) => q.eq("topicId", args.topicId))
        .collect();

      if (existingSchedules.length === 0) {
        const baseTime = topic.studiedAt || now;
        for (const days of INTERVAL_DAYS) {
          const offset = INTERVAL_OFFSETS[days];
          await ctx.db.insert("reviewSchedules", {
            topicId: args.topicId,
            intervalDays: days,
            dueAt: baseTime + offset,
            done: false,
          });
        }
      }
    } else {
      // Unmark studied
      await ctx.db.patch(args.topicId, {
        studied: false,
        studiedAt: undefined,
      });

      // Clear review schedules
      const existingSchedules = await ctx.db
        .query("reviewSchedules")
        .withIndex("by_topic", (q) => q.eq("topicId", args.topicId))
        .collect();

      for (const schedule of existingSchedules) {
        await ctx.db.delete(schedule._id);
      }
    }
  },
});

/**
 * Link a topic to an exam
 */
export const linkExamTopic = mutation({
  args: {
    examId: v.id("exams"),
    topicId: v.id("topics"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const exam = await ctx.db.get(args.examId);
    const topic = await ctx.db.get(args.topicId);
    if (!exam || !topic) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Exam or topic not found",
      });
    }

    const course = await ctx.db.get(exam.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    await assertOwnedViaCourse(ctx, userId, [args.topicId]);

    // Check if already linked
    const existing = await ctx.db
      .query("examTopics")
      .withIndex("by_exam", (q) => q.eq("examId", args.examId))
      .filter((q) => q.eq(q.field("topicId"), args.topicId))
      .first();

    if (!existing) {
      await ctx.db.insert("examTopics", {
        examId: args.examId,
        topicId: args.topicId,
      });
    }
  },
});

/**
 * Unlink a topic from an exam
 */
export const unlinkExamTopic = mutation({
  args: {
    examId: v.id("exams"),
    topicId: v.id("topics"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const exam = await ctx.db.get(args.examId);
    if (!exam) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Exam not found" });
    }
    const course = await ctx.db.get(exam.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    const existing = await ctx.db
      .query("examTopics")
      .withIndex("by_exam", (q) => q.eq("examId", args.examId))
      .filter((q) => q.eq(q.field("topicId"), args.topicId))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
    }
  },
});

/**
 * Batch set exams for a specific topic
 */
export const setTopicExams = mutation({
  args: {
    topicId: v.id("topics"),
    examIds: v.array(v.id("exams")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const topic = await ctx.db.get(args.topicId);
    if (!topic) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Topic not found" });
    }
    const course = await ctx.db.get(topic.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    await assertOwnedViaCourse(ctx, userId, args.examIds);

    // Delete current links for this topic
    const currentLinks = await ctx.db
      .query("examTopics")
      .withIndex("by_topic", (q) => q.eq("topicId", args.topicId))
      .collect();

    for (const link of currentLinks) {
      await ctx.db.delete(link._id);
    }

    // Insert new links
    for (const examId of args.examIds) {
      await ctx.db.insert("examTopics", {
        examId,
        topicId: args.topicId,
      });
    }
  },
});

/**
 * Batch set topics assigned to a specific exam
 */
export const setExamTopics = mutation({
  args: {
    examId: v.id("exams"),
    topicIds: v.array(v.id("topics")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const exam = await ctx.db.get(args.examId);
    if (!exam) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Exam not found" });
    }
    const course = await ctx.db.get(exam.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    await assertOwnedViaCourse(ctx, userId, args.topicIds);

    // Delete current links for this exam
    const currentLinks = await ctx.db
      .query("examTopics")
      .withIndex("by_exam", (q) => q.eq("examId", args.examId))
      .collect();

    for (const link of currentLinks) {
      await ctx.db.delete(link._id);
    }

    // Insert new links
    for (const topicId of args.topicIds) {
      await ctx.db.insert("examTopics", {
        examId: args.examId,
        topicId,
      });
    }
  },
});

/**
 * Complete or toggle a spaced repetition interval review
 */
export const completeReview = mutation({
  args: {
    reviewScheduleId: v.id("reviewSchedules"),
    done: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const schedule = await ctx.db.get(args.reviewScheduleId);
    if (!schedule) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Review schedule not found",
      });
    }

    const topic = await ctx.db.get(schedule.topicId);
    if (!topic) {
      throw new ConvexError({ code: "NOT_FOUND", message: "Topic not found" });
    }

    const course = await ctx.db.get(topic.courseId);
    if (!course || course.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Permission denied",
      });
    }

    const isDone = args.done ?? !schedule.done;
    const now = Date.now();

    await ctx.db.patch(args.reviewScheduleId, {
      done: isDone,
      doneAt: isDone ? now : undefined,
    });
  },
});

/**
 * Scan due review schedules for the hourly cron job
 */
export const checkDueReviews = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const dueReviews = await ctx.db
      .query("reviewSchedules")
      .withIndex("by_due")
      .filter((q) =>
        q.and(q.lte(q.field("dueAt"), now), q.eq(q.field("done"), false))
      )
      .collect();

    return {
      dueCount: dueReviews.length,
      timestamp: now,
    };
  },
});

