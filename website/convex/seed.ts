import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";
import { modifyAccountCredentials } from "@convex-dev/auth/server";

// Everything here is internal: run it from the Convex dashboard or `npx convex run`.

export const seedDummyUser = internalMutation({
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

export const getDummyUser = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("isDummy"), true))
      .first();
  },
});

export const seedRealUser = internalMutation({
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

/**
 * Reset password for a given user email in dev/admin.
 */
export const resetUserPassword = internalAction({
  args: {
    email: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const normalizedEmail = args.email.trim().toLowerCase();
    await modifyAccountCredentials(ctx, {
      provider: "password",
      account: {
        id: normalizedEmail,
        secret: args.newPassword,
      },
    });
    return { success: true, email: normalizedEmail };
  },
});
