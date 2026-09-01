import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";
import { Doc, Id } from "./_generated/dataModel";

export const contentStatusValidator = v.union(
  v.literal("idea"),
  v.literal("drafting"),
  v.literal("scheduled"),
  v.literal("posted")
);

// ============================================================================
// Queries
// ============================================================================

/**
 * List all social accounts for the current user, enriched with content item counts.
 */
export const listSocialAccounts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);

    const accounts = await ctx.db
      .query("socialAccounts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const allContent = await ctx.db
      .query("contentItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const enriched = accounts.map((account) => {
      const accountItems = allContent.filter(
        (item) => item.accountId === account._id
      );

      const ideasCount = accountItems.filter((i) => i.status === "idea").length;
      const draftingCount = accountItems.filter(
        (i) => i.status === "drafting"
      ).length;
      const scheduledCount = accountItems.filter(
        (i) => i.status === "scheduled"
      ).length;
      const postedCount = accountItems.filter(
        (i) => i.status === "posted"
      ).length;

      return {
        ...account,
        totalItems: accountItems.length,
        ideasCount,
        draftsCount: draftingCount,
        scheduledCount,
        postedCount,
      };
    });

    return enriched.sort((a, b) => b._creationTime - a._creationTime);
  },
});

/**
 * List content items for the current user, enriched with social account info.
 */
export const listContentItems = query({
  args: {
    accountId: v.optional(v.id("socialAccounts")),
    status: v.optional(contentStatusValidator),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    let items: Doc<"contentItems">[];

    if (args.status) {
      items = await ctx.db
        .query("contentItems")
        .withIndex("by_status", (q) =>
          q.eq("userId", userId).eq("status", args.status!)
        )
        .collect();
    } else {
      items = await ctx.db
        .query("contentItems")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
    }

    if (args.accountId) {
      items = items.filter((item) => item.accountId === args.accountId);
    }

    if (args.search && args.search.trim()) {
      const q = args.search.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.body && item.body.toLowerCase().includes(q))
      );
    }

    // Fetch user's social accounts to map details
    const accounts = await ctx.db
      .query("socialAccounts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const accountMap = new Map<Id<"socialAccounts">, Doc<"socialAccounts">>(
      accounts.map((a) => [a._id, a])
    );

    const enriched = items.map((item) => {
      const account = accountMap.get(item.accountId);
      return {
        ...item,
        account: account
          ? {
              _id: account._id,
              platform: account.platform,
              handle: account.handle,
              purpose: account.purpose,
            }
          : null,
      };
    });

    // Sort: scheduled items by scheduledAt asc, then by creationTime desc
    return enriched.sort((a, b) => {
      if (a.scheduledAt && b.scheduledAt) {
        return a.scheduledAt - b.scheduledAt;
      }
      if (a.scheduledAt) return -1;
      if (b.scheduledAt) return 1;
      return b._creationTime - a._creationTime;
    });
  },
});

/**
 * Get a single content item by ID with account details.
 */
export const getContentItem = query({
  args: {
    contentId: v.id("contentItems"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.contentId);

    if (!item || item.userId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Content item not found or unauthorized",
      });
    }

    const account = await ctx.db.get(item.accountId);

    return {
      ...item,
      account: account
        ? {
            _id: account._id,
            platform: account.platform,
            handle: account.handle,
            purpose: account.purpose,
          }
        : null,
    };
  },
});

/**
 * Aggregated metrics for the content overview header.
 */
export const getContentStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);

    const [items, accounts] = await Promise.all([
      ctx.db
        .query("contentItems")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("socialAccounts")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
    ]);

    const totalItems = items.length;
    const ideas = items.filter((i) => i.status === "idea").length;
    const drafting = items.filter((i) => i.status === "drafting").length;
    const scheduled = items.filter((i) => i.status === "scheduled").length;
    const posted = items.filter((i) => i.status === "posted").length;

    // Scheduled this week calculation
    const now = Date.now();
    const startOfWeek = new Date();
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const scheduledThisWeek = items.filter(
      (i) =>
        i.status === "scheduled" &&
        i.scheduledAt &&
        i.scheduledAt >= startOfWeek.getTime() &&
        i.scheduledAt <= endOfWeek.getTime()
    ).length;

    return {
      totalItems,
      ideas,
      drafting,
      scheduled,
      posted,
      scheduledThisWeek,
      totalAccounts: accounts.length,
    };
  },
});

/**
 * List scheduled content within a time range for Unified Calendar integration.
 */
export const listScheduledContent = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const items = await ctx.db
      .query("contentItems")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.neq(q.field("scheduledAt"), undefined),
          q.gte(q.field("scheduledAt"), args.startDate),
          q.lte(q.field("scheduledAt"), args.endDate)
        )
      )
      .collect();

    const accounts = await ctx.db
      .query("socialAccounts")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const accountMap = new Map<Id<"socialAccounts">, Doc<"socialAccounts">>(
      accounts.map((a) => [a._id, a])
    );

    return items.map((item) => {
      const account = accountMap.get(item.accountId);
      return {
        ...item,
        account: account
          ? {
              _id: account._id,
              platform: account.platform,
              handle: account.handle,
              purpose: account.purpose,
            }
          : null,
      };
    });
  },
});

// ============================================================================
// Mutations
// ============================================================================

/**
 * Create a new social account.
 */
