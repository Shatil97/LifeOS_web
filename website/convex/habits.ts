import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";
import { Doc, Id } from "./_generated/dataModel";

const frequencyValidator = v.union(
  v.literal("daily"),
  v.literal("weekly_days"),
  v.literal("times_per_week")
);

const timeOfDayValidator = v.union(
  v.literal("anytime"),
  v.literal("morning"),
  v.literal("afternoon"),
  v.literal("evening")
);

// Helper: Format Date to Local YYYY-MM-DD
function formatLocalDate(d: Date | number): string {
  const date = typeof d === "number" ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Helper: Add / subtract days to local date string
function shiftDateStr(dateStr: string, offsetDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d + offsetDays);
  return formatLocalDate(date);
}

// Helper: Calculate streak for a habit
export function calculateHabitStreaks(
  habit: Doc<"habits">,
  checkins: Doc<"habitCheckins">[],
  todayStr: string = formatLocalDate(new Date())
): { currentStreak: number; longestStreak: number } {
  const doneDates = new Set(
    checkins.filter((c) => c.done).map((c) => c.date)
  );

  if (doneDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const sortedDates = Array.from(doneDates).sort();
  const weekdaysSet = new Set(habit.weekdays ?? [0, 1, 2, 3, 4, 5, 6]);

  // Helper to check if a date was a required habit day
  const isScheduledDay = (dateStr: string) => {
    if (habit.frequencyType === "daily") return true;
    if (habit.frequencyType === "weekly_days") {
      const [y, m, d] = dateStr.split("-").map(Number);
      const dayOfWeek = new Date(y, m - 1, d).getDay();
      return weekdaysSet.has(dayOfWeek);
    }
    return true; // for times_per_week, treated by day
  };

  // 1. Current streak calculation
  let currentStreak = 0;
  let cursor = todayStr;
  let streakAlive = true;

  // If today is checked in, streak starts from today
  const todayDone = doneDates.has(todayStr);
  const yesterdayStr = shiftDateStr(todayStr, -1);

  if (!todayDone) {
    // If today is not checked in, check if yesterday was done or if today was not a scheduled day
    if (!doneDates.has(yesterdayStr) && isScheduledDay(todayStr)) {
      streakAlive = false;
    } else {
      cursor = yesterdayStr;
    }
  }

  if (streakAlive) {
    while (true) {
      const isSched = isScheduledDay(cursor);
      if (doneDates.has(cursor)) {
        currentStreak++;
      } else if (isSched) {
        // Missing a scheduled day ends the streak
        break;
      }
      cursor = shiftDateStr(cursor, -1);
      // Safety guard against infinite loops
      if (currentStreak > 3650) break;
    }
  }

  // 2. Longest streak calculation
  let longestStreak = 0;
  let runningStreak = 0;

  if (sortedDates.length > 0) {
    const firstDate = sortedDates[0];
    const lastDate = sortedDates[sortedDates.length - 1];

    let loopCursor = firstDate;
    while (loopCursor <= lastDate) {
      const isSched = isScheduledDay(loopCursor);
      if (doneDates.has(loopCursor)) {
        runningStreak++;
        if (runningStreak > longestStreak) {
          longestStreak = runningStreak;
        }
      } else if (isSched) {
        runningStreak = 0;
      }
      loopCursor = shiftDateStr(loopCursor, 1);
    }
  }

  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  return { currentStreak, longestStreak };
}

// --------------------------------------------------------------------------
// Queries
// --------------------------------------------------------------------------

export const list = query({
  args: {
    includeArchived: v.optional(v.boolean()),
    daysWindow: v.optional(v.number()), // e.g. 7, 14, 30 days
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const todayStr = formatLocalDate(new Date());

    const allHabits = await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const habits = allHabits.filter((h) =>
      args.includeArchived ? true : !h.archived
    );

    // Sort by order or creation
    habits.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const windowDays = args.daysWindow ?? 14;
    const startDateStr = shiftDateStr(todayStr, -windowDays);

    const enriched = await Promise.all(
      habits.map(async (habit) => {
        const checkins = await ctx.db
          .query("habitCheckins")
          .withIndex("by_habit", (q) => q.eq("habitId", habit._id))
          .collect();

        const { currentStreak, longestStreak } = calculateHabitStreaks(
          habit,
          checkins,
          todayStr
        );

        // Build recent checkins map: date -> done
        const recentCheckins: Record<string, boolean> = {};
        for (const c of checkins) {
          if (c.date >= startDateStr && c.date <= todayStr) {
            recentCheckins[c.date] = c.done;
          }
        }

        const isTodayDone = Boolean(recentCheckins[todayStr]);

        return {
          ...habit,
          isTodayDone,
          currentStreak,
          longestStreak,
          totalCompletions: checkins.filter((c) => c.done).length,
          recentCheckins,
        };
      })
    );

    return enriched;
  },
});

export const get = query({
  args: {
    habitId: v.id("habits"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const habit = await ctx.db.get(args.habitId);
    if (!habit || habit.userId !== userId) {
      return null;
    }

    const checkins = await ctx.db
      .query("habitCheckins")
      .withIndex("by_habit", (q) => q.eq("habitId", habit._id))
      .collect();

    const todayStr = formatLocalDate(new Date());
    const { currentStreak, longestStreak } = calculateHabitStreaks(
      habit,
      checkins,
      todayStr
    );

    // Calculate 7-day, 30-day, 90-day completion rates
    const calcRate = (days: number) => {
      const start = shiftDateStr(todayStr, -(days - 1));
      const doneCount = checkins.filter(
        (c) => c.done && c.date >= start && c.date <= todayStr
      ).length;
      return Math.round((doneCount / days) * 100);
    };

    const checkinsMap: Record<string, { done: boolean; value?: number; note?: string }> = {};
    for (const c of checkins) {
      checkinsMap[c.date] = { done: c.done, value: c.value, note: c.note };
    }

    return {
      ...habit,
      currentStreak,
      longestStreak,
      totalCompletions: checkins.filter((c) => c.done).length,
      rate7d: calcRate(7),
      rate30d: calcRate(30),
      rate90d: calcRate(90),
      checkinsMap,
    };
  },
});

export const getStats = query({
  args: {
    habitId: v.optional(v.id("habits")),
    rangeDays: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const todayStr = formatLocalDate(new Date());
    const days = args.rangeDays ?? 30;
    const startStr = shiftDateStr(todayStr, -(days - 1));

    if (args.habitId) {
      const habit = await ctx.db.get(args.habitId);
      if (!habit || habit.userId !== userId) {
        throw new Error("Habit not found");
      }

      const checkins = await ctx.db
        .query("habitCheckins")
        .withIndex("by_habit", (q) => q.eq("habitId", habit._id))
        .collect();

      const { currentStreak, longestStreak } = calculateHabitStreaks(
        habit,
        checkins,
        todayStr
      );

      const doneInWindow = checkins.filter(
        (c) => c.done && c.date >= startStr && c.date <= todayStr
      ).length;

      return {
        completionRate: Math.round((doneInWindow / days) * 100),
        totalCheckins: checkins.filter((c) => c.done).length,
        currentStreak,
        longestStreak,
      };
    }

    // Overall user habit stats
    const habits = await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("archived"), false))
      .collect();

    let totalCompletedToday = 0;
    let maxActiveStreak = 0;
    let totalCompletionsAllTime = 0;

    for (const h of habits) {
      const checkins = await ctx.db
        .query("habitCheckins")
        .withIndex("by_habit", (q) => q.eq("habitId", h._id))
        .collect();

      const { currentStreak } = calculateHabitStreaks(h, checkins, todayStr);
      if (currentStreak > maxActiveStreak) maxActiveStreak = currentStreak;

      const isToday = checkins.some((c) => c.done && c.date === todayStr);
      if (isToday) totalCompletedToday++;

      totalCompletionsAllTime += checkins.filter((c) => c.done).length;
    }

    const totalActiveHabits = habits.length;
    const todayCompletionRate =
      totalActiveHabits > 0
        ? Math.round((totalCompletedToday / totalActiveHabits) * 100)
        : 0;

    return {
      totalActiveHabits,
      totalCompletedToday,
      todayCompletionRate,
      maxActiveStreak,
      totalCompletionsAllTime,
    };
  },
});

