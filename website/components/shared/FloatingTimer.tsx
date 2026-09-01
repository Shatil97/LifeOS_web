"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useFocusContext } from "@/contexts/FocusContext";
import { Pause, Play, Square, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function FloatingTimer() {
  const router = useRouter();
  const {
    isRunning,
    secondsLeft,
    totalSeconds,
    sessionType,
    activeTask,
    handlePauseTimer,
    handleStartTimer,
    handleSessionFinished,
  } = useFocusContext();

  // Only render when there's an active session (running or paused mid-session)
  const hasActiveSession = isRunning || (secondsLeft < totalSeconds && secondsLeft > 0);
  if (!hasActiveSession) return null;

  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;
  const isWork = sessionType === "work";

  return (
    <div
      className={cn(
        // Desktop: inline in topbar | Mobile: fixed bottom-right
        "fixed bottom-4 right-4 z-50",
        "lg:static lg:bottom-auto lg:right-auto lg:z-auto"
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-lg",
          "bg-card border-border",
          "transition-all duration-200",
          isRunning && isWork && "border-primary/50 shadow-primary/10"
        )}
      >
        {/* Phase indicator dot */}
        <span
          className={cn(
            "w-2 h-2 rounded-full shrink-0",
            isWork ? "bg-primary animate-pulse" : "bg-sky-400"
          )}
        />

        {/* Timer display — click to navigate to /focus */}
        <button
          aria-label="Open focus timer"
          onClick={() => router.push("/focus")}
          className="font-mono text-sm font-semibold text-foreground tabular-nums hover:text-primary transition-colors"
        >
          {formatTime(secondsLeft)}
        </button>

        {/* Task name (truncated) */}
        {activeTask && (
          <span className="text-xs text-muted-foreground max-w-[100px] truncate hidden sm:block">
            {activeTask.title}
          </span>
        )}

        {/* Progress bar */}
        <div className="w-10 h-1 rounded-full bg-border overflow-hidden hidden sm:block">
          <div
            className="h-full bg-primary transition-all duration-1000"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Pause / Resume */}
        <button
          aria-label={isRunning ? "Pause timer" : "Resume timer"}
          onClick={() => isRunning ? handlePauseTimer() : handleStartTimer()}
          className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-[var(--card-elevated)] text-muted-foreground hover:text-foreground transition-all"
        >
          {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
        </button>

        {/* Stop */}
        <button
          aria-label="End focus session"
          onClick={() => handleSessionFinished()}
          className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-all"
        >
          <Square className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
