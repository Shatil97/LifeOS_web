import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";
import { Id } from "./_generated/dataModel";

const DEFAULT_CATEGORIES = [
  { name: "Work & Projects", color: "#8B5CF6", icon: "briefcase" },
  { name: "Meetings & Syncs", color: "#007AFF", icon: "users" },
  { name: "Personal & Routine", color: "#10B981", icon: "sun" },
  { name: "Academic & Study", color: "#F43F5E", icon: "graduation" },
  { name: "Unscheduled / Backlog", color: "#F59E0B", icon: "calendar" },
];

export const listCategories = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);
    const user = await ctx.db.get(userId);

    const custom = await ctx.db
      .query("calendarCategories")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    // If user has already initialized categories (even if they deleted all of them to 0), return exact DB state
    if (user?.categoriesInitialized) {
      return custom;
    }

    if (custom.length > 0) {
      return custom;
    }

    // Brand new user: return virtual defaults
    return DEFAULT_CATEGORIES.map((c, i) => ({
      _id: `default_${i}` as any,
      _creationTime: Date.now(),
      userId,
      name: c.name,
      color: c.color,
      icon: c.icon,
      isDefault: true,
    }));
  },
});

export const initializeCategories = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);
    const user = await ctx.db.get(userId);
    if (user?.categoriesInitialized) return;

    const existing = await ctx.db
      .query("calendarCategories")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (existing.length === 0) {
      for (const def of DEFAULT_CATEGORIES) {
        await ctx.db.insert("calendarCategories", {
          userId,
          name: def.name,
          color: def.color,
          icon: def.icon,
          isDefault: true,
        });
      }
    }

    await ctx.db.patch(userId, { categoriesInitialized: true });
  },
});

export const createCategory = mutation({
  args: {
    name: v.string(),
    color: v.string(),
    icon: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const user = await ctx.db.get(userId);

    // If first time, seed defaults if user wasn't initialized yet
    if (!user?.categoriesInitialized) {
      const existing = await ctx.db
        .query("calendarCategories")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();

      if (existing.length === 0) {
        for (const def of DEFAULT_CATEGORIES) {
          await ctx.db.insert("calendarCategories", {
            userId,
            name: def.name,
            color: def.color,
            icon: def.icon,
            isDefault: true,
          });
        }
      }
      await ctx.db.patch(userId, { categoriesInitialized: true });
    }

    return await ctx.db.insert("calendarCategories", {
      userId,
      name: args.name,
      color: args.color,
      icon: args.icon,
      isDefault: false,
    });
  },
});

export const updateCategory = mutation({
  args: {
    categoryId: v.string(),
    patch: v.object({
      name: v.optional(v.string()),
      color: v.optional(v.string()),
      icon: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const user = await ctx.db.get(userId);

    if (args.categoryId.startsWith("default_")) {
      const idx = parseInt(args.categoryId.replace("default_", ""), 10);
      for (let i = 0; i < DEFAULT_CATEGORIES.length; i++) {
        const def = DEFAULT_CATEGORIES[i];
        const isTarget = i === idx;
        await ctx.db.insert("calendarCategories", {
          userId,
          name: isTarget && args.patch.name ? args.patch.name : def.name,
          color: isTarget && args.patch.color ? args.patch.color : def.color,
          icon: isTarget && args.patch.icon ? args.patch.icon : def.icon,
          isDefault: false,
        });
      }
      await ctx.db.patch(userId, { categoriesInitialized: true });
      return;
    }

    const catId = args.categoryId as Id<"calendarCategories">;
    const cat = await ctx.db.get(catId);
    if (!cat || (cat as any).userId !== userId) {
      throw new Error("Category not found or unauthorized");
    }

    await ctx.db.patch(catId, {
      ...args.patch,
    });
    if (!user?.categoriesInitialized) {
      await ctx.db.patch(userId, { categoriesInitialized: true });
    }
  },
});

export const deleteCategory = mutation({
  args: {
    categoryId: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const user = await ctx.db.get(userId);

    if (args.categoryId.startsWith("default_")) {
      const idx = parseInt(args.categoryId.replace("default_", ""), 10);
      for (let i = 0; i < DEFAULT_CATEGORIES.length; i++) {
        if (i !== idx) {
          const def = DEFAULT_CATEGORIES[i];
          await ctx.db.insert("calendarCategories", {
            userId,
            name: def.name,
            color: def.color,
            icon: def.icon,
            isDefault: false,
          });
        }
      }
      await ctx.db.patch(userId, { categoriesInitialized: true });
      return;
    }

    const catId = args.categoryId as Id<"calendarCategories">;
    const cat = await ctx.db.get(catId);
    if (!cat || (cat as any).userId !== userId) {
      throw new Error("Category not found or unauthorized");
    }

    await ctx.db.delete(catId);
    if (!user?.categoriesInitialized) {
      await ctx.db.patch(userId, { categoriesInitialized: true });
    }
  },
});
