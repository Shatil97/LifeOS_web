import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const seedDummyUser = mutation({
  args: {
    name: v.optional(v.string()),
    email: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("isDummy"), true))
      .first();

    if (existing) {
      return existing._id;
    }

    const userId = await ctx.db.insert("users", {
      name: args.name ?? "Dev User",
      email: args.email ?? "dev@lifeos.local",
      isDummy: true,
    });

    return userId;
  },
});

export const getDummyUser = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("isDummy"), true))
      .first();
  },
});

export const seedRealUser = mutation({
  args: {
    name: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("users", {
      name: args.name,
      email: args.email,
      isDummy: false,
    });
  },
});

