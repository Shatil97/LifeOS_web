"use client";

import React from "react";
import {
  Lightbulb,
  PenTool,
  CalendarCheck,
  CheckCircle2,
  Share2,
} from "lucide-react";
import { ContentStatsData } from "./types";

export function ContentStatsHeader({
  stats,
}: {
  stats: ContentStatsData;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {/* 1. Total Ideas */}
      <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">Ideas & Angles</span>
          <Lightbulb className="w-4 h-4 text-amber-400" />
        </div>
        <div className="text-xl font-bold font-mono text-amber-400">
          {stats.ideas}
        </div>
        <p className="text-[10px] text-muted-foreground">Raw concepts in backlog</p>
      </div>

      {/* 2. Drafting */}
      <div className="p-3.5 rounded-xl border border-sky-500/20 bg-sky-500/5 space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">In Progress</span>
          <PenTool className="w-4 h-4 text-sky-400" />
        </div>
        <div className="text-xl font-bold font-mono text-sky-400">
          {stats.drafting}
        </div>
        <p className="text-[10px] text-muted-foreground">Writing & editing</p>
      </div>

      {/* 3. Scheduled */}
      <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">Scheduled</span>
          <CalendarCheck className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-xl font-bold font-mono text-emerald-400">
          {stats.scheduled}
        </div>
        <p className="text-[10px] text-muted-foreground">
          {stats.scheduledThisWeek} due this week
        </p>
      </div>

      {/* 4. Published / Posted */}
      <div className="p-3.5 rounded-xl border border-purple-500/20 bg-purple-500/5 space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">Published</span>
          <CheckCircle2 className="w-4 h-4 text-purple-400" />
        </div>
        <div className="text-xl font-bold font-mono text-purple-400">
          {stats.posted}
        </div>
        <p className="text-[10px] text-muted-foreground">Live posts across feeds</p>
      </div>

      {/* 5. Connected Channels */}
      <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl border border-border bg-card space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">Channels</span>
          <Share2 className="w-4 h-4 text-primary" />
        </div>
        <div className="text-xl font-bold font-mono text-white">
          {stats.totalAccounts}
        </div>
        <p className="text-[10px] text-muted-foreground">Connected profiles</p>
      </div>
    </div>
  );
}
