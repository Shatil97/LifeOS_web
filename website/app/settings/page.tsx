"use client";

import React, { useState } from "react";
import { Sidebar, TopBar } from "@/components/shared/layout";
import { cn } from "@/lib/utils";
import {
  Settings2,
  Timer,
  Bell,
  Palette,
  Database,
  ChevronRight,
  Monitor,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";

type SettingsTab = "preferences" | "focus" | "notifications" | "appearance" | "data";

const TABS: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
  { id: "preferences", label: "Preferences", icon: <Settings2 className="w-4 h-4" /> },
  { id: "focus", label: "Focus & Pomodoro", icon: <Timer className="w-4 h-4" /> },
  { id: "notifications", label: "Notifications", icon: <Bell className="w-4 h-4" /> },
  { id: "appearance", label: "Appearance", icon: <Palette className="w-4 h-4" /> },
  { id: "data", label: "Data & Privacy", icon: <Database className="w-4 h-4" /> },
];

function SettingsRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 border-b border-border last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({
  enabled,
  onToggle,
  label,
}: {
  enabled: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "relative w-10 h-5.5 rounded-full transition-all duration-200",
        enabled ? "bg-primary" : "bg-secondary"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform duration-200",
          enabled && "translate-x-4.5"
        )}
      />
    </button>
  );
}

