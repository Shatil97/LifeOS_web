import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);
    return await ctx.db
      .query("tags")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const existing = await ctx.db
      .query("tags")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("name"), args.name))
      .first();

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("tags", {
      userId,
      name: args.name,
      color: args.color ?? "#3B82F6",
    });
  },
});

export const rename = mutation({
  args: {
    tagId: v.id("tags"),
    name: v.string(),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const tag = await ctx.db.get(args.tagId);
    if (!tag || tag.userId !== userId) {
      throw new Error("Tag not found or unauthorized");
    }

    await ctx.db.patch(args.tagId, {
      name: args.name,
      ...(args.color ? { color: args.color } : {}),
    });
  },
});

export const remove = mutation({
  args: {
    tagId: v.id("tags"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const tag = await ctx.db.get(args.tagId);
    if (!tag || tag.userId !== userId) {
      throw new Error("Tag not found or unauthorized");
    }

    // Remove tagId from any tasks containing it
    const allTasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    for (const task of allTasks) {
      if (task.tagIds.includes(args.tagId)) {
        await ctx.db.patch(task._id, {
          tagIds: task.tagIds.filter((id) => id !== args.tagId),
        });
      }
    }

    await ctx.db.delete(args.tagId);
  },
});
