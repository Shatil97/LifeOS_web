import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { assertOwned, getCurrentUserId } from "./lib/currentUser";

export const listLists = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);
    return await ctx.db
      .query("lists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const createList = mutation({
  args: {
    name: v.string(),
    folderId: v.optional(v.id("folders")),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    await assertOwned(ctx, userId, [args.folderId]);
    const order =
      args.order !== undefined
        ? args.order
        : (
            await ctx.db
              .query("lists")
              .withIndex("by_user", (q) => q.eq("userId", userId))
              .collect()
          ).length;

    return await ctx.db.insert("lists", {
      userId,
      name: args.name,
      folderId: args.folderId,
      icon: args.icon,
      color: args.color ?? "#FF9E43",
      order,
    });
  },
});

export const updateList = mutation({
  args: {
    listId: v.id("lists"),
    name: v.optional(v.string()),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    folderId: v.optional(v.union(v.id("folders"), v.null())),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const list = await ctx.db.get(args.listId);
    if (!list || list.userId !== userId) {
      throw new Error("List not found or unauthorized");
    }

    await assertOwned(ctx, userId, [args.folderId]);

    const patch: {
      name?: string;
      color?: string;
      folderId?: typeof args.listId extends never ? never : any;
    } = {};

    if (args.name !== undefined) patch.name = args.name;
    if (args.color !== undefined) patch.color = args.color;
    if (args.folderId !== undefined) {
      patch.folderId = args.folderId === null ? undefined : args.folderId;
    }

    await ctx.db.patch(args.listId, patch);
  },
});

export const removeList = mutation({
  args: {
    listId: v.id("lists"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const list = await ctx.db.get(args.listId);
    if (!list || list.userId !== userId) {
      throw new Error("List not found or unauthorized");
    }

    // Unlink tasks belonging to this list (set listId to undefined)
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_list", (q) => q.eq("listId", args.listId))
      .collect();

    for (const task of tasks) {
      await ctx.db.patch(task._id, { listId: undefined });
    }

    await ctx.db.delete(args.listId);
  },
});
