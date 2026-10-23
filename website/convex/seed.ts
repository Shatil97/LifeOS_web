import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { modifyAccountCredentials, createAccount } from "@convex-dev/auth/server";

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

/**
 * Reset password for a given user email in dev/admin.
 */
export const resetUserPassword = action({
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

/**
 * Seed or update the standard demo user account (demo@lifeos.app / LifeOS2026!)
 */
export const seedDemoAccount = action({
  args: {},
  handler: async (ctx) => {
    const demoEmail = "demo@lifeos.app";
    const demoPassword = "LifeOS2026!";

    try {
      await createAccount(ctx, {
        provider: "password",
        account: { id: demoEmail, secret: demoPassword },
        profile: { email: demoEmail, name: "Demo User" },
        shouldLinkViaEmail: false,
        shouldLinkViaPhone: false,
      });
      return { success: true, message: "Demo account created successfully" };
    } catch {
      // If account already exists, update its password to LifeOS2026!
      await modifyAccountCredentials(ctx, {
        provider: "password",
        account: { id: demoEmail, secret: demoPassword },
      });
      return { success: true, message: "Demo account password synchronized" };
    }
  },
});


