import { ConvexError } from "convex/values";
import { MutationCtx, QueryCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export async function getCurrentUserId(
  ctx: QueryCtx | MutationCtx
): Promise<Id<"users">> {
  const isProduction = process.env.LIFEOS_MODE === "production";

  if (isProduction) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new ConvexError({
        code: "UNAUTHENTICATED",
        message: "You must be signed in to perform this action",
      });
    }

    const email = identity.email;
    if (!email) {
      // Fallback if identity has no email but tokenIdentifier
      const user = await ctx.db
        .query("users")
        .filter((q) => q.eq(q.field("isDummy"), false))
        .first();
      if (user) return user._id;
    }

    let user = email
      ? await ctx.db
          .query("users")
          .withIndex("by_email", (q) => q.eq("email", email))
          .first()
      : null;

    if (!user && email && "insert" in ctx.db) {
      // Auto-provision user on first production sign in (mutation context)
      const db = ctx.db as MutationCtx["db"];
      const userId = await db.insert("users", {
        name: identity.name || email.split("@")[0] || "Production User",
        email: email,
        isDummy: false,
      });
      return userId;
    }

    if (!user) {
      throw new ConvexError({
        code: "USER_NOT_FOUND",
        message: "User record not found. Please sign in to create your account.",
      });
    }

    return user._id;
  }

  // Dev mode: return the seeded dummy user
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
