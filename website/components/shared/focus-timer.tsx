"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  CheckCircle2,
  Plus,
  Minus,
  Check,
  Flame,
  BarChart2,
  Trash2,
  X,
  Layers,
  Search,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* 1. Procedural Web Audio Sound Generator (Zero External Files)               */
/* -------------------------------------------------------------------------- */

class WebAudioSoundEngine {
  private ctx: AudioContext | null = null;
  private currentSourceNode: AudioNode | null = null;
  private gainNode: GainNode | null = null;
  private isPlaying: boolean = false;
  private currentPreset: string = "none";
  private volume: number = 0.5;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.gainNode) {
      this.gainNode.gain.setValueAtTime(this.volume * 0.15, this.ctx?.currentTime || 0);
    }
  }

  public stop() {
    if (this.currentSourceNode) {
      try {
        (this.currentSourceNode as any).stop?.();
        this.currentSourceNode.disconnect();
      } catch (e) {}
      this.currentSourceNode = null;
    }
    this.isPlaying = false;
    this.currentPreset = "none";
  }

  public playPreset(preset: "none" | "rain" | "whitenoise" | "binaural" | "campfire") {
    this.initContext();
    if (!this.ctx) return;

    this.stop();
    if (preset === "none") return;

    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(this.volume * 0.15, this.ctx.currentTime);
    this.gainNode.connect(this.ctx.destination);

    if (preset === "rain") {
      // Pink/Brown noise passed through lowpass filter with slow LFO
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(800, this.ctx.currentTime);

      noise.connect(filter);
      filter.connect(this.gainNode);
      noise.start();
      this.currentSourceNode = noise;
    } else if (preset === "whitenoise") {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
      filter.Q.setValueAtTime(1, this.ctx.currentTime);

      noise.connect(filter);
      filter.connect(this.gainNode);
      noise.start();
      this.currentSourceNode = noise;
    } else if (preset === "binaural") {
      // 432 Hz sine wave + 440 Hz sine wave for 8Hz Alpha beat
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(432, this.ctx.currentTime);
      osc2.frequency.setValueAtTime(440, this.ctx.currentTime);

      osc1.connect(this.gainNode);
      osc2.connect(this.gainNode);
      osc1.start();
      osc2.start();

      this.currentSourceNode = {
        stop: () => {
          osc1.stop();
          osc2.stop();
        },
        disconnect: () => {
          osc1.disconnect();
          osc2.disconnect();
        },
      } as any;
    } else if (preset === "campfire") {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const r = Math.random();
        data[i] = r > 0.98 ? (Math.random() * 2 - 1) * 0.8 : (Math.random() * 2 - 1) * 0.05;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1200, this.ctx.currentTime);

      noise.connect(filter);
      filter.connect(this.gainNode);
      noise.start();
      this.currentSourceNode = noise;
    }

    this.isPlaying = true;
    this.currentPreset = preset;
  }

  public playChime() {
    this.initContext();
    if (!this.ctx) return;

    const chimeGain = this.ctx.createGain();
    chimeGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.8);
    chimeGain.connect(this.ctx.destination);

    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, this.ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880, this.ctx.currentTime + 0.15); // A5

    osc.connect(chimeGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 2.0);
  }
}

export const soundEngine = new WebAudioSoundEngine();

export const FocusTimer = PomodoroRing;

/* -------------------------------------------------------------------------- */
/* 2. Pomodoro Ring Visual Component                                          */
/* -------------------------------------------------------------------------- */

