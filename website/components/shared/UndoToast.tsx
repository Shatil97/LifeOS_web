"use client";

import React, { useEffect, useState, useRef } from "react";
import { CheckCircle2, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  durationSeconds?: number;
}

export function UndoToast({
  message,
  onUndo,
  onDismiss,
  durationSeconds = 8,
}: UndoToastProps) {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (timeLeft <= 0) {
      onDismissRef.current();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  return (
    <div
      className={cn(
        "fixed bottom-5 left-1/2 -translate-x-1/2 z-50",
        "flex items-center gap-3 px-4 py-2.5 rounded-xl border border-border shadow-2xl",
        "bg-card text-foreground animate-in fade-in slide-in-from-bottom-3 duration-200"
      )}
    >
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      <span className="text-xs font-medium text-foreground">{message}</span>

      {/* Undo Action Button */}
      <button
        onClick={onUndo}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-bold transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3 h-3" />
        <span>Undo ({timeLeft}s)</span>
      </button>

      {/* Close button */}
      <button
        aria-label="Dismiss toast"
        onClick={onDismiss}
        className="p-1 rounded-md text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
