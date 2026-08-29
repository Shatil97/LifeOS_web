import { query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";

export const getUnifiedRange = query({
  args: {
    startDate: v.number(), // epoch ms start
    endDate: v.number(), // epoch ms end
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    // 1. Tasks in range
    const allTasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const tasks = allTasks.filter(
      (t) =>
        t.dueDate !== undefined &&
        t.dueDate >= args.startDate &&
        t.dueDate <= args.endDate
    );

    // 2. Habits & Checkins in range
    const userHabits = await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const habitMap = new Map(userHabits.map((h) => [h._id, h]));
    const habitCheckins = [];

    const startIso = new Date(args.startDate).toISOString().slice(0, 10);
    const endIso = new Date(args.endDate).toISOString().slice(0, 10);

    for (const habit of userHabits) {
      const checkins = await ctx.db
        .query("habitCheckins")
        .withIndex("by_habit", (q) => q.eq("habitId", habit._id))
        .collect();

      for (const c of checkins) {
        if (c.date >= startIso && c.date <= endIso) {
          habitCheckins.push({
            ...c,
            habitName: habit.name,
          });
        }
      }
    }

    // 3. Exams in range
    const courses = await ctx.db
      .query("courses")
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();

    const exams = [];
    for (const course of courses) {
      const courseExams = await ctx.db
        .query("exams")
        .withIndex("by_course", (q) => q.eq("courseId", course._id))
        .collect();

      for (const ex of courseExams) {
        if (
          ex.date !== undefined &&
          ex.date >= args.startDate &&
          ex.date <= args.endDate
        ) {
          exams.push({
            ...ex,
            courseCode: course.code,
            courseName: course.name,
          });
        }
      }
    }

    // 4. Project Milestones in range
    const projects = await ctx.db
      .query("projects")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const milestones = [];
    for (const p of projects) {
      const pMilestones = await ctx.db
        .query("milestones")
        .withIndex("by_project", (q) => q.eq("projectId", p._id))
        .collect();

      for (const m of pMilestones) {
        if (
          m.dueDate !== undefined &&
          m.dueDate >= args.startDate &&
          m.dueDate <= args.endDate
        ) {
          milestones.push({
            ...m,
            projectName: p.name,
          });
        }
      }
    }

    // 5. Content Items in range
    const contentItems = await ctx.db
      .query("contentItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("scheduledAt"), args.startDate),
          q.lte(q.field("scheduledAt"), args.endDate)
        )
      )
      .collect();

    return {
      tasks,
      habitCheckins,
      exams,
      milestones,
      contentItems,
    };
  },
});

export const getYearHeatmap = query({
  args: {
    year: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const startOfYear = new Date(args.year, 0, 1).getTime();
    const endOfYear = new Date(args.year, 11, 31, 23, 59, 59, 999).getTime();

    // Fetch completed tasks in this year
    const allTasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const dateCounts: Record<string, number> = {};

    for (const t of allTasks) {
      if (
        t.status === "completed" &&
        t.completedAt &&
        t.completedAt >= startOfYear &&
        t.completedAt <= endOfYear
      ) {
        const dateStr = new Date(t.completedAt).toISOString().slice(0, 10);
        dateCounts[dateStr] = (dateCounts[dateStr] || 0) + 1;
      }
    }

    // Fetch habit checkins
    const userHabits = await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const yearPrefix = `${args.year}-`;
    for (const habit of userHabits) {
      const checkins = await ctx.db
        .query("habitCheckins")
        .withIndex("by_habit", (q) => q.eq("habitId", habit._id))
        .collect();

      for (const c of checkins) {
        if (c.done && c.date.startsWith(yearPrefix)) {
          dateCounts[c.date] = (dateCounts[c.date] || 0) + 1;
        }
      }
    }

    return Object.entries(dateCounts).map(([date, count]) => ({
      date,
      count,
    }));
  },
});
