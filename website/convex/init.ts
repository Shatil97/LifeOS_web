import { query } from "./_generated/server";
import { ConvexError } from "convex/values";

/**
 * Startup assertion for deployment environment safety (TC-A05).
 * Validates that dev mode (`LIFEOS_MODE=dev`) is never accidentally deployed or run
 * against a production Convex cloud environment.
 */
export const verifyEnvironment = query({
  args: {},
  handler: async () => {
    const lifeosMode = process.env.LIFEOS_MODE || "dev";
    const convexCloudUrl = process.env.CONVEX_CLOUD_URL || process.env.CONVEX_URL || "";

    // Check if the deployment is a production deployment URL
    const isProdDeployment =
      process.env.CONVEX_DEPLOYMENT?.startsWith("prod:") ||
      convexCloudUrl.includes(".convex.cloud") && !convexCloudUrl.includes("dev:") && process.env.IS_PROD_DEPLOYMENT === "true";

    if (isProdDeployment && lifeosMode === "dev") {
      throw new ConvexError({
        code: "INVALID_ENVIRONMENT_CONFIGURATION",
        message:
          "FATAL: Dev mode (LIFEOS_MODE=dev) cannot be run on a production Convex deployment. Change LIFEOS_MODE to 'production' in your production environment settings.",
      });
    }

    return {
      status: "ok",
      lifeosMode,
      isProdDeployment: Boolean(isProdDeployment),
    };
  },
});
