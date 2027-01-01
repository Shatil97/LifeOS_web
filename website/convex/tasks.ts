import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { assertOwned, getCurrentUserId } from "./lib/currentUser";
import { Doc, Id } from "./_generated/dataModel";

const priorityValidator = v.union(
  v.literal("none"),
  v.literal("low"),
  v.literal("medium"),
  v.literal("high")
);

const statusValidator = v.union(v.literal("open"), v.literal("completed"));

function getStartOfToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function getEndOfToday(): number {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

function calculateNextDueDate(
  currentDueDate: number | undefined,
  rule: string
): number {
  const base = currentDueDate ? new Date(currentDueDate) : new Date();
  const next = new Date(base.getTime());

  const upperRule = rule.toUpperCase();
  if (upperRule.includes("DAILY")) {
    next.setDate(next.getDate() + 1);
  } else if (upperRule.includes("WEEKDAYS") || upperRule.includes("WEEKDAY")) {
    do {
      next.setDate(next.getDate() + 1);
    } while (next.getDay() === 0 || next.getDay() === 6);
  } else if (upperRule.includes("WEEKLY")) {
    next.setDate(next.getDate() + 7);
  } else if (upperRule.includes("MONTHLY")) {
    next.setMonth(next.getMonth() + 1);
  } else if (upperRule.includes("YEARLY")) {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    // Default +1 day
    next.setDate(next.getDate() + 1);
  }

  return next.getTime();
}

// --------------------------------------------------------------------------
// Queries
// --------------------------------------------------------------------------

export const get = query({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      return null;
    }

    const checklistItems = await ctx.db
      .query("checklistItems")
      .withIndex("by_task", (q) => q.eq("taskId", task._id))
      .collect();

    const reminders = await ctx.db
      .query("reminders")
      .withIndex("by_task", (q) => q.eq("taskId", task._id))
      .collect();

    const subtasks = await ctx.db
      .query("tasks")
      .withIndex("by_parent", (q) => q.eq("parentTaskId", task._id))
      .collect();

    return {
      ...task,
      checklistItems,
      reminders,
      subtasks,
    };
  },
});

export const listAll = query({
  args: {
    status: v.optional(statusValidator),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    let q = ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId));

    const tasks = await q.collect();
    if (args.status) {
      return tasks.filter((t) => t.status === args.status);
    }
    return tasks;
  },
});

export const listToday = query({
  args: {
    clientStartOfToday: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const startToday = args.clientStartOfToday ?? getStartOfToday();
    const endToday = startToday + 86400000 - 1;

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "open"))
      .collect();

    // Include tasks due today OR overdue open tasks
    return tasks.filter((t) => t.dueDate !== undefined && t.dueDate <= endToday);
  },
});

export const listTomorrow = query({
  args: {
    clientStartOfToday: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const startToday = args.clientStartOfToday ?? getStartOfToday();
    const startTomorrow = startToday + 86400000;
    const endTomorrow = startToday + 2 * 86400000 - 1;

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "open"))
      .collect();

    return tasks.filter(
      (t) =>
        t.dueDate !== undefined &&
        t.dueDate >= startTomorrow &&
        t.dueDate <= endTomorrow
    );
  },
});

export const listNext7Days = query({
  args: {
    clientStartOfToday: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const startToday = args.clientStartOfToday ?? getStartOfToday();
    const end7Days = startToday + 7 * 86400000 - 1;

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "open"))
      .collect();

    return tasks.filter(
      (t) =>
        t.dueDate !== undefined &&
        t.dueDate >= startToday &&
        t.dueDate <= end7Days
    );
  },
});

export const listOverdue = query({
  args: {
    clientStartOfToday: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const startToday = args.clientStartOfToday ?? getStartOfToday();

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "open"))
      .collect();

    return tasks.filter((t) => t.dueDate !== undefined && t.dueDate < startToday);
  },
});

export const listByList = query({
  args: {
    listId: v.id("lists"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    return await ctx.db
      .query("tasks")
      .withIndex("by_list", (q) => q.eq("listId", args.listId))
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();
  },
});

export const listByProject = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    return await ctx.db
      .query("tasks")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .filter((q) => q.eq(q.field("userId"), userId))
      .collect();
  },
});

export const listByTag = query({
  args: {
    tagId: v.id("tags"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return tasks.filter((t) => t.tagIds.includes(args.tagId));
  },
});

export const search = query({
  args: {
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const term = args.text.toLowerCase().trim();
    if (!term) return [];

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(term) ||
        (t.notes && t.notes.toLowerCase().includes(term))
    );
  },
});

