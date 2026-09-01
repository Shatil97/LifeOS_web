import { query, mutation } from "./_generated/server";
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
            habitColor: habit.color,
            habitIcon: habit.icon,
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
    const rawContentItems = await ctx.db
      .query("contentItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.neq(q.field("scheduledAt"), undefined),
          q.gte(q.field("scheduledAt"), args.startDate),
          q.lte(q.field("scheduledAt"), args.endDate)
        )
      )
      .collect();

    const socialAccounts = await ctx.db
      .query("socialAccounts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const socialAccountMap = new Map(socialAccounts.map((a) => [a._id, a]));

    const contentItems = rawContentItems.map((c) => {
      const acc = socialAccountMap.get(c.accountId);
      return {
        ...c,
        accountPlatform: acc?.platform,
        accountHandle: acc?.handle,
      };
    });

    // 6. Direct Calendar Events in range
    const allEvents = await ctx.db
      .query("calendarEvents")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const calendarEvents = allEvents.filter(
      (e) => e.startDate >= args.startDate && e.startDate <= args.endDate
    );

    // 7. Focus Sessions in range
    const allFocus = await ctx.db
      .query("focusSessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const focusSessions = allFocus.filter(
      (f) => f.startedAt >= args.startDate && f.startedAt <= args.endDate
    );

    return {
      tasks,
      events: calendarEvents,
      habitCheckins,
      focusSessions,
      exams,
      milestones,
      contentItems,
    };
  },
});

const colorThemeValidator = v.string();

export const createEvent = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    location: v.optional(v.string()),
    startDate: v.number(),
    endDate: v.optional(v.number()),
    startTime: v.optional(v.string()),
    endTime: v.optional(v.string()),
    allDay: v.boolean(),
    colorTheme: v.optional(colorThemeValidator),
    tag: v.optional(v.string()),
    attachment: v.optional(v.string()),
    bulletPoints: v.optional(v.array(v.string())),
    icon: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    return await ctx.db.insert("calendarEvents", {
      userId,
      title: args.title,
      description: args.description,
      location: args.location,
      startDate: args.startDate,
      endDate: args.endDate,
      startTime: args.startTime,
      endTime: args.endTime,
      allDay: args.allDay,
      colorTheme: args.colorTheme ?? "neutral",
      tag: args.tag,
      attachment: args.attachment,
      bulletPoints: args.bulletPoints,
      icon: args.icon,
    });
  },
});

export const updateEvent = mutation({
  args: {
    eventId: v.id("calendarEvents"),
    patch: v.object({
      title: v.optional(v.string()),
      description: v.optional(v.string()),
      location: v.optional(v.string()),
      startDate: v.optional(v.number()),
      endDate: v.optional(v.number()),
      startTime: v.optional(v.string()),
      endTime: v.optional(v.string()),
      allDay: v.optional(v.boolean()),
      colorTheme: v.optional(colorThemeValidator),
      tag: v.optional(v.string()),
      attachment: v.optional(v.string()),
      bulletPoints: v.optional(v.array(v.string())),
      icon: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const event = await ctx.db.get(args.eventId);
    if (!event || event.userId !== userId) {
      throw new Error("Event not found or unauthorized");
    }
    await ctx.db.patch(args.eventId, args.patch);
  },
});

export const deleteEvent = mutation({
  args: {
    eventId: v.id("calendarEvents"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const event = await ctx.db.get(args.eventId);
    if (!event || event.userId !== userId) {
      throw new Error("Event not found or unauthorized");
    }
    await ctx.db.delete(args.eventId);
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
