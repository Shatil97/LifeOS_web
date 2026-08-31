"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  PomodoroRing,
  FocusModeSelector,
  AmbientAudioSelector,
  FocusTaskSelector,
  ZenModeOverlay,
  SessionCompleteModal,
  FocusStatsDashboard,
  soundEngine,
} from "@/components/shared/focus-timer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Clock,
  Sparkles,
  Maximize2,
  BarChart2,
  Flame,
  CheckCircle2,
  Square,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function FocusPage() {
  const [activeTab, setActiveTab] = useState<"timer" | "stats">("timer");
  const [sessionType, setSessionType] = useState<"work" | "short_break" | "long_break">("work");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Timer Durations (in seconds)
  const defaultTimes = {
    work: 25 * 60,
    short_break: 5 * 60,
    long_break: 15 * 60,
  };

  const [totalSeconds, setTotalSeconds] = useState(defaultTimes.work);
  const [secondsLeft, setSecondsLeft] = useState(defaultTimes.work);
  const [isRunning, setIsRunning] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<Id<"focusSessions"> | null>(null);

  // Soundscape
  const [activeSound, setActiveSound] = useState<"none" | "rain" | "whitenoise" | "binaural" | "campfire">("none");

  // Zen Mode & Modals
  const [isZenMode, setIsZenMode] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [completedSessionInfo, setCompletedSessionInfo] = useState<{
    type: string;
    durationMinutes: number;
    taskId?: string | null;
    taskTitle?: string;
  } | null>(null);

  // Convex Queries
  const allTasks = useQuery(api.tasks.listAll, {});
  const focusStats = useQuery(api.focus.getStats, { rangeDays: 7 });
  const recentSessions = useQuery(api.focus.list, { limit: 20 });

  // Convex Mutations
  const startSessionMutation = useMutation(api.focus.startSession);
  const endSessionMutation = useMutation(api.focus.endSession);
  const deleteSessionMutation = useMutation(api.focus.deleteSession);
  const completeTaskMutation = useMutation(api.tasks.complete);

  // Timer Tick Hook
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && secondsLeft === 0) {
      // Session finished naturally!
      handleSessionFinished();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsLeft]);

  // Handle Zen Mode Keyboard Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isZenMode) {
        setIsZenMode(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isZenMode]);

  // Mode Switch
  const handleSelectMode = (mode: "work" | "short_break" | "long_break") => {
    if (isRunning) return;
    setSessionType(mode);
    setTotalSeconds(defaultTimes[mode]);
    setSecondsLeft(defaultTimes[mode]);
  };

  // Adjust duration by delta minutes (e.g. +5 or -5)
  const handleAdjustDuration = (deltaMinutes: number) => {
    if (isRunning) return;
    const newSeconds = Math.max(60, totalSeconds + deltaMinutes * 60);
    setTotalSeconds(newSeconds);
    setSecondsLeft(newSeconds);
  };

  // Play / Pause Toggle
  const handleTogglePlay = async () => {
    if (!isRunning) {
      // Starting / Resuming
      setIsRunning(true);

      if (!currentSessionId) {
        try {
          const sId = await startSessionMutation({
            taskId: selectedTaskId ? (selectedTaskId as Id<"tasks">) : undefined,
            type: sessionType,
            targetDurationSec: totalSeconds,
            ambientSound: activeSound !== "none" ? activeSound : undefined,
          });
          setCurrentSessionId(sId);
        } catch (err) {
          console.error("Failed to start session in Convex:", err);
        }
      }

      if (activeSound !== "none") {
        soundEngine.playPreset(activeSound);
      }
    } else {
      // Pausing
      setIsRunning(false);
      soundEngine.stop();
    }
  };

  // Soundscape Selection
  const handleSelectSound = (sound: "none" | "rain" | "whitenoise" | "binaural" | "campfire") => {
    setActiveSound(sound);
    if (isRunning) {
      soundEngine.playPreset(sound);
    }
  };

  // Reset Timer
  const handleReset = () => {
    setIsRunning(false);
    soundEngine.stop();
    setSecondsLeft(totalSeconds);
    setCurrentSessionId(null);
  };

  // Skip to Next (e.g., from work to break or break to work)
  const handleSkip = () => {
    setIsRunning(false);
    soundEngine.stop();
    setCurrentSessionId(null);

    if (sessionType === "work") {
      handleSelectMode("short_break");
    } else {
      handleSelectMode("work");
    }
  };

  // Stop & Save Early
  const handleStopAndSave = async () => {
    const elapsedSec = totalSeconds - secondsLeft;
    setIsRunning(false);
    soundEngine.stop();

    if (currentSessionId && elapsedSec >= 10) {
      try {
        await endSessionMutation({
          sessionId: currentSessionId,
          durationSec: elapsedSec,
          status: "abandoned",
        });
      } catch (e) {
        console.error("Failed to end session:", e);
      }
    }

    setSecondsLeft(totalSeconds);
    setCurrentSessionId(null);
  };

  // Natural Session Finished (Seconds reached 0)
  const handleSessionFinished = async () => {
    setIsRunning(false);
    soundEngine.stop();
    soundEngine.playChime();

    const durationMins = Math.round(totalSeconds / 60);
    const task = allTasks?.find((t) => t._id === selectedTaskId);

    setCompletedSessionInfo({
      type: sessionType,
      durationMinutes: durationMins,
      taskId: selectedTaskId,
      taskTitle: task?.title,
    });

    if (currentSessionId) {
      try {
        await endSessionMutation({
          sessionId: currentSessionId,
          durationSec: totalSeconds,
          status: "completed",
        });
      } catch (e) {
        console.error("Failed to mark session complete:", e);
      }
    }

    setIsCompleteModalOpen(true);
    setSecondsLeft(totalSeconds);
    setCurrentSessionId(null);
  };

  // Complete Modal Save Note
  const handleSaveSessionNotes = async (notes?: string) => {
    setIsCompleteModalOpen(false);
    // Optionally switch to next mode
    if (sessionType === "work") {
      handleSelectMode("short_break");
    } else {
      handleSelectMode("work");
    }
  };

  const handleMarkTaskComplete = async (taskId: string) => {
    try {
      await completeTaskMutation({ taskId: taskId as Id<"tasks"> });
    } catch (e) {
      console.error("Failed to complete task:", e);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      await deleteSessionMutation({ sessionId: sessionId as Id<"focusSessions"> });
    } catch (e) {
      console.error("Failed to delete session:", e);
    }
  };

  const selectedTask = allTasks?.find((t) => t._id === selectedTaskId);

  return (
    <div className="flex h-screen bg-[#0D0D0D] text-[#F3F3F3] overflow-hidden select-none">
      {/* Sidebar */}
      <Sidebar activeRoute="/focus" />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          title="Focus & Pomodoro"
          breadcrumbs={[{ label: "Life OS", href: "/today" }, { label: "Focus Timer" }]}
        />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl w-full mx-auto">
          {/* Top Bar Tabs: Timer vs Analytics */}
          <div className="flex items-center justify-between pb-2 border-b border-[#222222]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("timer")}
                className={cn(
                  "px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2",
                  activeTab === "timer"
                    ? "bg-[#242424] text-amber-400 shadow-xs"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                <Clock className="w-4 h-4" />
                <span>Timer & Execution</span>
              </button>

              <button
                onClick={() => setActiveTab("stats")}
                className={cn(
                  "px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2",
                  activeTab === "stats"
                    ? "bg-[#242424] text-cyan-400 shadow-xs"
                    : "text-neutral-400 hover:text-white"
                )}
              >
                <BarChart2 className="w-4 h-4" />
                <span>Analytics & History</span>
              </button>
            </div>

            {activeTab === "timer" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsZenMode(true)}
                className="gap-2 bg-[#171717] border-[#2A2A2A] hover:bg-[#252525] text-neutral-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Zen Mode</span>
              </Button>
            )}
          </div>

          {activeTab === "timer" ? (
            <div className="space-y-6 max-w-2xl mx-auto py-2">
              {/* Mode Segmented Switcher */}
              <FocusModeSelector
                activeMode={sessionType}
                isRunning={isRunning}
                onSelectMode={handleSelectMode}
              />

              {/* Task Selector */}
              <FocusTaskSelector
                tasks={allTasks || []}
                selectedTaskId={selectedTaskId}
                onSelectTask={setSelectedTaskId}
              />

              {/* Circular Pomodoro Timer Ring */}
              <PomodoroRing
                seconds={secondsLeft}
                totalSeconds={totalSeconds}
                sessionType={sessionType}
                isRunning={isRunning}
                onAdjustDuration={handleAdjustDuration}
              />

              {/* Timer Primary Action Controls */}
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-sm flex items-center gap-2.5 shadow-xl shadow-amber-950/40 cursor-pointer transition-all hover:scale-105 active:scale-95"
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-5 h-5 fill-black" />
                      <span>Pause Session</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-black" />
                      <span>{secondsLeft < totalSeconds ? "Resume" : "Start Focus"}</span>
                    </>
                  )}
                </button>

                {secondsLeft < totalSeconds && (
                  <button
                    type="button"
                    onClick={handleStopAndSave}
                    className="p-3.5 rounded-2xl bg-[#1C1C1C] hover:bg-[#282828] text-neutral-300 hover:text-white border border-[#2E2E2E] transition-all cursor-pointer shadow-md"
                    title="Stop & Save Progress"
                  >
                    <Square className="w-4 h-4 fill-neutral-300" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="p-3.5 rounded-2xl bg-[#1C1C1C] hover:bg-[#282828] text-neutral-300 hover:text-white border border-[#2E2E2E] transition-all cursor-pointer shadow-md"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  className="p-3.5 rounded-2xl bg-[#1C1C1C] hover:bg-[#282828] text-neutral-300 hover:text-white border border-[#2E2E2E] transition-all cursor-pointer shadow-md"
                  title="Skip to Next Mode"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              {/* Procedural Web Audio Soundscape Selector */}
              <AmbientAudioSelector
                activeSound={activeSound}
                onSelectSound={handleSelectSound}
              />
            </div>
          ) : (
            /* Focus Analytics & History Tab */
            <FocusStatsDashboard
              stats={focusStats}
              sessions={recentSessions}
              onDeleteSession={handleDeleteSession}
            />
          )}
        </main>
      </div>

      {/* Zen Fullscreen Overlay */}
      <ZenModeOverlay
        isOpen={isZenMode}
        seconds={secondsLeft}
        totalSeconds={totalSeconds}
        sessionType={sessionType}
        taskTitle={selectedTask?.title}
        isRunning={isRunning}
        soundPreset={activeSound}
        onTogglePlay={handleTogglePlay}
        onSelectSound={handleSelectSound}
        onExit={() => setIsZenMode(false)}
      />

      {/* Session Finished Reflection Modal */}
      <SessionCompleteModal
        isOpen={isCompleteModalOpen}
        sessionType={completedSessionInfo?.type || "work"}
        durationMinutes={completedSessionInfo?.durationMinutes || 25}
        taskId={completedSessionInfo?.taskId}
        taskTitle={completedSessionInfo?.taskTitle}
        onSaveAndClose={handleSaveSessionNotes}
        onMarkTaskDone={handleMarkTaskComplete}
      />
    </div>
  );
}