export const getSmartCounts = query({
  args: {
    clientStartOfToday: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const startToday = args.clientStartOfToday ?? getStartOfToday();
    const endToday = startToday + 86400000 - 1;
    const startTomorrow = startToday + 86400000;
    const endTomorrow = startToday + 2 * 86400000 - 1;
    const end7Days = startToday + 7 * 86400000 - 1;

    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("status"), "open"))
      .collect();

    const all = tasks.length;
    const today = tasks.filter(
      (t) => t.dueDate !== undefined && t.dueDate <= endToday
    ).length;
    const tomorrow = tasks.filter(
      (t) =>
        t.dueDate !== undefined &&
        t.dueDate >= startTomorrow &&
        t.dueDate <= endTomorrow
    ).length;
    const next7Days = tasks.filter(
      (t) =>
        t.dueDate !== undefined &&
        t.dueDate >= startToday &&
        t.dueDate <= end7Days
    ).length;
    const inbox = tasks.filter((t) => !t.listId && !t.dueDate).length;

    return {
      all,
      today,
      tomorrow,
      next7Days,
      inbox,
    };
  },
});

// --------------------------------------------------------------------------
// Mutations
// --------------------------------------------------------------------------

export const create = mutation({
  args: {
    title: v.string(),
    listId: v.optional(v.id("lists")),
    projectId: v.optional(v.id("projects")),
    parentTaskId: v.optional(v.id("tasks")),
    notes: v.optional(v.string()),
    priority: v.optional(priorityValidator),
    startDate: v.optional(v.number()),
    dueDate: v.optional(v.number()),
    dueTime: v.optional(v.string()),
    allDay: v.optional(v.boolean()),
    durationEstimateMin: v.optional(v.number()),
    recurrenceRule: v.optional(v.string()),
    tagIds: v.optional(v.array(v.id("tags"))),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await assertOwned(ctx, userId, [args.listId, args.projectId, args.parentTaskId]);

    const order =
      args.order !== undefined
        ? args.order
        : (
            await ctx.db
              .query("tasks")
              .withIndex("by_user", (q) => q.eq("userId", userId))
              .collect()
          ).length;

    const taskId = await ctx.db.insert("tasks", {
      userId,
      title: args.title,
      listId: args.listId,
      projectId: args.projectId,
      parentTaskId: args.parentTaskId,
      notes: args.notes,
      priority: args.priority ?? "none",
      status: "open",
      startDate: args.startDate,
      dueDate: args.dueDate,
      dueTime: args.dueTime,
      allDay: args.allDay ?? true,
      durationEstimateMin: args.durationEstimateMin,
      recurrenceRule: args.recurrenceRule,
      tagIds: args.tagIds ?? [],
      order,
    });

    return taskId;
  },
});

export const update = mutation({
  args: {
    taskId: v.id("tasks"),
    patch: v.object({
      title: v.optional(v.string()),
      listId: v.optional(v.union(v.id("lists"), v.null())),
      projectId: v.optional(v.union(v.id("projects"), v.null())),
      parentTaskId: v.optional(v.union(v.id("tasks"), v.null())),
      notes: v.optional(v.string()),
      priority: v.optional(priorityValidator),
      status: v.optional(statusValidator),
      startDate: v.optional(v.union(v.number(), v.null())),
      dueDate: v.optional(v.union(v.number(), v.null())),
      dueTime: v.optional(v.union(v.string(), v.null())),
      allDay: v.optional(v.boolean()),
      durationEstimateMin: v.optional(v.union(v.number(), v.null())),
      recurrenceRule: v.optional(v.union(v.string(), v.null())),
      tagIds: v.optional(v.array(v.id("tags"))),
      order: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Task not found or unauthorized");
    }

    await assertOwned(ctx, userId, [
      args.patch.listId,
      args.patch.projectId,
      args.patch.parentTaskId,
    ]);

    const cleanedPatch: Record<string, any> = {};
    for (const [key, value] of Object.entries(args.patch)) {
      if (value === null) {
        cleanedPatch[key] = undefined;
      } else if (value !== undefined) {
        cleanedPatch[key] = value;
      }
    }

    await ctx.db.patch(args.taskId, cleanedPatch);
  },
});

export const complete = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Task not found or unauthorized");
    }

    const now = Date.now();
    await ctx.db.patch(args.taskId, {
      status: "completed",
      completedAt: now,
    });

    // Handle recurrence: spawn next task
    if (task.recurrenceRule) {
      const nextDue = calculateNextDueDate(task.dueDate, task.recurrenceRule);

      await ctx.db.insert("tasks", {
        userId: task.userId,
        title: task.title,
        listId: task.listId,
        projectId: task.projectId,
        parentTaskId: task.parentTaskId,
        notes: task.notes,
        priority: task.priority,
        status: "open",
        startDate: undefined,
        dueDate: nextDue,
        dueTime: task.dueTime,
        allDay: task.allDay,
        durationEstimateMin: task.durationEstimateMin,
        recurrenceRule: task.recurrenceRule,
        tagIds: task.tagIds,
        order: task.order + 1,
      });
    }
  },
});

