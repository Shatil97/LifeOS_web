import Link from "next/link";
import { Activity, Layers, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0D0D0D] text-[#F3F3F3] p-6 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#FF9E43]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 text-center space-y-6 max-w-lg mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#171717] border border-[#242424] text-xs font-medium text-[#FF9E43] shadow-inner">
          <Activity className="w-3.5 h-3.5 text-[#FF9E43] animate-pulse" />
          <span>System Online</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-[#FF9E43] flex items-center justify-center gap-3">
          <Sparkles className="w-8 h-8 text-[#FF9E43] shrink-0" />
          Life OS
        </h1>

        <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
          Production-grade Next.js App Router application powered by Notion Black & White typography and Light Orange accent system.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link href="/tasks">
            <Button size="lg" className="gap-2 font-bold shadow-md shadow-primary/20">
              <Sparkles className="w-4 h-4" />
              Tasks
            </Button>
          </Link>
          <Link href="/calendar">
            <Button variant="outline" size="lg" className="gap-2 font-semibold">
              Calendar
            </Button>
          </Link>
          <Link href="/habits">
            <Button variant="outline" size="lg" className="gap-2 font-semibold border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
              Habits
            </Button>
          </Link>
          <Link href="/focus">
            <Button variant="outline" size="lg" className="gap-2 font-semibold border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
              Focus
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