// --------------------------------------------------------------------------
// Mutations
// --------------------------------------------------------------------------

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    frequencyType: frequencyValidator,
    weekdays: v.optional(v.array(v.number())),
    timesPerWeek: v.optional(v.number()),
    color: v.optional(v.string()),
    icon: v.optional(v.string()),
    timeOfDay: v.optional(timeOfDayValidator),
    targetCount: v.optional(v.number()),
    targetUnit: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const existingCount = (
      await ctx.db
        .query("habits")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect()
    ).length;

    return await ctx.db.insert("habits", {
      userId,
      name: args.name,
      description: args.description,
      frequencyType: args.frequencyType,
      weekdays: args.weekdays,
      timesPerWeek: args.timesPerWeek,
      color: args.color ?? "#10B981",
      icon: args.icon ?? "Flame",
      timeOfDay: args.timeOfDay ?? "anytime",
      targetCount: args.targetCount,
      targetUnit: args.targetUnit,
      order: existingCount,
      archived: false,
    });
  },
});

export const update = mutation({
  args: {
    habitId: v.id("habits"),
    patch: v.object({
      name: v.optional(v.string()),
      description: v.optional(v.string()),
      frequencyType: v.optional(frequencyValidator),
      weekdays: v.optional(v.array(v.number())),
      timesPerWeek: v.optional(v.number()),
      color: v.optional(v.string()),
      icon: v.optional(v.string()),
      timeOfDay: v.optional(timeOfDayValidator),
      targetCount: v.optional(v.number()),
      targetUnit: v.optional(v.string()),
      archived: v.optional(v.boolean()),
      order: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const habit = await ctx.db.get(args.habitId);
    if (!habit || habit.userId !== userId) {
      throw new Error("Habit not found or unauthorized");
    }

    await ctx.db.patch(args.habitId, args.patch);
  },
});

export const toggleCheckIn = mutation({
  args: {
    habitId: v.id("habits"),
    date: v.string(), // "YYYY-MM-DD"
    done: v.optional(v.boolean()),
    value: v.optional(v.number()),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const habit = await ctx.db.get(args.habitId);
    if (!habit || habit.userId !== userId) {
      throw new Error("Habit not found or unauthorized");
    }

    const existing = await ctx.db
      .query("habitCheckins")
      .withIndex("by_habit_date", (q) =>
        q.eq("habitId", args.habitId).eq("date", args.date)
      )
      .first();

    if (existing) {
      const nextDone = args.done !== undefined ? args.done : !existing.done;
      await ctx.db.patch(existing._id, {
        done: nextDone,
        ...(args.value !== undefined ? { value: args.value } : {}),
        ...(args.note !== undefined ? { note: args.note } : {}),
      });
      return { checkinId: existing._id, done: nextDone };
    } else {
      const nextDone = args.done !== undefined ? args.done : true;
      const checkinId = await ctx.db.insert("habitCheckins", {
        habitId: args.habitId,
        date: args.date,
        done: nextDone,
        value: args.value,
        note: args.note,
      });
      return { checkinId, done: nextDone };
    }
  },
});

export const checkIn = mutation({
  args: {
    habitId: v.id("habits"),
    date: v.string(),
    value: v.optional(v.number()),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const habit = await ctx.db.get(args.habitId);
    if (!habit || habit.userId !== userId) {
      throw new Error("Habit not found or unauthorized");
    }

    const existing = await ctx.db
      .query("habitCheckins")
      .withIndex("by_habit_date", (q) =>
        q.eq("habitId", args.habitId).eq("date", args.date)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        done: true,
        ...(args.value !== undefined ? { value: args.value } : {}),
        ...(args.note !== undefined ? { note: args.note } : {}),
      });
      return existing._id;
    }

    return await ctx.db.insert("habitCheckins", {
      habitId: args.habitId,
      date: args.date,
      done: true,
      value: args.value,
      note: args.note,
    });
  },
});

