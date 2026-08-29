"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  BookOpen,
  CheckSquare,
  Flame,
  Flag,
  Share2,
  Check,
  Target,
  GraduationCap,
  Sun,
  Briefcase,
  MapPin,
  Users,
  FileText,
  Paperclip,
  Tag as TagIcon,
  Sparkles,
  Car,
  FolderGit2,
} from "lucide-react";

export function CalendarNavBar({
  dateRange = "August 2026",
  onPrev,
  onNext,
  onToday,
}: {
  dateRange?: string;
  onPrev?: () => void;
  onNext?: () => void;
  onToday?: () => void;
}) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-card border border-border">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="xs" onClick={onToday} className="font-semibold rounded-md">
          Today
        </Button>
        <div className="flex items-center">
          <Button variant="ghost" size="icon-xs" onClick={onPrev}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon-xs" onClick={onNext}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <h3 className="text-sm font-bold text-foreground px-2">{dateRange}</h3>
      </div>

      <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-md border border-border">
        {["Day", "Week", "Month", "Year"].map((v, i) => (
          <button
            key={v}
            className={cn(
              "px-2.5 py-0.5 rounded text-xs font-semibold transition-all cursor-pointer",
              i === 2 ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Schedule Timeline Card & Schedule View Components                          */
/* -------------------------------------------------------------------------- */

export type ScheduleColorTheme = "neutral" | "emerald" | "purple" | "sky" | "amber" | "rose" | "indigo";
export type ScheduleItemType = "task" | "event";

export interface ScheduleItem {
  id: string | number;
  title: string;
  startTime: string;
  endTime: string;
  type?: ScheduleItemType; // "task" (shows checkbox) vs "event" (shows icon)
  subtitle?: string;
  location?: string;
  bulletPoints?: string[];
  tag?: string;
  attachment?: string;
  colorTheme?: ScheduleColorTheme;
  icon?: React.ComponentType<{ className?: string }>;
  completed?: boolean;
}

const colorVariants: Record<
  ScheduleColorTheme,
  {
    card: string;
    iconBg: string;
    iconText: string;
    dot: string;
    badge: string;
  }
> = {
  neutral: {
    card: "bg-card border-border hover:border-border/80 text-foreground shadow-xs",
    iconBg: "bg-muted/80 border-border/80 text-foreground",
    iconText: "text-muted-foreground",
    dot: "bg-muted-foreground/60",
    badge: "bg-muted/70 border-border/80 text-muted-foreground",
  },
  emerald: {
    card: "bg-emerald-500/[0.04] hover:bg-emerald-500/[0.07] border-emerald-500/20 dark:bg-emerald-500/[0.05] dark:border-emerald-500/25",
    iconBg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
    iconText: "text-emerald-400",
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]",
    badge: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
  },
  purple: {
    card: "bg-purple-500/[0.04] hover:bg-purple-500/[0.07] border-purple-500/20 dark:bg-purple-500/[0.05] dark:border-purple-500/25",
    iconBg: "bg-purple-500/15 border-purple-500/30 text-purple-400",
    iconText: "text-purple-400",
    dot: "bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.4)]",
    badge: "bg-purple-500/10 border-purple-500/20 text-purple-400",
  },
  sky: {
    card: "bg-sky-500/[0.04] hover:bg-sky-500/[0.07] border-sky-500/20 dark:bg-sky-500/[0.05] dark:border-sky-500/25",
    iconBg: "bg-sky-500/15 border-sky-500/30 text-sky-400",
    iconText: "text-sky-400",
    dot: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.4)]",
    badge: "bg-sky-500/10 border-sky-500/20 text-sky-400",
  },
  amber: {
    card: "bg-amber-500/[0.04] hover:bg-amber-500/[0.07] border-amber-500/20 dark:bg-amber-500/[0.05] dark:border-amber-500/25",
    iconBg: "bg-amber-500/15 border-amber-500/30 text-amber-400",
    iconText: "text-amber-400",
    dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.4)]",
    badge: "bg-amber-500/10 border-amber-500/20 text-amber-400",
  },
  rose: {
    card: "bg-rose-500/[0.04] hover:bg-rose-500/[0.07] border-rose-500/20 dark:bg-rose-500/[0.05] dark:border-rose-500/25",
    iconBg: "bg-rose-500/15 border-rose-500/30 text-rose-400",
    iconText: "text-rose-400",
    dot: "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.4)]",
    badge: "bg-rose-500/10 border-rose-500/20 text-rose-400",
  },
  indigo: {
    card: "bg-indigo-500/[0.04] hover:bg-indigo-500/[0.07] border-indigo-500/20 dark:bg-indigo-500/[0.05] dark:border-indigo-500/25",
    iconBg: "bg-indigo-500/15 border-indigo-500/30 text-indigo-400",
    iconText: "text-indigo-400",
    dot: "bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.4)]",
    badge: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
  },
};

