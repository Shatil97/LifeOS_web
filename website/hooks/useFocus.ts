"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { soundEngine } from "@/components/shared/focus-timer";

export type SessionType = "work" | "short_break" | "long_break";
export type AmbientSoundType =
  | "none"
  | "rain"
  | "whitenoise"
  | "binaural"
  | "campfire";

export function useFocus() {
  const [activeTab, setActiveTab] = useState<"timer" | "stats">("timer");
  const [sessionType, setSessionType] = useState<SessionType>("work");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const defaultTimes: Record<SessionType, number> = {
    work: 25 * 60,
    short_break: 5 * 60,
    long_break: 15 * 60,
  };

  const [totalSeconds, setTotalSeconds] = useState(defaultTimes.work);
  const [secondsLeft, setSecondsLeft] = useState(defaultTimes.work);
  const [isRunning, setIsRunning] = useState(false);
  const [currentSessionId, setCurrentSessionId] =
    useState<Id<"focusSessions"> | null>(null);

  const [activeSound, setActiveSound] = useState<AmbientSoundType>("none");
  const [isZenMode, setIsZenMode] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [completedSessionInfo, setCompletedSessionInfo] = useState<{
    type: string;
    durationMinutes: number;
    taskId?: string | null;
    taskTitle?: string;
  } | null>(null);

  // Convex Queries
  const allTasks = useQuery(api.tasks.listAll, {}) || [];
  const focusStats = useQuery(api.focus.getStats, { rangeDays: 7 });
  const recentSessions = useQuery(api.focus.list, { limit: 20 }) || [];

  // Convex Mutations
  const startSessionMutation = useMutation(api.focus.startSession);
  const endSessionMutation = useMutation(api.focus.endSession);
  const deleteSessionMutation = useMutation(api.focus.deleteSession);
  const completeTaskMutation = useMutation(api.tasks.complete);

  // Switch session mode
  const handleModeChange = useCallback(
    (mode: SessionType) => {
      setSessionType(mode);
      const secs = defaultTimes[mode];
      setTotalSeconds(secs);
      setSecondsLeft(secs);
      setIsRunning(false);
    },
    [defaultTimes]
  );

  const handleStartTimer = useCallback(async () => {
    if (isRunning) return;

    if (!currentSessionId) {
      const typeForDb = sessionType === "work" ? "work" : "break";
      const sid = await startSessionMutation({
        taskId: selectedTaskId ? (selectedTaskId as Id<"tasks">) : undefined,
        type: typeForDb,
        targetDurationSec: totalSeconds,
        ambientSound: activeSound !== "none" ? activeSound : undefined,
      });
      setCurrentSessionId(sid);
    }

    setIsRunning(true);
  }, [
    activeSound,
    currentSessionId,
    isRunning,
    selectedTaskId,
    sessionType,
    startSessionMutation,
    totalSeconds,
  ]);

  const handlePauseTimer = useCallback(() => {
    setIsRunning(false);
  }, []);

  const handleResetTimer = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
  }, [totalSeconds]);

  const handleSoundChange = useCallback((sound: AmbientSoundType) => {
    setActiveSound(sound);
    soundEngine.playPreset(sound);
  }, []);


  const handleSessionFinished = useCallback(async () => {
    setIsRunning(false);
    soundEngine.playChime();

    const actualDurationSec = totalSeconds - secondsLeft || totalSeconds;
    if (currentSessionId) {
      await endSessionMutation({
        sessionId: currentSessionId,
        durationSec: actualDurationSec,
        status: "completed",
      });
    }

    const matchedTask = allTasks.find((t) => t._id === selectedTaskId);
    setCompletedSessionInfo({
      type: sessionType,
      durationMinutes: Math.round(actualDurationSec / 60),
      taskId: selectedTaskId,
      taskTitle: matchedTask?.title,
    });
    setIsCompleteModalOpen(true);
    setCurrentSessionId(null);
  }, [
    allTasks,
    currentSessionId,
    endSessionMutation,
    secondsLeft,
    selectedTaskId,
    sessionType,
    totalSeconds,
  ]);

  // Timer Tick Hook
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && secondsLeft === 0) {
      handleSessionFinished();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [handleSessionFinished, isRunning, secondsLeft]);

  return {
    activeTab,
    setActiveTab,
    sessionType,
    selectedTaskId,
    setSelectedTaskId,
    totalSeconds,
    secondsLeft,
    isRunning,
    activeSound,
    isZenMode,
    setIsZenMode,
    isCompleteModalOpen,
    setIsCompleteModalOpen,
    completedSessionInfo,
    allTasks,
    focusStats,
    recentSessions,
    handleModeChange,
    handleStartTimer,
    handlePauseTimer,
    handleResetTimer,
    handleSoundChange,
    setActiveSound: handleSoundChange,
    handleSessionFinished,
    handleSkipTimer: handleResetTimer,
    handleEndEarly: handleSessionFinished,
    handleCompleteTask: completeTaskMutation,
    deleteSession: deleteSessionMutation,
    completeTask: completeTaskMutation,
  };
}


