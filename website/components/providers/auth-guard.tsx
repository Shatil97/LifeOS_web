"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useConvexAuth } from "convex/react";
import { Sparkles, ShieldAlert } from "lucide-react";

function ProductionAuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoading, isAuthenticated } = useConvexAuth();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated && pathname !== "/sign-in") {
        router.replace("/sign-in");
      } else if (isAuthenticated && pathname === "/sign-in") {
        router.replace("/today");
      }
    }
  }, [isLoading, isAuthenticated, pathname]);

  if (pathname === "/sign-in") {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3 text-sm font-medium text-muted-foreground animate-pulse">
          <Sparkles className="w-6 h-6 text-primary animate-spin" />
          <span>Verifying Life OS Authentication...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3 text-sm font-medium text-muted-foreground">
          <ShieldAlert className="w-6 h-6 text-destructive" />
          <span>Authentication required. Redirecting to Sign In...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL === "1" ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ||
    process.env.NEXT_PUBLIC_LIFEOS_MODE === "production" ||
    process.env.LIFEOS_MODE === "production";

  if (!isProduction) {
    return <>{children}</>;
  }

  return <ProductionAuthGuard>{children}</ProductionAuthGuard>;
}
