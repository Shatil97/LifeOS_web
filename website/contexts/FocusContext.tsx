"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { soundEngine } from "@/components/shared/focus-timer";

export type SessionType = "work" | "short_break" | "long_break";
export type AmbientSoundType = "none" | "rain" | "whitenoise" | "binaural" | "campfire";

interface ActiveTask {
  id: string;
  title: string;
}

interface FocusContextValue {
  // State
  sessionType: SessionType;
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  activeSound: AmbientSoundType;
  isZenMode: boolean;
  activeTask: ActiveTask | null;
  isCompleteModalOpen: boolean;
  completedSessionInfo: {
    type: string;
    durationMinutes: number;
    taskId?: string | null;
    taskTitle?: string;
  } | null;
  currentSessionId: Id<"focusSessions"> | null;
  // Queries
  allTasks: any[];
  focusStats: any;
  recentSessions: any[];
  // Actions
  handleModeChange: (mode: SessionType) => void;
  handleStartTimer: (task?: ActiveTask) => Promise<void>;
  handlePauseTimer: () => void;
  handleResetTimer: () => void;
  handleSoundChange: (sound: AmbientSoundType) => void;
  handleSessionFinished: () => Promise<void>;
  setIsZenMode: (v: boolean) => void;
  setIsCompleteModalOpen: (v: boolean) => void;
  setActiveTask: (task: ActiveTask | null) => void;
  handleCompleteTask: any;
  deleteSession: any;
}

const FocusContext = createContext<FocusContextValue | null>(null);

export function FocusProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useConvexAuth();

  const defaultTimes: Record<SessionType, number> = {
    work: 25 * 60,
    short_break: 5 * 60,
    long_break: 15 * 60,
  };

  const [sessionType, setSessionType] = useState<SessionType>("work");
  const [totalSeconds, setTotalSeconds] = useState(defaultTimes.work);
  const [secondsLeft, setSecondsLeft] = useState(defaultTimes.work);
  const [isRunning, setIsRunning] = useState(false);
  const [activeSound, setActiveSoundState] = useState<AmbientSoundType>("none");
  const [isZenMode, setIsZenMode] = useState(false);
  const [activeTask, setActiveTask] = useState<ActiveTask | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<Id<"focusSessions"> | null>(null);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [completedSessionInfo, setCompletedSessionInfo] = useState<{
    type: string;
    durationMinutes: number;
    taskId?: string | null;
    taskTitle?: string;
  } | null>(null);

  // Convex
  const allTasks = useQuery(api.tasks.listAll, isAuthenticated ? {} : "skip") || [];
  const focusStats = useQuery(api.focus.getStats, isAuthenticated ? { rangeDays: 7 } : "skip");
  const recentSessions = useQuery(api.focus.list, isAuthenticated ? { limit: 20 } : "skip") || [];
  const startSessionMutation = useMutation(api.focus.startSession);
  const endSessionMutation = useMutation(api.focus.endSession);
  const deleteSessionMutation = useMutation(api.focus.deleteSession);
  const completeTaskMutation = useMutation(api.tasks.complete);

  const handleModeChange = useCallback(
    (mode: SessionType) => {
      setSessionType(mode);
      const secs = defaultTimes[mode];
      setTotalSeconds(secs);
      setSecondsLeft(secs);
      setIsRunning(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleStartTimer = useCallback(
    async (task?: ActiveTask) => {
      if (isRunning) return;
      if (task) setActiveTask(task);

      if (!currentSessionId) {
        const typeForDb = sessionType === "work" ? "work" : "break";
        const sid = await startSessionMutation({
          taskId: (task?.id ?? activeTask?.id) ? ((task?.id ?? activeTask?.id) as Id<"tasks">) : undefined,
          type: typeForDb,
          targetDurationSec: totalSeconds,
          ambientSound: activeSound !== "none" ? activeSound : undefined,
        });
        setCurrentSessionId(sid);
      }
      setIsRunning(true);
    },
    [activeSound, activeTask, currentSessionId, isRunning, sessionType, startSessionMutation, totalSeconds]
  );

  const handlePauseTimer = useCallback(() => setIsRunning(false), []);
  const handleResetTimer = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
  }, [totalSeconds]);

  const handleSoundChange = useCallback((sound: AmbientSoundType) => {
    setActiveSoundState(sound);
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

    const matchedTask = allTasks.find((t) => t._id === (activeTask?.id));
    setCompletedSessionInfo({
      type: sessionType,
      durationMinutes: Math.round(actualDurationSec / 60),
      taskId: activeTask?.id,
      taskTitle: matchedTask?.title ?? activeTask?.title,
    });
    setIsCompleteModalOpen(true);
    setCurrentSessionId(null);
  }, [activeTask, allTasks, currentSessionId, endSessionMutation, secondsLeft, sessionType, totalSeconds]);

  // Keep a ref to handleSessionFinished to avoid effect re-trigger loops
  const handleSessionFinishedRef = useRef(handleSessionFinished);
  useEffect(() => {
    handleSessionFinishedRef.current = handleSessionFinished;
  }, [handleSessionFinished]);

  // Bulletproof Timer Tick
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSessionFinishedRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <FocusContext.Provider
      value={{
        sessionType,
        secondsLeft,
        totalSeconds,
        isRunning,
        activeSound,
        isZenMode,
        activeTask,
        isCompleteModalOpen,
        completedSessionInfo,
        currentSessionId,
        allTasks,
        focusStats,
        recentSessions,
        handleModeChange,
        handleStartTimer,
        handlePauseTimer,
        handleResetTimer,
        handleSoundChange,
        handleSessionFinished,
        setIsZenMode,
        setIsCompleteModalOpen,
        setActiveTask,
        handleCompleteTask: completeTaskMutation,
        deleteSession: deleteSessionMutation,
      }}
    >
      {children}
    </FocusContext.Provider>
  );
}

export function useFocusContext() {
  const ctx = useContext(FocusContext);
  if (!ctx) throw new Error("useFocusContext must be used within FocusProvider");
  return ctx;
}
