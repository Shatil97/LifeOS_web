"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Clock,
  Sparkles,
  Target,
  ChevronDown,
  Briefcase,
  GraduationCap,
  Share2,
  Plus,
  Minus,
  Check,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* 4.7 Focus / Timer Components                                               */
/* -------------------------------------------------------------------------- */

export function PomodoroRing({
  seconds = 25 * 60,
  totalSeconds = 25 * 60,
  sessionType = "Focus Session",
  isRunning = false,
  onAdjustDuration,
}: {
  seconds?: number;
  totalSeconds?: number;
  sessionType?: string;
  isRunning?: boolean;
  onAdjustDuration?: (deltaMinutes: number) => void;
}) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  const progressPercent = ((totalSeconds - seconds) / totalSeconds) * 100;

  return (
    <div className="relative w-48 h-48 mx-auto flex items-center justify-center select-none">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="5" className="text-muted/30 fill-none" />
        <circle
          cx="50"
          cy="50"
          r="42"
          stroke="currentColor"
          strokeWidth="5"
          strokeDasharray="263.89"
          strokeDashoffset={263.89 - (263.89 * progressPercent) / 100}
          strokeLinecap="round"
          className="text-primary fill-none transition-all duration-1000"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        {/* If Timer is running -> Clean countdown display */}
        {isRunning ? (
          <div className="space-y-1">
            <span className="text-3xl font-black font-mono tracking-tighter text-foreground block">
              {formatted}
            </span>
            <Badge variant="outline" className="text-[10px] uppercase font-sans font-semibold text-primary border-primary/30 rounded-md">
              {sessionType}
            </Badge>
          </div>
        ) : (
          /* When Not Running / New Session -> In-Circle Time Adjustment */
          <div className="flex flex-col items-center justify-center space-y-1.5">
            <div className="flex items-center justify-center gap-1.5">
              {onAdjustDuration && (
                <button
                  type="button"
                  onClick={() => onAdjustDuration(-5)}
                  title="Reduce 5 minutes"
                  className="w-6 h-6 rounded-full bg-muted/60 hover:bg-primary hover:text-primary-foreground text-muted-foreground flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <Minus className="w-3 h-3" />
                </button>
              )}

              <span className="text-3xl font-black font-mono tracking-tighter text-foreground px-1">
                {formatted}
              </span>

              {onAdjustDuration && (
                <button
                  type="button"
                  onClick={() => onAdjustDuration(5)}
                  title="Add 5 minutes"
                  className="w-6 h-6 rounded-full bg-muted/60 hover:bg-primary hover:text-primary-foreground text-muted-foreground flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <Plus className="w-3 h-3" />
                </button>
              )}
            </div>

            <Badge variant="outline" className="text-[10px] uppercase font-sans font-semibold text-primary border-primary/30 rounded-md">
              {sessionType}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}

export function FocusControls({
  isRunning = false,
  onToggle,
  onReset,
}: {
  isRunning?: boolean;
  onToggle?: () => void;
  onReset?: () => void;
}) {
  return (
    <div className="flex items-center justify-center gap-3">
      <Button variant="outline" size="icon" onClick={onReset} className="rounded-lg h-9 w-9">
        <RotateCcw className="w-4 h-4 text-muted-foreground" />
      </Button>
      <Button size="default" onClick={onToggle} className="gap-2 px-6 rounded-lg font-semibold shadow-xs">
        {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
        <span>{isRunning ? "Pause Focus" : "Start Focus"}</span>
      </Button>
      <Button variant="outline" size="icon" className="rounded-lg h-9 w-9">
        <SkipForward className="w-4 h-4 text-muted-foreground" />
      </Button>
    </div>
  );
}

export function FocusTimer() {
  const [mode, setMode] = useState<"focus" | "short" | "long">("focus");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [seconds, setSeconds] = useState(25 * 60);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState("1");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const focusTasks = [
    { id: "1", title: "CSE327 Lab Architecture Report", domain: "Study", icon: "📚" },
    { id: "2", title: "Life OS Web Landing Hero Section", domain: "Projects", icon: "🚀" },
    { id: "3", title: "Weekly Content Draft & Review", domain: "Content", icon: "🎬" },
    { id: "4", title: "General Deep Work & Coding", domain: "Personal", icon: "⚡" },
  ];

  const currentTask = focusTasks.find((t) => t.id === selectedTaskId) || focusTasks[0];

  // Close dropdown menu on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleAdjustFocusDuration = (deltaMins: number) => {
    if (isRunning) return;
    const nextMins = Math.max(5, Math.min(120, focusMinutes + deltaMins));
    setFocusMinutes(nextMins);
    if (mode === "focus") {
      setSeconds(nextMins * 60);
      setTotalSeconds(nextMins * 60);
    }
  };

  const handleModeChange = (newMode: "focus" | "short" | "long") => {
    setMode(newMode);
    setIsRunning(false);
    if (newMode === "focus") {
      setSeconds(focusMinutes * 60);
      setTotalSeconds(focusMinutes * 60);
    } else if (newMode === "short") {
      setSeconds(5 * 60);
      setTotalSeconds(5 * 60);
    } else {
      setSeconds(15 * 60);
      setTotalSeconds(15 * 60);
    }
  };

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <Card className="p-5 text-center space-y-4 max-w-md mx-auto rounded-lg">
      {/* 1. Modern Focus Target Dropdown Menu */}
      <div className="relative text-left space-y-1.5" ref={menuRef}>
        <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Target className="w-3.5 h-3.5 text-primary" /> Focus Target Task / Domain
        </label>
        
        {/* Custom Dropdown Trigger */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={cn(
            "w-full flex items-center justify-between px-3 py-2 rounded-lg bg-card/60 border text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-xs",
            isMenuOpen ? "border-primary ring-1 ring-primary/40 text-foreground" : "border-border hover:border-muted-foreground/60 text-foreground"
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-base leading-none shrink-0">{currentTask.icon}</span>
            <span className="truncate">{currentTask.title}</span>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-medium text-primary border-primary/30 rounded-md shrink-0">
              {currentTask.domain}
            </Badge>
          </div>
          <ChevronDown className={cn("w-4 h-4 text-muted-foreground shrink-0 transition-transform", isMenuOpen && "rotate-180")} />
        </button>

        {/* Custom Floating Popover Menu */}
        {isMenuOpen && (
          <div className="absolute left-0 right-0 mt-1 z-50 rounded-xl bg-[#1E1E1E] border border-[#2D2D2D] shadow-2xl p-1.5 space-y-1 text-foreground animate-in fade-in zoom-in-95 font-sans">
            {focusTasks.map((t) => {
              const isSelected = t.id === selectedTaskId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedTaskId(t.id);
                    setIsMenuOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer text-left",
                    isSelected ? "bg-[#2E3440] text-primary" : "text-neutral-200 hover:bg-[#2A2A2A]"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-base leading-none shrink-0">{t.icon}</span>
                    <span className="truncate">{t.title}</span>
                    <span className="text-[11px] text-neutral-400 font-mono">({t.domain})</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-primary shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Mode Switches */}
      <div className="flex items-center justify-center gap-1.5 pt-1">
        <Button
          variant={mode === "focus" ? "default" : "outline"}
          size="xs"
          className="rounded-md text-xs"
          onClick={() => handleModeChange("focus")}
        >
          Focus ({focusMinutes}m)
        </Button>
        <Button
          variant={mode === "short" ? "default" : "outline"}
          size="xs"
          className="rounded-md text-xs"
          onClick={() => handleModeChange("short")}
        >
          Short Break (5m)
        </Button>
        <Button
          variant={mode === "long" ? "default" : "outline"}
          size="xs"
          className="rounded-md text-xs"
          onClick={() => handleModeChange("long")}
        >
          Long Break (15m)
        </Button>
      </div>

      {/* 3. Pomodoro SVG Ring with In-Circle Adjusters */}
      <PomodoroRing
        seconds={seconds}
        totalSeconds={totalSeconds}
        sessionType={mode === "focus" ? "Focus Session" : "Rest Break"}
        isRunning={isRunning}
        onAdjustDuration={mode === "focus" ? handleAdjustFocusDuration : undefined}
      />

      {/* 4. Controls */}
      <FocusControls
        isRunning={isRunning}
        onToggle={() => setIsRunning(!isRunning)}
        onReset={() => {
          setIsRunning(false);
          setSeconds(totalSeconds);
        }}
      />
    </Card>
  );
}
