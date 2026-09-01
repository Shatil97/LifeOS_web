"use client";

import React from "react";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  PomodoroRing,
  FocusModeSelector,
  AmbientAudioSelector,
  FocusTaskSelector,
  ZenModeOverlay,
  SessionCompleteModal,
  FocusStatsDashboard,
} from "@/components/shared/focus-timer";
import { useFocusContext } from "@/contexts/FocusContext";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Clock,
  Sparkles,
  Maximize2,
  BarChart2,
  Square,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function FocusPage() {
  const [activeTab, setActiveTab] = React.useState<"timer" | "stats">("timer");

  const {
    sessionType,
    secondsLeft,
    totalSeconds,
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
    activeTask,
    setActiveTask,
    handleModeChange,
    handleStartTimer,
    handlePauseTimer,
    handleResetTimer,
    handleSoundChange,
    handleSessionFinished,
    handleCompleteTask,
  } = useFocusContext();

  const selectedTaskId = activeTask?.id ?? null;
  const setSelectedTaskId = (id: string | null) => {
    const task = allTasks.find((t: any) => t._id === id);
    if (task) setActiveTask({ id: task._id, title: task.title });
    else setActiveTask(null);
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <Sidebar activeRoute="/focus" />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-background">
        <TopBar title="Focus & Pomodoro" />

        <div className="h-12 border-b border-[#202020] px-6 flex items-center justify-between shrink-0 bg-background">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("timer")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeTab === "timer"
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-neutral-400 hover:text-neutral-200"
              )}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Timer</span>
            </button>
            <button
              onClick={() => setActiveTab("stats")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
                activeTab === "stats"
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-neutral-400 hover:text-neutral-200"
              )}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Statistics</span>
            </button>
          </div>

          <Button
            variant="outline"
            size="xs"
            onClick={() => setIsZenMode(true)}
            className="gap-1.5 rounded-lg bg-card border-border text-neutral-300 hover:text-white text-xs h-7.5 px-2.5 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3 text-primary" />
            <span>Zen Fullscreen</span>
          </Button>
        </div>

        <main className="flex-1 overflow-y-auto custom-scrollbar p-6">
          {activeTab === "timer" ? (
            <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Pomodoro Ring & Primary Controls */}
              <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 rounded-3xl bg-card border border-[#222222] shadow-2xl space-y-6">
                <FocusModeSelector
                  activeMode={sessionType}
                  isRunning={isRunning}
                  onSelectMode={handleModeChange}
                />

                <div className="py-2">
                  <PomodoroRing
                    seconds={secondsLeft}
                    totalSeconds={totalSeconds}
                    sessionType={sessionType}
                    isRunning={isRunning}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    size="lg"
                    onClick={isRunning ? handlePauseTimer : () => handleStartTimer()}
                    className={cn(
                      "w-36 h-12 rounded-2xl font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer",
                      isRunning
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 shadow-amber-500/10"
                        : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/25 hover:scale-[1.02]"
                    )}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-4 h-4 fill-current" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" /> Start Focus
                      </>
                    )}
                  </Button>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleResetTimer}
                    className="w-12 h-12 rounded-2xl bg-[var(--card-elevated)] border-border text-neutral-300 hover:text-white hover:bg-popover cursor-pointer"
                    title="Reset Timer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleResetTimer}
                    className="w-12 h-12 rounded-2xl bg-[var(--card-elevated)] border-border text-neutral-300 hover:text-white hover:bg-popover cursor-pointer"
                    title="Skip to Next Session"
                  >
                    <SkipForward className="w-4 h-4" />
                  </Button>

                  {isRunning && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleSessionFinished}
                      className="w-12 h-12 rounded-2xl bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                      title="End Session & Log Progress"
                    >
                      <Square className="w-4 h-4 fill-current" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Right Column: Audio & Linked Task Selectors */}
              <div className="lg:col-span-5 space-y-5">
                <FocusTaskSelector
                  tasks={allTasks as any}
                  selectedTaskId={selectedTaskId}
                  onSelectTask={setSelectedTaskId}
                />

                <AmbientAudioSelector
                  activeSound={activeSound}
                  onSelectSound={handleSoundChange}
                />
              </div>
            </div>
          ) : (
            <FocusStatsDashboard
              stats={focusStats}
              sessions={recentSessions}
            />
          )}
        </main>

        <ZenModeOverlay
          isOpen={isZenMode}
          seconds={secondsLeft}
          totalSeconds={totalSeconds}
          sessionType={sessionType}
          taskTitle={allTasks.find((t) => t._id === selectedTaskId)?.title}
          isRunning={isRunning}
          soundPreset={activeSound}
          onTogglePlay={isRunning ? handlePauseTimer : handleStartTimer}
          onSelectSound={handleSoundChange}
          onExit={() => setIsZenMode(false)}
        />

        <SessionCompleteModal
          isOpen={isCompleteModalOpen}
          sessionType={completedSessionInfo?.type || sessionType}
          durationMinutes={completedSessionInfo?.durationMinutes || Math.round(totalSeconds / 60)}
          taskTitle={completedSessionInfo?.taskTitle}
          taskId={completedSessionInfo?.taskId}
          onSaveAndClose={() => setIsCompleteModalOpen(false)}
          onMarkTaskDone={(id) => handleCompleteTask({ taskId: id as any })}
        />
      </div>
    </div>

  );
}