export function PomodoroRing({
  seconds = 25 * 60,
  totalSeconds = 25 * 60,
  sessionType = "work",
  isRunning = false,
  onAdjustDuration,
}: {
  seconds?: number;
  totalSeconds?: number;
  sessionType?: "work" | "break" | "short_break" | "long_break";
  isRunning?: boolean;
  onAdjustDuration?: (deltaMinutes: number) => void;
}) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  const progressPercent = totalSeconds > 0 ? ((totalSeconds - seconds) / totalSeconds) * 100 : 0;

  // Theme color based on session mode
  const getModeColor = () => {
    switch (sessionType) {
      case "short_break":
      case "break":
        return {
          stroke: "#06B6D4",
          badge: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
          glow: "rgba(6, 182, 212, 0.2)",
          label: "Short Break",
        };
      case "long_break":
        return {
          stroke: "#A855F7",
          badge: "bg-purple-500/10 text-purple-400 border-purple-500/30",
          glow: "rgba(168, 85, 247, 0.2)",
          label: "Long Break",
        };
      case "work":
      default:
        return {
          stroke: "#FF9E43",
          badge: "bg-amber-500/10 text-amber-400 border-amber-500/30",
          glow: "rgba(255, 158, 67, 0.2)",
          label: "Deep Focus",
        };
    }
  };

  const theme = getModeColor();
  const radius = 95;
  const circumference = 2 * Math.PI * radius; // ~596.9

  return (
    <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto flex items-center justify-center select-none">
      {/* Background glow when active */}
      {isRunning && (
        <div
          className="absolute inset-4 rounded-full blur-2xl transition-opacity duration-1000 pointer-events-none animate-pulse"
          style={{ backgroundColor: theme.glow }}
        />
      )}

      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 220 220">
        {/* Track Circle */}
        <circle
          cx="110"
          cy="110"
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          className="text-[#202020] fill-none"
        />

        {/* Progress Circle */}
        <circle
          cx="110"
          cy="110"
          r={radius}
          stroke={theme.stroke}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (circumference * progressPercent) / 100}
          strokeLinecap="round"
          className="fill-none transition-all duration-1000 ease-linear"
          style={{ filter: isRunning ? `drop-shadow(0 0 12px ${theme.stroke})` : undefined }}
        />
      </svg>

      {/* Center Digital Display & Adjustment */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        {isRunning ? (
          <div className="space-y-2">
            <span className="text-4xl sm:text-5xl font-black font-mono tracking-tighter text-white block drop-shadow-md">
              {formatted}
            </span>
            <Badge
              variant="outline"
              className={cn("text-[11px] uppercase font-sans font-bold px-2.5 py-0.5 rounded-full", theme.badge)}
            >
              {theme.label}
            </Badge>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="flex items-center justify-center gap-2">
              {onAdjustDuration && (
                <button
                  type="button"
                  onClick={() => onAdjustDuration(-5)}
                  title="Subtract 5 mins"
                  className="w-7 h-7 rounded-full bg-[#242424] hover:bg-[#333333] hover:text-white text-neutral-400 flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95 border border-[var(--border-hover)]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
              )}

              <span className="text-4xl sm:text-5xl font-black font-mono tracking-tighter text-white px-1 drop-shadow-md">
                {formatted}
              </span>

              {onAdjustDuration && (
                <button
                  type="button"
                  onClick={() => onAdjustDuration(5)}
                  title="Add 5 mins"
                  className="w-7 h-7 rounded-full bg-[#242424] hover:bg-[#333333] hover:text-white text-neutral-400 flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95 border border-[var(--border-hover)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <Badge
              variant="outline"
              className={cn("text-[11px] uppercase font-sans font-bold px-2.5 py-0.5 rounded-full", theme.badge)}
            >
              {theme.label}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Focus Mode Selector & Ambient Audio Bar                                 */
/* -------------------------------------------------------------------------- */

export function FocusModeSelector({
  activeMode,
  isRunning,
  onSelectMode,
}: {
  activeMode: "work" | "short_break" | "long_break";
  isRunning: boolean;
  onSelectMode: (mode: "work" | "short_break" | "long_break") => void;
}) {
  const modes = [
    { id: "work", label: "Focus (25m)", defaultMin: 25 },
    { id: "short_break", label: "Short Break (5m)", defaultMin: 5 },
    { id: "long_break", label: "Long Break (15m)", defaultMin: 15 },
  ];

  return (
    <div className="flex items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-card border border-border max-w-sm mx-auto shadow-inner">
      {modes.map((m) => {
        const active = activeMode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            disabled={isRunning}
            onClick={() => onSelectMode(m.id as any)}
            className={cn(
              "flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-center",
              active
                ? m.id === "work"
                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-xs"
                  : m.id === "short_break"
                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-xs"
                    : "bg-purple-500/20 text-purple-400 border border-purple-500/40 shadow-xs"
                : "text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]",
              isRunning && "opacity-50 cursor-not-allowed"
            )}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}

export function AmbientAudioSelector({
  activeSound,
  onSelectSound,
}: {
  activeSound: string;
  onSelectSound: (sound: "none" | "rain" | "whitenoise" | "binaural" | "campfire") => void;
}) {
  const sounds = [
    { id: "none", label: "Off", icon: VolumeX },
    { id: "rain", label: "Rain", icon: Volume2 },
    { id: "whitenoise", label: "White Noise", icon: Volume2 },
    { id: "binaural", label: "Binaural 432Hz", icon: Sparkles },
    { id: "campfire", label: "Campfire", icon: Flame },
  ];

  return (
    <div className="flex items-center justify-center gap-1 flex-wrap pt-2">
      <span className="text-[11px] text-neutral-400 font-medium mr-1.5 flex items-center gap-1">
        <Volume2 className="w-3.5 h-3.5 text-neutral-400" />
        Soundscape:
      </span>
      {sounds.map((s) => {
        const active = activeSound === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelectSound(s.id as any)}
            className={cn(
              "px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border",
              active
                ? "bg-neutral-200 text-black border-white shadow-xs font-bold"
                : "bg-card border-border text-neutral-400 hover:text-white hover:bg-popover"
            )}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Task Picker Dropdown for Focus Linkage                                  */
/* -------------------------------------------------------------------------- */

export function FocusTaskSelector({
  tasks = [],
  selectedTaskId,
  onSelectTask,
}: {
  tasks: { _id: string; title: string; priority?: string; status: string }[];
  selectedTaskId?: string | null;
  onSelectTask: (taskId: string | null) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectedTask = tasks.find((t) => t._id === selectedTaskId);

  const filteredTasks = useMemo(() => {
    const openTasks = tasks.filter((t) => t.status === "open");
    if (!search.trim()) return openTasks;
    return openTasks.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
  }, [tasks, search]);

  return (
    <div className="relative max-w-md w-full mx-auto">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-card border border-border hover:border-[var(--border-hover)] transition-all text-left cursor-pointer shadow-md group"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Target className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0 flex-1 truncate">
            {selectedTask ? (
              <span className="text-xs sm:text-sm font-bold text-white truncate block">
                {selectedTask.title}
              </span>
            ) : (
              <span className="text-xs text-neutral-400">Attach to a task (optional)...</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {selectedTaskId && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onSelectTask(null);
              }}
              className="p-1 rounded-md text-muted-foreground hover:text-white hover:bg-[var(--card-elevated)] cursor-pointer"
              title="Clear attached task"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-white transition-colors" />
        </div>
      </button>

      {/* Task Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-card border border-border p-3 shadow-2xl z-50 space-y-2 animate-in fade-in zoom-in-95">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search open tasks..."
              className="pl-8 h-8 text-xs bg-background border-border text-white rounded-xl focus-visible:ring-amber-500"
              autoFocus
            />
          </div>

          <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-1">
            <button
              type="button"
              onClick={() => {
                onSelectTask(null);
                setIsOpen(false);
              }}
              className="w-full text-left px-2.5 py-1.5 rounded-xl text-xs text-neutral-400 hover:bg-[var(--card-elevated)] hover:text-white cursor-pointer"
            >
              None (General Focus)
            </button>

            {filteredTasks.map((t) => (
              <button
                key={t._id}
                type="button"
                onClick={() => {
                  onSelectTask(t._id);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer text-left",
                  selectedTaskId === t._id
                    ? "bg-amber-500/15 text-amber-400 font-bold"
                    : "text-neutral-200 hover:bg-[var(--card-elevated)] hover:text-white"
                )}
              >
                <span className="truncate">{t.title}</span>
                {t.priority && t.priority !== "none" && (
                  <Badge
                    variant="outline"
                    className="text-[10px] uppercase font-mono px-1.5 py-0 border-neutral-700 text-neutral-400"
                  >
                    {t.priority}
                  </Badge>
                )}
              </button>
            ))}

            {filteredTasks.length === 0 && (
              <p className="text-center text-xs text-muted-foreground py-3">No matching open tasks</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Zen Fullscreen Mode Overlay                                             */
/* -------------------------------------------------------------------------- */

export function ZenModeOverlay({
  isOpen,
  seconds,
  totalSeconds,
  sessionType,
  taskTitle,
  isRunning,
  soundPreset,
  onTogglePlay,
  onSelectSound,
  onExit,
}: {
  isOpen: boolean;
  seconds: number;
  totalSeconds: number;
  sessionType: "work" | "short_break" | "long_break";
  taskTitle?: string;
  isRunning: boolean;
  soundPreset: string;
  onTogglePlay: () => void;
  onSelectSound: (sound: "none" | "rain" | "whitenoise" | "binaural" | "campfire") => void;
  onExit: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background text-white flex flex-col justify-between p-8 animate-in fade-in">
      {/* Top Header */}
      <div className="flex items-center justify-between max-w-4xl w-full mx-auto">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs uppercase font-mono tracking-widest text-neutral-400">
            Zen Focus Mode
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onExit}
          className="gap-2 bg-card border-border hover:bg-[var(--card-elevated)] text-neutral-300 rounded-xl cursor-pointer"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          Exit Zen Mode (Esc)
        </Button>
      </div>

      {/* Center Timer */}
      <div className="flex flex-col items-center justify-center space-y-6 my-auto">
        {taskTitle && (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card border border-border text-sm font-semibold text-neutral-200 shadow-md max-w-md truncate">
            <Target className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate">{taskTitle}</span>
          </div>
        )}

        <PomodoroRing
          seconds={seconds}
          totalSeconds={totalSeconds}
          sessionType={sessionType}
          isRunning={isRunning}
        />

        {/* Quick Play/Pause in Zen Mode */}
        <button
          onClick={onTogglePlay}
          className="px-8 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold flex items-center gap-2 shadow-lg shadow-amber-950/40 cursor-pointer transition-all hover:scale-105 active:scale-95"
        >
          {isRunning ? <Pause className="w-5 h-5 fill-black" /> : <Play className="w-5 h-5 fill-black" />}
          <span>{isRunning ? "Pause" : "Start Focus"}</span>
        </button>
      </div>

      {/* Bottom Soundscape Selector */}
      <div className="max-w-md w-full mx-auto">
        <AmbientAudioSelector activeSound={soundPreset} onSelectSound={onSelectSound} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Session Completion Modal                                                */
/* -------------------------------------------------------------------------- */

export function SessionCompleteModal({
  isOpen,
  sessionType,
  durationMinutes,
  taskTitle,
  taskId,
  onSaveAndClose,
  onMarkTaskDone,
}: {
  isOpen: boolean;
  sessionType: string;
  durationMinutes: number;
  taskTitle?: string;
  taskId?: string | null;
  onSaveAndClose: (notes?: string) => void;
  onMarkTaskDone?: (taskId: string) => void;
}) {
  const [notes, setNotes] = useState("");
  const [isTaskDone, setIsTaskDone] = useState(false);

  if (!isOpen) return null;

  const handleFinish = () => {
    if (isTaskDone && taskId && onMarkTaskDone) {
      onMarkTaskDone(taskId);
    }
    onSaveAndClose(notes.trim() || undefined);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-md rounded-2xl bg-card border border-border p-6 shadow-2xl space-y-5 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto shadow-lg">
          <Sparkles className="w-7 h-7" />
        </div>

        <div className="space-y-1">
          <h3 className="text-xl font-bold text-white">Focus Session Finished!</h3>
          <p className="text-xs text-neutral-400">
            Great deep work session. You logged <strong className="text-amber-400 font-mono">{durationMinutes} minutes</strong> of focus time.
          </p>
        </div>

        {taskTitle && (
          <div className="p-3 rounded-xl bg-[var(--card-elevated)] border border-border flex items-center justify-between gap-3 text-left">
            <div className="min-w-0 flex-1 truncate">
              <span className="text-[11px] text-neutral-400 block font-medium">Linked Task</span>
              <span className="text-xs sm:text-sm font-bold text-white truncate block">{taskTitle}</span>
            </div>
            {taskId && (
              <Button
                type="button"
                size="sm"
                variant={isTaskDone ? "default" : "outline"}
                onClick={() => setIsTaskDone(!isTaskDone)}
                className={cn(
                  "gap-1.5 text-xs font-semibold rounded-xl cursor-pointer shrink-0",
                  isTaskDone ? "bg-emerald-600 hover:bg-emerald-500 text-white" : "border-[var(--border-hover)] text-neutral-300"
                )}
              >
                <Check className="w-3.5 h-3.5" />
                {isTaskDone ? "Completed!" : "Mark Done"}
              </Button>
            )}
          </div>
        )}

        <div className="space-y-1 text-left">
          <label className="text-xs font-semibold text-neutral-300">Session Reflection / Notes (Optional)</label>
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What did you accomplish or learn?"
            className="bg-[var(--card-elevated)] border-border text-white rounded-xl focus-visible:ring-amber-500"
          />
        </div>

        <Button
          onClick={handleFinish}
          className="w-full bg-amber-500 hover:bg-amber-400 text-black font-extrabold h-11 rounded-xl shadow-lg shadow-amber-950/40 cursor-pointer text-sm"
        >
          Save & Continue
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Focus Stats & History Log Component                                     */
/* -------------------------------------------------------------------------- */

export function FocusStatsDashboard({
  stats,
  sessions = [],
  onDeleteSession,
}: {
  stats?: {
    todayFocusMinutes: number;
    todaySessionsCount: number;
    rangeFocusMinutes: number;
    rangeSessionsCount: number;
    totalFocusHoursAllTime: number;
    taskBreakdown: { taskId: string; taskTitle: string; durationMinutes: number; sessionCount: number }[];
    dailyTimeline: { date: string; focusMinutes: number; sessionsCount: number }[];
  } | null;
  sessions?: {
    _id: string;
    startedAt: number;
    durationSec?: number;
    type: string;
    taskTitle?: string;
    notes?: string;
  }[];
  onDeleteSession?: (sessionId: string) => void;
}) {
  const maxMinutes = Math.max(1, ...(stats?.dailyTimeline.map((d) => d.focusMinutes) || [60]));

  return (
    <div className="space-y-6">
      {/* 4 Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-card border border-border space-y-1">
          <span className="text-[11px] text-neutral-400 font-medium">Today's Focus</span>
          <p className="text-2xl font-black font-mono text-amber-400">
            {stats?.todayFocusMinutes ?? 0} <span className="text-xs font-sans font-normal text-neutral-400">mins</span>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border space-y-1">
          <span className="text-[11px] text-neutral-400 font-medium">Today's Sessions</span>
          <p className="text-2xl font-black font-mono text-cyan-400">
            {stats?.todaySessionsCount ?? 0}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border space-y-1">
          <span className="text-[11px] text-neutral-400 font-medium">Past 7 Days</span>
          <p className="text-2xl font-black font-mono text-purple-400">
            {stats?.rangeFocusMinutes ?? 0} <span className="text-xs font-sans font-normal text-neutral-400">mins</span>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border space-y-1">
          <span className="text-[11px] text-neutral-400 font-medium">All-Time Hours</span>
          <p className="text-2xl font-black font-mono text-emerald-400">
            {stats?.totalFocusHoursAllTime ?? 0} <span className="text-xs font-sans font-normal text-neutral-400">hrs</span>
          </p>
        </div>
      </div>

      {/* 7-Day Timeline Bar Chart */}
      <div className="p-5 rounded-2xl bg-card border border-border space-y-4 shadow-md">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-amber-400" />
          <span>7-Day Daily Focus Distribution</span>
        </h3>

        <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4 border-b border-border pb-2">
          {stats?.dailyTimeline.map((item) => {
            const heightPercent = Math.max(8, Math.round((item.focusMinutes / maxMinutes) * 100));
            const [y, m, d] = item.date.split("-").map(Number);
            const dayOfWeek = new Date(y, m - 1, d).getDay();
            const dayLabel = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dayOfWeek];

            return (
              <div key={item.date} className="flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[10px] font-mono text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.focusMinutes}m
                </span>
                <div
                  className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-amber-600 to-amber-400 transition-all group-hover:brightness-125 shadow-xs"
                  style={{ height: `${heightPercent}%` }}
                />
                <span className="text-[10px] font-bold text-neutral-400 font-sans">
                  {dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Task Time Breakdown */}
      {stats?.taskBreakdown && stats.taskBreakdown.length > 0 && (
        <div className="p-5 rounded-2xl bg-card border border-border space-y-3 shadow-md">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            <span>Focus Time by Task</span>
          </h3>

          <div className="space-y-2">
            {stats.taskBreakdown.map((t) => (
              <div
                key={t.taskId}
                className="flex items-center justify-between p-3 rounded-xl bg-[var(--card-elevated)] border border-border"
              >
                <div className="min-w-0 flex-1 truncate">
                  <p className="text-xs sm:text-sm font-bold text-white truncate">{t.taskTitle}</p>
                  <p className="text-[11px] text-neutral-400">{t.sessionCount} session{t.sessionCount !== 1 ? "s" : ""}</p>
                </div>
                <Badge variant="outline" className="font-mono text-xs font-bold text-amber-400 border-amber-500/30 bg-amber-500/10">
                  {t.durationMinutes} mins
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Focus Session Logs Table */}
      <div className="p-5 rounded-2xl bg-card border border-border space-y-3 shadow-md">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-purple-400" />
          <span>Recent Focus History</span>
        </h3>

        {sessions.length === 0 ? (
          <p className="text-center text-xs text-muted-foreground py-6">No completed focus sessions yet.</p>
        ) : (
          <div className="divide-y divide-[#222222]">
            {sessions.map((s) => {
              const durMins = Math.round((s.durationSec ?? 0) / 60);
              const timeStr = new Date(s.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
              const dateStr = new Date(s.startedAt).toLocaleDateString([], { month: "short", day: "numeric" });

              return (
                <div key={s._id} className="py-3 flex items-center justify-between gap-4 group">
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-bold text-white truncate">
                        {s.taskTitle || "General Focus"}
                      </span>
                      <Badge variant="outline" className="text-[10px] font-mono border-neutral-700 text-neutral-400">
                        {s.type}
                      </Badge>
                    </div>
                    {s.notes && <p className="text-xs text-neutral-400 italic truncate">{s.notes}</p>}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-xs font-mono font-bold text-amber-400">{durMins}m</p>
                      <p className="text-[10px] text-muted-foreground">{dateStr} at {timeStr}</p>
                    </div>

                    {onDeleteSession && (
                      <button
                        type="button"
                        onClick={() => onDeleteSession(s._id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
