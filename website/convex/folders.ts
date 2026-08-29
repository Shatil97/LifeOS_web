import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";

export const listFolders = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);
    return await ctx.db
      .query("folders")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const createFolder = mutation({
  args: {
    name: v.string(),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const order =
      args.order !== undefined
        ? args.order
        : (
            await ctx.db
              .query("folders")
              .withIndex("by_user", (q) => q.eq("userId", userId))
              .collect()
          ).length;

    return await ctx.db.insert("folders", {
      userId,
      name: args.name,
      icon: args.icon,
      color: args.color,
      order,
    });
  },
});

export const renameFolder = mutation({
  args: {
    folderId: v.id("folders"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const folder = await ctx.db.get(args.folderId);
    if (!folder || folder.userId !== userId) {
      throw new Error("Folder not found or unauthorized");
    }
    await ctx.db.patch(args.folderId, { name: args.name });
  },
});

export const removeFolder = mutation({
  args: {
    folderId: v.id("folders"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const folder = await ctx.db.get(args.folderId);
    if (!folder || folder.userId !== userId) {
      throw new Error("Folder not found or unauthorized");
    }

    // Unlink any lists that were in this folder
    const childLists = await ctx.db
      .query("lists")
      .withIndex("by_folder", (q) => q.eq("folderId", args.folderId))
      .collect();

    for (const list of childLists) {
      await ctx.db.patch(list._id, { folderId: undefined });
    }

    await ctx.db.delete(args.folderId);
  },
});