export function ScheduleTimelineCard({
  title,
  startTime,
  endTime,
  type = "event",
  subtitle,
  location,
  bulletPoints,
  tag,
  attachment,
  colorTheme = "neutral",
  icon: IconComponent,
  completed = false,
  onToggle,
  className,
}: {
  title: string;
  startTime: string;
  endTime: string;
  type?: ScheduleItemType;
  subtitle?: string;
  location?: string;
  bulletPoints?: string[];
  tag?: string;
  attachment?: string;
  colorTheme?: ScheduleColorTheme;
  icon?: React.ComponentType<{ className?: string }>;
  completed?: boolean;
  onToggle?: () => void;
  className?: string;
}) {
  const theme = colorVariants[colorTheme] || colorVariants.neutral;
  const isTask = type === "task";

  return (
    <div
      className={cn(
        "rounded-2xl border p-4 transition-all duration-200 flex flex-col justify-between gap-3 backdrop-blur-xs",
        theme.card,
        completed && "opacity-60",
        className
      )}
    >
      {/* Header Row: Leading Checkbox (for task) or Icon/Dot (for event) + Title on Left, Time Range on Right */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {isTask ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggle?.();
              }}
              className={cn(
                "w-4.5 h-4.5 rounded-[4px] flex items-center justify-center transition-all shrink-0 border-2 mt-0.5 cursor-pointer",
                completed
                  ? "bg-neutral-800 border-neutral-700 text-neutral-300"
                  : "border-muted-foreground/40 hover:border-primary hover:bg-primary/5"
              )}
            >
              {completed && <Check className="w-3 h-3 stroke-[2.5]" />}
            </button>
          ) : IconComponent ? (
            <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border", theme.iconBg)}>
              <IconComponent className="w-3.5 h-3.5" />
            </div>
          ) : (
            <span className={cn("w-2.5 h-2.5 rounded-full shrink-0", theme.dot)} />
          )}

          <h4
            className={cn(
              "text-sm sm:text-base font-bold tracking-tight text-foreground truncate",
              completed && "line-through text-muted-foreground"
            )}
          >
            {title}
          </h4>
        </div>

        <span className="text-xs font-mono text-muted-foreground/80 shrink-0 tracking-tight pt-0.5">
          {startTime} — {endTime}
        </span>
      </div>

      {/* Middle Content Section */}
      <div className="space-y-2 pl-0.5">
        {/* Subtitle / Description */}
        {subtitle && (
          <p className="text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed">
            {subtitle}
          </p>
        )}

        {/* Location with MapPin Icon */}
        {location && (
          <div className="flex items-start gap-1.5 text-xs text-muted-foreground/90 pt-0.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-primary" />
            <span className="leading-snug">{location}</span>
          </div>
        )}

        {/* Bullet Points / Subtasks */}
        {bulletPoints && bulletPoints.length > 0 && (
          <ul className="space-y-1.5 pt-1">
            {bulletPoints.map((item, idx) => (
              <li key={idx} className="flex items-center gap-2 text-xs text-muted-foreground/90">
                <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", theme.dot)} />
                <span className="leading-tight">{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer Elements: Tag Pill & File Attachment Chip */}
      {(tag || attachment) && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {tag && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors",
                theme.badge
              )}
            >
              {tag}
            </span>
          )}

          {attachment && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-lg bg-background/50 border border-border/70 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              <FileText className="w-3.5 h-3.5 text-primary" />
              <span>{attachment}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function DayTimelineSlots() {
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([
    {
      id: "1",
      title: "Good morning!",
      startTime: "07:00",
      endTime: "09:00",
      type: "event",
      subtitle: "Morning routine",
      colorTheme: "emerald", // User given subtle color
      icon: Sun,
    },
    {
      id: "2",
      title: "Finish CSE327 project milestone",
      startTime: "09:00",
      endTime: "11:00",
      type: "task", // Task with checkbox
      subtitle: "Review architectural diagram & commit repo",
      tag: "Life OS Dev",
      colorTheme: "purple", // Subtle purple tint
      completed: false,
    },
    {
      id: "3",
      title: "Road / Commute",
      startTime: "11:00",
      endTime: "12:00",
      type: "event",
      location: "116 New Montgomery St #700, San Francisco, CA 94105",
      colorTheme: "neutral", // Default neutral
      icon: Car,
    },
    {
      id: "4",
      title: "Sprint Sync & Demo",
      startTime: "12:00",
      endTime: "14:00",
      type: "event",
      bulletPoints: ["Last updates", "Weekly plan", "Role distribution"],
      attachment: "Jun-8_commute.pptx",
      colorTheme: "sky", // Subtle sky tint
      icon: Users,
    },
  ]);

  const handleToggleTask = (id: string | number) => {
    setScheduleItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  return (
    <div className="space-y-3 p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-xs">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Schedule Timeline Cards
          </h4>
          <p className="text-xs text-muted-foreground/80 mt-0.5">
            Tasks with checkboxes vs events with icons, neutral defaults & ultra-subtle color tints
          </p>
        </div>
        <Badge variant="outline" className="font-mono text-[10px] text-primary">
          Today
        </Badge>
      </div>

      {/* Vertical Timeline View */}
      <div className="relative pt-2">
        {/* Left Column Time Markers with Guideline Tracks */}
        <div className="space-y-4">
          {scheduleItems.map((item) => (
            <div key={item.id} className="relative flex items-start gap-4">
              {/* Left Time Indicator */}
              <div className="w-12 shrink-0 pt-3 text-right">
                <span className="font-mono text-xs font-semibold text-muted-foreground">
                  {item.startTime}
                </span>
              </div>

              {/* Connecting Track Line */}
              <div className="relative flex flex-col items-center self-stretch">
                <div className="w-2.5 h-2.5 rounded-full border-2 border-primary bg-background shrink-0 mt-3.5 z-10" />
                <div className="w-px flex-1 bg-border/80 my-1" />
              </div>

              {/* Schedule Card on the Right */}
              <div className="flex-1 min-w-0 pb-1">
                <ScheduleTimelineCard
                  title={item.title}
                  startTime={item.startTime}
                  endTime={item.endTime}
                  type={item.type}
                  subtitle={item.subtitle}
                  location={item.location}
                  bulletPoints={item.bulletPoints}
                  tag={item.tag}
                  attachment={item.attachment}
                  colorTheme={item.colorTheme}
                  icon={item.icon}
                  completed={item.completed}
                  onToggle={() => handleToggleTask(item.id)}
                />
              </div>
            </div>
          ))}
          {/* Final End Marker */}
          <div className="flex items-center gap-4">
            <div className="w-12 shrink-0 text-right">
              <span className="font-mono text-xs text-muted-foreground/60">
                14:00
              </span>
            </div>
            <div className="w-2.5 h-2.5 rounded-full bg-border shrink-0" />
            <div className="flex-1 border-t border-dashed border-border/50" />
          </div>
        </div>
      </div>
    </div>
  );
}
