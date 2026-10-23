"use client";

import { ReactNode } from "react";
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";

const convexUrl =
  process.env.NEXT_PUBLIC_CONVEX_URL || "https://dashing-fennec-944.convex.cloud";

// Custom logger to prevent expected authentication rejections (e.g., InvalidSecret, InvalidAccountId)
// from triggering intrusive Next.js Turbopack dev overlay modals while still logging to developer console.
const convexLogger = {
  log: (...args: unknown[]) => console.log(...args),
  warn: (...args: unknown[]) => console.warn(...args),
  error: (...args: unknown[]) => {
    const text = args
      .map((a) => (typeof a === "string" ? a : (a as { message?: string })?.message || ""))
      .join(" ");

    // Demote expected user authentication failure messages to console.warn
    if (
      text.includes("auth:signIn") &&
      (text.includes("InvalidSecret") ||
        text.includes("InvalidAccountId") ||
        text.includes("TooManyFailedAttempts") ||
        text.includes("already exists"))
    ) {
      console.warn(...args);
      return;
    }

    console.error(...args);
  },
  logVerbose: (...args: unknown[]) => console.debug(...args),
};

const convex = new ConvexReactClient(convexUrl, {
  logger: convexLogger,
});

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return <ConvexAuthProvider client={convex}>{children}</ConvexAuthProvider>;
}
