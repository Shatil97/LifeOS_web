"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GraduationCap, BookOpen, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

export function StudyProgressBar({
  label = "Mid Exam Progress",
  studied = 7,
  total = 10,
}: {
  label?: string;
  studied?: number;
  total?: number;
}) {
  const percent = Math.round((studied / total) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs font-semibold">
        <span className="text-foreground">{label}</span>
        <span className="font-mono text-primary">{studied}/{total} ({percent}%)</span>
      </div>
      <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-primary transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function CourseCard({
  title = "Software Engineering",
  fullTitle = "Software Engineering & Architecture",
  credits = 3,
}: {
  title?: string;
  fullTitle?: string;
  credits?: number;
}) {
  return (
    <Card className="p-4 space-y-3.5 rounded-lg">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-foreground">{fullTitle}</h4>
            <span className="text-xs font-semibold text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
              {title}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{credits} Credit Hours</p>
        </div>
        <GraduationCap className="w-5 h-5 text-primary shrink-0" />
      </div>

      <div className="space-y-2 pt-1 border-t border-border/50">
        <StudyProgressBar label="Mid Exam Topics" studied={8} total={10} />
        <StudyProgressBar label="Final Exam Topics" studied={4} total={10} />
      </div>
    </Card>
  );
}

export function SpacedRepetitionSchedule({
  intervals = [
    { label: "1 Day", done: true },
    { label: "3 Days", done: true },
    { label: "7 Days", done: false, active: true },
    { label: "14 Days", done: false },
    { label: "30 Days", done: false },
  ],
}: {
  intervals?: { label: string; done?: boolean; active?: boolean }[];
}) {
  return (
    <div className="space-y-2 p-3 rounded-lg bg-card border border-border">
      <span className="text-xs font-semibold text-foreground">Spaced Repetition Ladder</span>
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {intervals.map((item, idx) => (
          <div
            key={idx}
            className={cn(
              "flex-1 py-1 px-2 rounded-md text-[11px] font-mono text-center border transition-all",
              item.done
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400 font-bold"
                : item.active
                ? "bg-primary/20 border-primary text-primary font-bold animate-pulse"
                : "bg-muted/40 border-border text-muted-foreground"
            )}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