export const undoCheckIn = mutation({
  args: {
    habitId: v.id("habits"),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const habit = await ctx.db.get(args.habitId);
    if (!habit || habit.userId !== userId) {
      throw new Error("Habit not found or unauthorized");
    }

    const existing = await ctx.db
      .query("habitCheckins")
      .withIndex("by_habit_date", (q) =>
        q.eq("habitId", args.habitId).eq("date", args.date)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { done: false });
    }
  },
});

export const archive = mutation({
  args: {
    habitId: v.id("habits"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const habit = await ctx.db.get(args.habitId);
    if (!habit || habit.userId !== userId) {
      throw new Error("Habit not found or unauthorized");
    }

    await ctx.db.patch(args.habitId, { archived: true });
  },
});

export const unarchive = mutation({
  args: {
    habitId: v.id("habits"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const habit = await ctx.db.get(args.habitId);
    if (!habit || habit.userId !== userId) {
      throw new Error("Habit not found or unauthorized");
    }

    await ctx.db.patch(args.habitId, { archived: false });
  },
});

export const remove = mutation({
  args: {
    habitId: v.id("habits"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const habit = await ctx.db.get(args.habitId);
    if (!habit || habit.userId !== userId) {
      throw new Error("Habit not found or unauthorized");
    }

    // Delete all checkin logs
    const checkins = await ctx.db
      .query("habitCheckins")
      .withIndex("by_habit", (q) => q.eq("habitId", args.habitId))
      .collect();

    for (const c of checkins) {
      await ctx.db.delete(c._id);
    }

    await ctx.db.delete(args.habitId);
  },
});

export const reorder = mutation({
  args: {
    habitIds: v.array(v.id("habits")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    for (let i = 0; i < args.habitIds.length; i++) {
      const habit = await ctx.db.get(args.habitIds[i]);
      if (habit && habit.userId === userId) {
        await ctx.db.patch(args.habitIds[i], { order: i });
      }
    }
  },
});