export const uncomplete = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Task not found or unauthorized");
    }

    await ctx.db.patch(args.taskId, {
      status: "open",
      completedAt: undefined,
    });
  },
});

export const remove = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Task not found or unauthorized");
    }

    // Cascade delete checklist items
    const checklistItems = await ctx.db
      .query("checklistItems")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();
    for (const item of checklistItems) {
      await ctx.db.delete(item._id);
    }

    // Cascade delete reminders
    const reminders = await ctx.db
      .query("reminders")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();
    for (const r of reminders) {
      await ctx.db.delete(r._id);
    }

    // Cascade delete attachments
    const attachments = await ctx.db
      .query("attachments")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();
    for (const att of attachments) {
      await ctx.db.delete(att._id);
    }

    // Unlink subtasks
    const subtasks = await ctx.db
      .query("tasks")
      .withIndex("by_parent", (q) => q.eq("parentTaskId", args.taskId))
      .collect();
    for (const st of subtasks) {
      await ctx.db.patch(st._id, { parentTaskId: undefined });
    }

    await ctx.db.delete(args.taskId);
  },
});

export const move = mutation({
  args: {
    taskId: v.id("tasks"),
    listId: v.optional(v.id("lists")),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Task not found or unauthorized");
    }

    await assertOwned(ctx, userId, [args.listId]);
    await ctx.db.patch(args.taskId, { listId: args.listId });
  },
});

export const reorder = mutation({
  args: {
    taskId: v.id("tasks"),
    newOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Task not found or unauthorized");
    }

    await ctx.db.patch(args.taskId, { order: args.newOrder });
  },
});

export const bulkUpdate = mutation({
  args: {
    taskIds: v.array(v.id("tasks")),
    patch: v.object({
      priority: v.optional(priorityValidator),
      status: v.optional(statusValidator),
      listId: v.optional(v.union(v.id("lists"), v.null())),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await assertOwned(ctx, userId, [args.patch.listId]);
    for (const id of args.taskIds) {
      const task = await ctx.db.get(id);
      if (task && task.userId === userId) {
        const patchObj: Record<string, any> = {};
        if (args.patch.priority !== undefined) patchObj.priority = args.patch.priority;
        if (args.patch.status !== undefined) {
          patchObj.status = args.patch.status;
          if (args.patch.status === "completed") {
            patchObj.completedAt = Date.now();
          } else {
            patchObj.completedAt = undefined;
          }
        }
        if (args.patch.listId !== undefined) {
          patchObj.listId = args.patch.listId === null ? undefined : args.patch.listId;
        }
        await ctx.db.patch(id, patchObj);
      }
    }
  },
});

// --------------------------------------------------------------------------
// Checklist items
// --------------------------------------------------------------------------

export const addChecklistItem = mutation({
  args: {
    taskId: v.id("tasks"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Task not found or unauthorized");
    }

    const items = await ctx.db
      .query("checklistItems")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();

    return await ctx.db.insert("checklistItems", {
      taskId: args.taskId,
      text: args.text,
      done: false,
      order: items.length,
    });
  },
});

export const toggleChecklistItem = mutation({
  args: {
    itemId: v.id("checklistItems"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.itemId);
    const task = item && (await ctx.db.get(item.taskId));
    if (!item || !task || task.userId !== userId) {
      throw new Error("Checklist item not found or unauthorized");
    }

    await ctx.db.patch(args.itemId, { done: !item.done });
  },
});

export const removeChecklistItem = mutation({
  args: {
    itemId: v.id("checklistItems"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.itemId);
    const task = item && (await ctx.db.get(item.taskId));
    if (!task || task.userId !== userId) {
      throw new Error("Checklist item not found or unauthorized");
    }

    await ctx.db.delete(args.itemId);
  },
});