function SelectInput({
  value,
  options,
  onChange,
  label,
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-card border border-border text-foreground text-xs rounded-lg px-3 py-1.5 outline-none focus:border-primary/60 cursor-pointer"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function NumberInput({
  value,
  min,
  max,
  onChange,
  label,
  unit,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  label: string;
  unit?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-16 bg-card border border-border text-foreground text-sm rounded-lg px-2 py-1 text-center outline-none focus:border-primary/60"
      />
      {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("preferences");

  // Preferences state
  const [tasksDefaultView, setTasksDefaultView] = useState<"list" | "kanban">("list");
  const [calendarStartDay, setCalendarStartDay] = useState<"sun" | "mon">("mon");
  const [projectsDefaultView, setProjectsDefaultView] = useState<"grid" | "list">("grid");

  // Focus state
  const [workDuration, setWorkDuration] = useState(25);
  const [shortBreak, setShortBreak] = useState(5);
  const [longBreak, setLongBreak] = useState(15);
  const [longBreakInterval, setLongBreakInterval] = useState(4);
  const [autoStartBreaks, setAutoStartBreaks] = useState(false);
  const [autoStartWork, setAutoStartWork] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Notifications state
  const [focusReminders, setFocusReminders] = useState(true);
  const [habitReminders, setHabitReminders] = useState(true);
  const [taskDueAlerts, setTaskDueAlerts] = useState(true);
  const [studyReviewAlerts, setStudyReviewAlerts] = useState(true);

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <TopBar title="Settings" />

        <div className="flex-1 flex overflow-hidden">
          {/* Settings sidebar nav */}
          <nav className="w-52 shrink-0 border-r border-border p-3 space-y-0.5 overflow-y-auto custom-scrollbar">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all text-left",
                  activeTab === tab.id
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-[var(--card-elevated)]"
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Settings content */}
          <main className="flex-1 overflow-y-auto custom-scrollbar p-6">
            {/* ── Preferences ── */}
            {activeTab === "preferences" && (
              <div className="max-w-xl space-y-1">
                <h2 className="text-base font-semibold text-foreground mb-4">Preferences</h2>
                <div className="rounded-xl border border-border bg-card px-4 divide-y divide-border">
                  <SettingsRow
                    label="Tasks default view"
                    description="Choose how tasks are displayed by default"
                  >
                    <SelectInput
                      label="Tasks default view"
                      value={tasksDefaultView}
                      onChange={(v) => setTasksDefaultView(v as any)}
                      options={[
                        { value: "list", label: "List" },
                        { value: "kanban", label: "Kanban" },
                      ]}
                    />
                  </SettingsRow>
                  <SettingsRow
                    label="Calendar week starts"
                    description="Choose the first day of the week"
                  >
                    <SelectInput
                      label="Calendar week start day"
                      value={calendarStartDay}
                      onChange={(v) => setCalendarStartDay(v as any)}
                      options={[
                        { value: "mon", label: "Monday" },
                        { value: "sun", label: "Sunday" },
                      ]}
                    />
                  </SettingsRow>
                  <SettingsRow
                    label="Projects default view"
                    description="Grid or list layout for projects"
                  >
                    <SelectInput
                      label="Projects default view"
                      value={projectsDefaultView}
                      onChange={(v) => setProjectsDefaultView(v as any)}
                      options={[
                        { value: "grid", label: "Grid" },
                        { value: "list", label: "List" },
                      ]}
                    />
                  </SettingsRow>
                </div>
              </div>
            )}

            {/* ── Focus & Pomodoro ── */}
            {activeTab === "focus" && (
              <div className="max-w-xl space-y-1">
                <h2 className="text-base font-semibold text-foreground mb-4">Focus & Pomodoro</h2>
                <div className="rounded-xl border border-border bg-card px-4 divide-y divide-border">
                  <SettingsRow label="Work duration" description="Length of a focus session">
                    <NumberInput
                      label="Work duration"
                      value={workDuration}
                      min={1}
                      max={120}
                      onChange={setWorkDuration}
                      unit="min"
                    />
                  </SettingsRow>
                  <SettingsRow label="Short break" description="Break after each pomodoro">
                    <NumberInput
                      label="Short break duration"
                      value={shortBreak}
                      min={1}
                      max={30}
                      onChange={setShortBreak}
                      unit="min"
                    />
                  </SettingsRow>
                  <SettingsRow label="Long break" description="Break after completing a set">
                    <NumberInput
                      label="Long break duration"
                      value={longBreak}
                      min={5}
                      max={60}
                      onChange={setLongBreak}
                      unit="min"
                    />
                  </SettingsRow>
                  <SettingsRow
                    label="Long break after"
                    description="Number of pomodoros before a long break"
                  >
                    <NumberInput
                      label="Long break interval"
                      value={longBreakInterval}
                      min={2}
                      max={10}
                      onChange={setLongBreakInterval}
                      unit="sessions"
                    />
                  </SettingsRow>
                  <SettingsRow label="Auto-start breaks" description="Automatically begin break timer">
                    <Toggle
                      label="Auto-start breaks"
                      enabled={autoStartBreaks}
                      onToggle={() => setAutoStartBreaks((v) => !v)}
                    />
                  </SettingsRow>
                  <SettingsRow label="Auto-start work" description="Automatically resume after break">
                    <Toggle
                      label="Auto-start work sessions"
                      enabled={autoStartWork}
                      onToggle={() => setAutoStartWork((v) => !v)}
                    />
                  </SettingsRow>
                  <SettingsRow label="Session chime sound" description="Play audio when session completes">
                    <Toggle
                      label="Enable session chime"
                      enabled={soundEnabled}
                      onToggle={() => setSoundEnabled((v) => !v)}
                    />
                  </SettingsRow>
                </div>
              </div>
            )}

            {/* ── Notifications ── */}
            {activeTab === "notifications" && (
              <div className="max-w-xl space-y-1">
                <h2 className="text-base font-semibold text-foreground mb-4">Notifications</h2>
                <p className="text-xs text-muted-foreground mb-4">
                  Push notification integrations are coming soon. Configure your preferences below.
                </p>
                <div className="rounded-xl border border-border bg-card px-4 divide-y divide-border">
                  <SettingsRow label="Focus reminders" description="Nudge to start a focus session">
                    <Toggle label="Focus reminders" enabled={focusReminders} onToggle={() => setFocusReminders((v) => !v)} />
                  </SettingsRow>
                  <SettingsRow label="Habit reminders" description="Daily habit check-in prompts">
                    <Toggle label="Habit reminders" enabled={habitReminders} onToggle={() => setHabitReminders((v) => !v)} />
                  </SettingsRow>
                  <SettingsRow label="Task due alerts" description="Notify when tasks are due">
                    <Toggle label="Task due alerts" enabled={taskDueAlerts} onToggle={() => setTaskDueAlerts((v) => !v)} />
                  </SettingsRow>
                  <SettingsRow label="Spaced review alerts" description="Remind to complete due reviews">
                    <Toggle label="Spaced review alerts" enabled={studyReviewAlerts} onToggle={() => setStudyReviewAlerts((v) => !v)} />
                  </SettingsRow>
                </div>
              </div>
            )}

            {/* ── Appearance ── */}
            {activeTab === "appearance" && (
              <div className="max-w-xl space-y-1">
                <h2 className="text-base font-semibold text-foreground mb-4">Appearance</h2>
                <div className="rounded-xl border border-border bg-card px-4 divide-y divide-border">
                  <SettingsRow label="Color theme" description="Pitch Dark is the default. Light mode coming soon.">
                    <div className="flex items-center gap-2">
                      <button
                        aria-label="Dark mode (active)"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary border border-primary/30"
                      >
                        <Moon className="w-3.5 h-3.5" />
                        Dark
                      </button>
                      <button
                        aria-label="Light mode (coming soon)"
                        disabled
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground border border-border opacity-40 cursor-not-allowed"
                      >
                        <Sun className="w-3.5 h-3.5" />
                        Light
                      </button>
                    </div>
                  </SettingsRow>
                  <SettingsRow label="Accent color" description="Primary accent is Light Orange (#FF9E43)">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-primary ring-2 ring-primary/40" />
                      <span className="text-xs text-muted-foreground font-mono">#FF9E43</span>
                    </div>
                  </SettingsRow>
                </div>
              </div>
            )}

            {/* ── Data ── */}
            {activeTab === "data" && (
              <div className="max-w-xl space-y-1">
                <h2 className="text-base font-semibold text-foreground mb-4">Data & Privacy</h2>
                <div className="rounded-xl border border-border bg-card px-4 divide-y divide-border">
                  <SettingsRow label="Export all data" description="Download your tasks, habits, notes, and projects as JSON">
                    <button
                      aria-label="Export data (coming soon)"
                      disabled
                      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-border text-muted-foreground opacity-50 cursor-not-allowed"
                    >
                      Export (soon)
                    </button>
                  </SettingsRow>
                  <SettingsRow label="Account" description="Life OS is tied to your Convex user session">
                    <span className="text-xs text-muted-foreground">Anonymous session</span>
                  </SettingsRow>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
