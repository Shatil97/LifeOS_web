import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";

export const create = mutation({
  args: {
    taskId: v.id("tasks"),
    triggerAt: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Task not found or unauthorized");
    }

    return await ctx.db.insert("reminders", {
      taskId: args.taskId,
      triggerAt: args.triggerAt,
      fired: false,
    });
  },
});

export const remove = mutation({
  args: {
    reminderId: v.id("reminders"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const reminder = await ctx.db.get(args.reminderId);
    const task = reminder && (await ctx.db.get(reminder.taskId));
    if (!task || task.userId !== userId) {
      throw new Error("Reminder not found or unauthorized");
    }

    await ctx.db.delete(args.reminderId);
  },
});

export const listByTask = query({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) return [];

    return await ctx.db
      .query("reminders")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();
  },
});

export const listUpcoming = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);
    const now = Date.now();
    const next24h = now + 24 * 60 * 60 * 1000;

    const dueReminders = await ctx.db
      .query("reminders")
      .withIndex("by_trigger")
      .filter((q) =>
        q.and(
          q.gte(q.field("triggerAt"), now - 60 * 1000),
          q.lte(q.field("triggerAt"), next24h),
          q.eq(q.field("fired"), false)
        )
      )
      .collect();

    // Attach task info and verify ownership
    const results = [];
    for (const r of dueReminders) {
      const task = await ctx.db.get(r.taskId);
      if (task && task.userId === userId) {
        results.push({
          ...r,
          taskTitle: task.title,
          priority: task.priority,
        });
      }
    }
    return results;
  },
});

export const fireDueReminders = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const pending = await ctx.db
      .query("reminders")
      .withIndex("by_trigger")
      .filter((q) =>
        q.and(q.lte(q.field("triggerAt"), now), q.eq(q.field("fired"), false))
      )
      .collect();

    for (const reminder of pending) {
      await ctx.db.patch(reminder._id, { fired: true });
    }

    return { processed: pending.length };
  },
});
