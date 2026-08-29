"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Flame, Check, Calendar, Trophy, Zap } from "lucide-react";

export function HabitStreakDisplay({
  streak = 14,
  longestStreak = 30,
}: {
  streak?: number;
  longestStreak?: number;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border">
      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
        <Flame className="w-5 h-5 fill-primary text-primary" />
      </div>
      <div className="space-y-0.5">
        <p className="text-sm font-bold text-foreground">{streak} Day Current Streak</p>
        <p className="text-xs text-muted-foreground">Personal best: <strong className="text-foreground">{longestStreak} days</strong></p>
      </div>
    </div>
  );
}

export function HabitCompletionStats({
  rate7d = 85,
  rate30d = 92,
  rate90d = 78,
}: {
  rate7d?: number;
  rate30d?: number;
  rate90d?: number;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {[
        { label: "7 Days", val: rate7d },
        { label: "30 Days", val: rate30d },
        { label: "90 Days", val: rate90d },
      ].map((stat) => (
        <div key={stat.label} className="p-2.5 rounded-lg bg-card border border-border text-center space-y-1">
          <span className="text-[11px] text-muted-foreground">{stat.label}</span>
          <p className="text-base font-bold font-mono text-primary">{stat.val}%</p>
        </div>
      ))}
    </div>
  );
}

export function HabitCheckinHistoryCalendar() {
  const days = Array.from({ length: 28 }, (_, i) => ({
    day: i + 1,
    checked: [1, 2, 3, 4, 5, 7, 8, 9, 10, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27].includes(i + 1),
  }));

  return (
    <div className="space-y-2 p-3.5 rounded-lg bg-card border border-border">
      <div className="flex items-center justify-between text-xs font-semibold text-foreground">
        <span>Monthly Check-in Log</span>
        <span className="font-mono text-primary text-xs">24/28 Days Done</span>
      </div>
      {/* Monthly days rendered as circles */}
      <div className="grid grid-cols-7 gap-2 pt-1 place-items-center">
        {days.map((d) => (
          <div
            key={d.day}
            className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-mono font-semibold transition-all",
              d.checked
                ? "bg-primary text-primary-foreground font-bold shadow-xs"
                : "bg-muted/40 text-muted-foreground border border-border/40"
            )}
          >
            {d.day}
          </div>
        ))}
      </div>
    </div>
  );
}