export const createSocialAccount = mutation({
  args: {
    platform: v.string(),
    handle: v.string(),
    purpose: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const trimmedHandle = args.handle.trim();
    const formattedHandle = trimmedHandle.startsWith("@")
      ? trimmedHandle
      : `@${trimmedHandle}`;

    const accountId = await ctx.db.insert("socialAccounts", {
      userId,
      platform: args.platform.trim().toLowerCase(),
      handle: formattedHandle,
      purpose: args.purpose?.trim(),
    });

    return accountId;
  },
});

/**
 * Update an existing social account.
 */
export const updateSocialAccount = mutation({
  args: {
    accountId: v.id("socialAccounts"),
    patch: v.object({
      platform: v.optional(v.string()),
      handle: v.optional(v.string()),
      purpose: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const account = await ctx.db.get(args.accountId);

    if (!account || account.userId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Social account not found or unauthorized",
      });
    }

    const updates: Partial<Doc<"socialAccounts">> = {};
    if (args.patch.platform !== undefined) {
      updates.platform = args.patch.platform.trim().toLowerCase();
    }
    if (args.patch.handle !== undefined) {
      const h = args.patch.handle.trim();
      updates.handle = h.startsWith("@") ? h : `@${h}`;
    }
    if (args.patch.purpose !== undefined) {
      updates.purpose = args.patch.purpose.trim() || undefined;
    }

    await ctx.db.patch(args.accountId, updates);
    return args.accountId;
  },
});

/**
 * Remove a social account and cascade delete its associated content.
 */
export const removeSocialAccount = mutation({
  args: {
    accountId: v.id("socialAccounts"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const account = await ctx.db.get(args.accountId);

    if (!account || account.userId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Social account not found or unauthorized",
      });
    }

    // Cascade delete associated content items
    const contentItems = await ctx.db
      .query("contentItems")
      .withIndex("by_account", (q) => q.eq("accountId", args.accountId))
      .collect();

    for (const item of contentItems) {
      await ctx.db.delete(item._id);
    }

    await ctx.db.delete(args.accountId);
    return args.accountId;
  },
});

/**
 * Create a new content item.
 */
export const createContentItem = mutation({
  args: {
    accountId: v.id("socialAccounts"),
    title: v.string(),
    status: v.optional(contentStatusValidator),
    scheduledAt: v.optional(v.number()),
    body: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const account = await ctx.db.get(args.accountId);
    if (!account || account.userId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Target social account not found or unauthorized",
      });
    }

    const status = args.status ?? (args.scheduledAt ? "scheduled" : "idea");

    const contentId = await ctx.db.insert("contentItems", {
      userId,
      accountId: args.accountId,
      title: args.title.trim(),
      status,
      scheduledAt: args.scheduledAt,
      body: args.body?.trim(),
    });

    return contentId;
  },
});

/**
 * Update an existing content item.
 */
export const updateContentItem = mutation({
  args: {
    contentId: v.id("contentItems"),
    patch: v.object({
      accountId: v.optional(v.id("socialAccounts")),
      title: v.optional(v.string()),
      status: v.optional(contentStatusValidator),
      scheduledAt: v.optional(v.union(v.number(), v.null())),
      body: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.contentId);

    if (!item || item.userId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Content item not found or unauthorized",
      });
    }

    const updates: Partial<Doc<"contentItems">> = {};

    if (args.patch.accountId !== undefined) {
      const account = await ctx.db.get(args.patch.accountId);
      if (!account || account.userId !== userId) {
        throw new ConvexError({
          code: "NOT_FOUND",
          message: "Target social account not found or unauthorized",
        });
      }
      updates.accountId = args.patch.accountId;
    }

    if (args.patch.title !== undefined) {
      updates.title = args.patch.title.trim();
    }

    if (args.patch.status !== undefined) {
      updates.status = args.patch.status;
    }

    if (args.patch.scheduledAt !== undefined) {
      updates.scheduledAt = args.patch.scheduledAt ?? undefined;
    }

    if (args.patch.body !== undefined) {
      updates.body = args.patch.body;
    }

    await ctx.db.patch(args.contentId, updates);
    return args.contentId;
  },
});

/**
 * Remove a content item.
 */
export const removeContentItem = mutation({
  args: {
    contentId: v.id("contentItems"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.contentId);

    if (!item || item.userId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Content item not found or unauthorized",
      });
    }

    await ctx.db.delete(args.contentId);
    return args.contentId;
  },
});

/**
 * Quick stage transition (e.g. dragging across Kanban columns).
 */
export const updateContentStatus = mutation({
  args: {
    contentId: v.id("contentItems"),
    status: contentStatusValidator,
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.contentId);

    if (!item || item.userId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Content item not found or unauthorized",
      });
    }

    await ctx.db.patch(args.contentId, {
      status: args.status,
    });

    return args.contentId;
  },
});

/**
 * Schedule a content item with date & time.
 */
export const scheduleContent = mutation({
  args: {
    contentId: v.id("contentItems"),
    scheduledAt: v.union(v.number(), v.null()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.contentId);

    if (!item || item.userId !== userId) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Content item not found or unauthorized",
      });
    }

    if (args.scheduledAt === null) {
      await ctx.db.patch(args.contentId, {
        scheduledAt: undefined,
        status: item.status === "scheduled" ? "drafting" : item.status,
      });
    } else {
      await ctx.db.patch(args.contentId, {
        scheduledAt: args.scheduledAt,
        status: "scheduled",
      });
    }

    return args.contentId;
  },
});
