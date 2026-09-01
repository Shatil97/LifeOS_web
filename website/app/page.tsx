"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/today");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground animate-pulse">
        <Sparkles className="w-4 h-4 text-primary animate-spin" />
        <span>Loading Life OS Command Center...</span>
      </div>
    </div>
  );
}
