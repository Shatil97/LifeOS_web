import { ConvexError } from "convex/values";
import { MutationCtx, QueryCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export async function getCurrentUserId(
  ctx: QueryCtx | MutationCtx
): Promise<Id<"users">> {
  const identity = await ctx.auth.getUserIdentity();

  if (identity) {
    const email = identity.email;
    let user = email
      ? await ctx.db
          .query("users")
          .withIndex("by_email", (q) => q.eq("email", email))
          .first()
      : null;

    if (!user && email && "insert" in ctx.db) {
      const db = ctx.db as MutationCtx["db"];
      const userId = await db.insert("users", {
        name: identity.name || email.split("@")[0] || "User",
        email: email,
        isDummy: false,
      });
      return userId;
    }

    if (user) return user._id;
  }

  const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.LIFEOS_MODE === "production" ||
    process.env.VERCEL === "1";

  if (isProduction) {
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
