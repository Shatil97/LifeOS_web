"use client";

import { ReactNode } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";

const convexUrl =
  process.env.NEXT_PUBLIC_CONVEX_URL || "https://placeholder.convex.cloud";

const convex = new ConvexReactClient(convexUrl);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const isProduction =
    process.env.NEXT_PUBLIC_LIFEOS_MODE === "production" ||
    process.env.LIFEOS_MODE === "production";

  if (isProduction) {
    return (
      <ConvexAuthProvider client={convex}>
        {children}
      </ConvexAuthProvider>
    );
  }

  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
