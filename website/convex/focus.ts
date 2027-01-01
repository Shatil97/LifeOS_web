import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";
import { Id } from "./_generated/dataModel";

const sessionTypeValidator = v.union(
  v.literal("work"),
  v.literal("break"),
  v.literal("short_break"),
  v.literal("long_break")
);

const sessionStatusValidator = v.union(
  v.literal("completed"),
  v.literal("abandoned"),
  v.literal("running"),
  v.literal("paused")
);

// Helper: Format Date to Local YYYY-MM-DD
function formatLocalDate(d: Date | number): string {
  const date = typeof d === "number" ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// --------------------------------------------------------------------------
// Queries
// --------------------------------------------------------------------------

export const list = query({
  args: {
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const allSessions = await ctx.db
      .query("focusSessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    let filtered = allSessions.filter((s) => {
      if (args.startDate && s.startedAt < args.startDate) return false;
      if (args.endDate && s.startedAt > args.endDate) return false;
      return true;
    });

    // Sort newest first
    filtered.sort((a, b) => b.startedAt - a.startedAt);

    if (args.limit) {
      filtered = filtered.slice(0, args.limit);
    }

    // Enrich with task details
    const enriched = await Promise.all(
      filtered.map(async (session) => {
        let taskTitle: string | undefined;
        let taskPriority: string | undefined;

        if (session.taskId) {
          const task = await ctx.db.get(session.taskId);
          if (task && task.userId === userId) {
            taskTitle = task.title;
            taskPriority = task.priority;
          }
        }

        return {
          ...session,
          taskTitle,
          taskPriority,
        };
      })
    );

    return enriched;
  },
});

export const listByTask = query({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const sessions = await ctx.db
      .query("focusSessions")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();

    const userSessions = sessions.filter((s) => s.userId === userId);
    userSessions.sort((a, b) => b.startedAt - a.startedAt);

    const totalDurationSec = userSessions.reduce(
      (acc, s) => acc + (s.durationSec ?? 0),
      0
    );

    return {
      sessions: userSessions,
      totalDurationSec,
      totalMinutes: Math.round(totalDurationSec / 60),
    };
  },
});

export const getStats = query({
  args: {
    rangeDays: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const range = args.rangeDays ?? 7;

    const allSessions = await ctx.db
      .query("focusSessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const now = new Date();
    const todayStr = formatLocalDate(now);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfRange = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (range - 1)).getTime();

    let todayFocusSec = 0;
    let todaySessionsCount = 0;
    let rangeFocusSec = 0;
    let rangeSessionsCount = 0;
    let totalFocusSecAllTime = 0;

    const taskMap: Record<string, { durationSec: number; count: number; taskId: Id<"tasks"> }> = {};
    const dailyMap: Record<string, { durationSec: number; sessionsCount: number }> = {};

    // Initialize daily map with 0 for all days in range
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      dailyMap[formatLocalDate(d)] = { durationSec: 0, sessionsCount: 0 };
    }

    for (const session of allSessions) {
      const isWork = session.type === "work";
      const dur = session.durationSec ?? 0;

      if (isWork) {
        totalFocusSecAllTime += dur;

        if (session.startedAt >= startOfToday) {
          todayFocusSec += dur;
          if (session.status === "completed" || dur >= 60) {
            todaySessionsCount++;
          }
        }

        if (session.startedAt >= startOfRange) {
          rangeFocusSec += dur;
          if (session.status === "completed" || dur >= 60) {
            rangeSessionsCount++;
          }

          const dateKey = formatLocalDate(session.startedAt);
          if (dailyMap[dateKey]) {
            dailyMap[dateKey].durationSec += dur;
            dailyMap[dateKey].sessionsCount += 1;
          }

          if (session.taskId) {
            const tIdStr = session.taskId.toString();
            if (!taskMap[tIdStr]) {
              taskMap[tIdStr] = { durationSec: 0, count: 0, taskId: session.taskId };
            }
            taskMap[tIdStr].durationSec += dur;
            taskMap[tIdStr].count += 1;
          }
        }
      }
    }

    // Populate task titles
    const taskBreakdown = await Promise.all(
      Object.values(taskMap).map(async (item) => {
        const task = await ctx.db.get(item.taskId);
        return {
          taskId: item.taskId,
          taskTitle:
            task && task.userId === userId ? task.title : "Unnamed Task",
          durationMinutes: Math.round(item.durationSec / 60),
          sessionCount: item.count,
        };
      })
    );
    taskBreakdown.sort((a, b) => b.durationMinutes - a.durationMinutes);

    const dailyTimeline = Object.entries(dailyMap).map(([date, val]) => ({
      date,
      focusMinutes: Math.round(val.durationSec / 60),
      sessionsCount: val.sessionsCount,
    }));

    return {
      todayFocusMinutes: Math.round(todayFocusSec / 60),
      todaySessionsCount,
      rangeFocusMinutes: Math.round(rangeFocusSec / 60),
      rangeSessionsCount,
      totalFocusHoursAllTime: Math.round((totalFocusSecAllTime / 3600) * 10) / 10,
      taskBreakdown,
      dailyTimeline,
    };
  },
});

// --------------------------------------------------------------------------
// Mutations
// --------------------------------------------------------------------------

export const startSession = mutation({
  args: {
    taskId: v.optional(v.id("tasks")),
    type: sessionTypeValidator,
    targetDurationSec: v.optional(v.number()),
    ambientSound: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    return await ctx.db.insert("focusSessions", {
      userId,
      taskId: args.taskId,
      startedAt: Date.now(),
      targetDurationSec: args.targetDurationSec ?? 25 * 60,
      type: args.type,
      status: "running",
      ambientSound: args.ambientSound,
    });
  },
});

export const endSession = mutation({
  args: {
    sessionId: v.id("focusSessions"),
    durationSec: v.number(),
    status: sessionStatusValidator,
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const session = await ctx.db.get(args.sessionId);
    if (!session || session.userId !== userId) {
      throw new Error("Session not found or unauthorized");
    }

    await ctx.db.patch(args.sessionId, {
      endedAt: Date.now(),
      durationSec: args.durationSec,
      status: args.status,
      notes: args.notes,
    });
  },
});

export const logSession = mutation({
  args: {
    taskId: v.optional(v.id("tasks")),
    startedAt: v.number(),
    endedAt: v.number(),
    durationSec: v.number(),
    type: sessionTypeValidator,
    status: v.optional(sessionStatusValidator),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    return await ctx.db.insert("focusSessions", {
      userId,
      taskId: args.taskId,
      startedAt: args.startedAt,
      endedAt: args.endedAt,
      durationSec: args.durationSec,
      targetDurationSec: args.durationSec,
      type: args.type,
      status: args.status ?? "completed",
      notes: args.notes,
    });
  },
});

export const deleteSession = mutation({
  args: {
    sessionId: v.id("focusSessions"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const session = await ctx.db.get(args.sessionId);
    if (!session || session.userId !== userId) {
      throw new Error("Session not found or unauthorized");
    }

    await ctx.db.delete(args.sessionId);
  },
});
