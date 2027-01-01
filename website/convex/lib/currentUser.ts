import { ConvexError } from "convex/values";
import { MutationCtx, QueryCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export async function getCurrentUserId(
  ctx: QueryCtx | MutationCtx
): Promise<Id<"users">> {
  const identity = await ctx.auth.getUserIdentity();

  if (identity) {
    // 1. Primary lookup: identity.subject in Convex Auth may be "userId|accountId"
    const userIdString = identity.subject.split("|")[0];
    const userId = userIdString as Id<"users">;
    try {
      const user = await ctx.db.get(userId);
      if (user) {
        return user._id;
      }
    } catch {
      // Ignore if subject format isn't a direct db id
    }

    // 2. Secondary lookup: find by email
    const email = identity.email;
    if (email) {
      const userByEmail = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", email))
        .first();

      if (userByEmail) return userByEmail._id;

      if ("insert" in ctx.db) {
        const db = ctx.db as MutationCtx["db"];
        return await db.insert("users", {
          name: identity.name || email.split("@")[0] || "User",
          email: email,
          isDummy: false,
        });
      }
    }

    return userId;
  }

  // Signed-out access is allowed only when dev mode is set explicitly.
  if (process.env.LIFEOS_MODE !== "dev") {
    throw new ConvexError({
      code: "UNAUTHENTICATED",
      message: "You must be signed in to perform this action",
    });
  }

  // Dev mode fallback: return seeded dummy user
  const dummyUser = await ctx.db
    .query("users")
    .filter((q) => q.eq(q.field("isDummy"), true))
    .first();

  if (!dummyUser) {
    throw new ConvexError({
      code: "DUMMY_USER_NOT_SEEDED",
      message: "Dev mode dummy user not found. Please run seed:seedDummyUser",
    });
  }

  return dummyUser._id;
}

/** Throws unless every given document exists and belongs to the user. */
export async function assertOwned(
  ctx: QueryCtx | MutationCtx,
  userId: Id<"users">,
  ids: (Id<"tasks" | "lists" | "projects" | "folders"> | null | undefined)[]
) {
  for (const id of ids) {
    if (!id) continue;
    const doc = await ctx.db.get(id);
    if (!doc || doc.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Linked item not found or permission denied",
      });
    }
  }
}
