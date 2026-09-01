"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  Sparkles,
  Plus,
  X,
  Upload,
  Check,
  Search,
  AlertTriangle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Bell,
  RotateCcw,
  Flag,
  Sun,
  Sunrise,
  CalendarDays,
  Moon,
  Inbox,
  Tag as TagIcon,
  Paperclip,
  MoreHorizontal,
  Circle,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* 4.3 Form & Input Components                                                */
/* -------------------------------------------------------------------------- */

export function TextInput({
  label,
  error,
  helperText,
  className,
  ...props
}: React.ComponentProps<typeof Input> & {
  label?: string;
  error?: string;
  helperText?: string;
}) {
  return (
    <div className="space-y-1.5 w-full">
      {label && <label className="text-xs font-semibold text-foreground tracking-tight">{label}</label>}
      <Input
        className={cn("h-9 rounded-lg", error && "border-destructive focus-visible:ring-destructive/30", className)}
        {...props}
      />
      {error && <p className="text-[11px] text-destructive font-medium">{error}</p>}
      {helperText && !error && <p className="text-[11px] text-muted-foreground">{helperText}</p>}
    </div>
  );
}

export function TextArea({
  label,
  error,
  className,
  ...props
}: React.ComponentProps<"textarea"> & { label?: string; error?: string }) {
  return (
    <div className="space-y-1.5 w-full">
      {label && <label className="text-xs font-semibold text-foreground tracking-tight">{label}</label>}
      <textarea
        className={cn(
          "w-full rounded-lg border border-border bg-input/40 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground transition-all outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50 min-h-[100px] resize-y font-sans",
          error && "border-destructive focus-visible:ring-destructive/30",
          className
        )}
        {...props}
      />
      {error && <p className="text-[11px] text-destructive font-medium">{error}</p>}
    </div>
  );
}

export function PrioritySelector({
  value = "none",
  onChange,
}: {
  value?: "high" | "medium" | "low" | "none";
  onChange?: (val: "high" | "medium" | "low" | "none") => void;
}) {
  const options = [
    { id: "high", color: "text-rose-500 fill-rose-500" },
    { id: "medium", color: "text-amber-500 fill-amber-500" },
    { id: "low", color: "text-blue-500 fill-blue-500" },
    { id: "none", color: "text-neutral-200 fill-neutral-200" },
  ] as const;

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground">Priority Level</label>
      <div className="flex items-center gap-2">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange?.(opt.id)}
            className={cn(
              "flex-1 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer bg-transparent",
              value === opt.id
                ? "bg-neutral-800 border-border shadow-xs ring-1 ring-primary/40"
                : "border-border/60 hover:border-border"
            )}
          >
            <Flag className={cn("w-4 h-4", opt.color)} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function TagInput({
  tags = [],
  onAddTag,
  onRemoveTag,
}: {
  tags: string[];
  onAddTag?: (tag: string) => void;
  onRemoveTag?: (tag: string) => void;
}) {
  const [input, setInput] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && input.trim()) {
      e.preventDefault();
      onAddTag?.(input.trim());
      setInput("");
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground">Tags</label>
      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-lg border border-border bg-input/40 min-h-[44px]">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 h-7 px-2.5 text-xs sm:text-sm font-sans font-medium rounded-md bg-muted text-foreground"
          >
            <span>{tag}</span>
            <button onClick={() => onRemoveTag?.(tag)} className="hover:text-destructive cursor-pointer ml-0.5">
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? "Add tags (press Enter)..." : "+ tag..."}
          className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm font-sans font-medium text-foreground placeholder:text-muted-foreground min-w-[110px] px-1.5"
        />
      </div>
    </div>
  );
}

export function DurationInput({
  value = 30,
  onChange,
}: {
  value?: number;
  onChange?: (val: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground">Estimated Duration (Minutes)</label>
      <div className="flex items-center gap-2">
        <Input
          type="number"
          value={value}
          onChange={(e) => onChange?.(Number(e.target.value))}
          className="w-24 h-9 font-sans text-xs sm:text-sm font-medium rounded-lg"
        />
        <div className="flex items-center gap-1.5">
          {[15, 30, 45, 60].map((mins) => (
            <Button
              key={mins}
              type="button"
              variant={value === mins ? "default" : "outline"}
              className="h-9 px-3 text-xs sm:text-sm font-semibold rounded-lg"
              onClick={() => onChange?.(mins)}
            >
              {mins}m
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RecurrencePicker({
  value = "None",
  onChange,
}: {
  value?: string;
  onChange?: (val: string) => void;
}) {
  const options = ["None", "Daily", "Weekdays", "Weekly", "Monthly", "Custom"];
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
        <RotateCcw className="w-3.5 h-3.5 text-primary" /> Recurrence Rule
      </label>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <Button
            key={opt}
            type="button"
            variant={value === opt ? "default" : "outline"}
            className="h-9 px-3.5 text-xs sm:text-sm font-semibold rounded-lg"
            onClick={() => onChange?.(opt)}
          >
            {opt}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function ReminderPicker({
  reminders = ["15m before"],
  onAdd,
  onRemove,
}: {
  reminders?: string[];
  onAdd?: (r: string) => void;
  onRemove?: (r: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
        <Bell className="w-3.5 h-3.5 text-primary" /> Reminders
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {reminders.map((rem) => (
          <Badge key={rem} variant="outline" className="gap-1.5 h-8 px-3 text-xs sm:text-sm font-medium rounded-lg bg-card">
            {rem}
            <button onClick={() => onRemove?.(rem)} className="hover:text-destructive cursor-pointer ml-1">
              <X className="w-3.5 h-3.5" />
            </button>
          </Badge>
        ))}
        <Button variant="ghost" size="sm" onClick={() => onAdd?.("30m before")} className="gap-1.5 h-8 px-3 text-xs sm:text-sm rounded-lg">
          <Plus className="w-3.5 h-3.5" /> Add Reminder
        </Button>
      </div>
    </div>
  );
}

export function ColorPicker({
  selected = "#FF9E43",
  onChange,
}: {
  selected?: string;
  onChange?: (hex: string) => void;
}) {
  const colors = ["#FF9E43", "#3B82F6", "#10B981", "#8B5CF6", "#EF4444", "#EC4899", "#F59E0B"];
  return (
    <div className="flex items-center gap-2.5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange?.(c)}
          className={cn(
            "w-7 h-7 rounded-lg transition-transform hover:scale-110 flex items-center justify-center cursor-pointer",
            selected === c && "ring-2 ring-primary ring-offset-2 ring-offset-background"
          )}
          style={{ backgroundColor: c }}
        >
          {selected === c && <Check className="w-3.5 h-3.5 text-neutral-950 stroke-[3]" />}
        </button>
      ))}
    </div>
  );
}

export function FileUpload({ onUpload }: { onUpload?: (file: string) => void }) {
  return (
    <div className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors cursor-pointer bg-card/20">
      <Upload className="w-8 h-8 text-muted-foreground mb-2 stroke-[1.5]" />
      <p className="text-xs sm:text-sm font-semibold text-foreground">Click or Drag files to attach</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">Supports PDF, PNG, JPG, ZIP (max 25MB)</p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* TickTick Reference Popover 1: Priority & Task Options Menu                 */
/* -------------------------------------------------------------------------- */

export function TaskOptionsMenuPopover({
  priority = "none",
  onSelectPriority,
  onSelectOption,
  onClose,
}: {
  priority?: "high" | "medium" | "low" | "none";
  onSelectPriority?: (p: "high" | "medium" | "low" | "none") => void;
  onSelectOption?: (option: string) => void;
  onClose?: () => void;
}) {
  const [selectedPriority, setSelectedPriority] = useState(priority);

  const priorityFlags = [
    { id: "high", color: "text-red-500 fill-red-500" },
    { id: "medium", color: "text-amber-500 fill-amber-500" },
    { id: "low", color: "text-blue-500 fill-blue-500" },
    { id: "none", color: "text-neutral-100 fill-neutral-100" },
  ] as const;

  return (
    <div className="w-56 rounded-xl bg-[var(--card-elevated)] border border-border shadow-2xl p-3 space-y-3 text-foreground select-none animate-in fade-in zoom-in-95">
      {/* Header & Flag Row */}
      <div className="space-y-1.5">
        <span className="text-xs text-neutral-400 font-medium px-1">Priority</span>
        <div className="flex items-center justify-between gap-1 pt-0.5">
          {priorityFlags.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setSelectedPriority(p.id);
                onSelectPriority?.(p.id);
              }}
              className={cn(
                "w-10 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer",
                selectedPriority === p.id
                  ? "bg-secondary shadow-xs"
                  : "hover:bg-[var(--card-elevated)]"
              )}
            >
              <Flag className={cn("w-4 h-4", p.color)} />
            </button>
          ))}
        </div>
      </div>

      <div className="h-[1px] bg-[#2D2D2D]" />

      {/* Menu List Options */}
      <div className="space-y-0.5">
        {[
          { id: "inbox", label: "Inbox", icon: Inbox },
          { id: "tags", label: "Tags", icon: TagIcon },
          { id: "attachment", label: "Attachment", icon: Paperclip },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => {
              onSelectOption?.(item.id);
              onClose?.();
            }}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm text-neutral-200 hover:bg-[var(--card-elevated)] transition-colors cursor-pointer text-left"
          >
            <div className="flex items-center gap-3">
              <item.icon className="w-4 h-4 text-neutral-300" />
              <span>{item.label}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* TickTick Reference Popover 2: Date & Time Picker Dialog                    */
/* -------------------------------------------------------------------------- */

export function TaskDatePickerDialog({
  initialDate,
  onApply,
  onClear,
  onClose,
}: {
  initialDate?: string;
  onApply?: (data: { date: string; time?: string; reminder?: string; repeat?: string }) => void;
  onClear?: () => void;
  onClose?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"date" | "duration">("date");
  const [selectedDay, setSelectedDay] = useState<number | null>(initialDate ? parseInt(initialDate, 10) || null : null);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  // August 2026 Calendar Grid (Starts on Saturday Aug 1)
  const calendarDays = [
    // Previous month (July)
    { d: 26, isCurrent: false }, { d: 27, isCurrent: false }, { d: 28, isCurrent: false }, { d: 29, isCurrent: false }, { d: 30, isCurrent: false }, { d: 31, isCurrent: false },
    // August 2026
    { d: 1, isCurrent: true }, { d: 2, isCurrent: true }, { d: 3, isCurrent: true }, { d: 4, isCurrent: true }, { d: 5, isCurrent: true }, { d: 6, isCurrent: true }, { d: 7, isCurrent: true },
    { d: 8, isCurrent: true }, { d: 9, isCurrent: true }, { d: 10, isCurrent: true }, { d: 11, isCurrent: true }, { d: 12, isCurrent: true }, { d: 13, isCurrent: true }, { d: 14, isCurrent: true },
    { d: 15, isCurrent: true }, { d: 16, isCurrent: true }, { d: 17, isCurrent: true }, { d: 18, isCurrent: true }, { d: 19, isCurrent: true }, { d: 20, isCurrent: true }, { d: 21, isCurrent: true },
    { d: 22, isCurrent: true }, { d: 23, isCurrent: true }, { d: 24, isCurrent: true }, { d: 25, isCurrent: true }, { d: 26, isCurrent: true }, { d: 27, isCurrent: true }, { d: 28, isCurrent: true },
    { d: 29, isCurrent: true }, { d: 30, isCurrent: true }, { d: 31, isCurrent: true },
    // Next month (September)
    { d: 1, isCurrent: false }, { d: 2, isCurrent: false }, { d: 3, isCurrent: false }, { d: 4, isCurrent: false },
    { d: 5, isCurrent: false }, { d: 6, isCurrent: false }, { d: 7, isCurrent: false }, { d: 8, isCurrent: false }, { d: 9, isCurrent: false }, { d: 10, isCurrent: false }, { d: 11, isCurrent: false },
  ];

  return (
    <div className="w-[270px] max-h-[85vh] overflow-y-auto custom-scrollbar rounded-2xl bg-[var(--card-elevated)] border border-border shadow-2xl p-3 space-y-2.5 text-foreground select-none animate-in fade-in zoom-in-95 font-sans z-[9999]">
      {/* 1. Date | Duration Segmented Tab Switcher */}
      <div className="flex rounded-lg bg-secondary p-1 text-xs">
        <button
          onClick={() => setActiveTab("date")}
          className={cn(
            "flex-1 py-1 rounded-md font-semibold transition-all cursor-pointer text-center",
            activeTab === "date"
              ? "bg-[#383838] text-white shadow-xs"
              : "text-neutral-400 hover:text-white"
          )}
        >
          Date
        </button>
        <button
          onClick={() => setActiveTab("duration")}
          className={cn(
            "flex-1 py-1 rounded-md font-semibold transition-all cursor-pointer text-center",
            activeTab === "duration"
              ? "bg-[#383838] text-white shadow-xs"
              : "text-neutral-400 hover:text-white"
          )}
        >
          Duration
        </button>
      </div>

      {/* 2. Quick Preset Icon Bar (Today, Tomorrow, +7, Evening) */}
      <div className="flex items-center justify-around px-1 text-neutral-400">
        <button
          onClick={() => {
            setSelectedDay(28);
            setActivePreset("today");
          }}
          title="Today"
          className={cn("p-1 rounded-lg hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer", activePreset === "today" && "text-amber-400")}
        >
          <Sun className="w-4.5 h-4.5" />
        </button>
        <button
          onClick={() => {
            setSelectedDay(29);
            setActivePreset("tomorrow");
          }}
          title="Tomorrow"
          className={cn("p-1 rounded-lg hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer", activePreset === "tomorrow" && "text-primary")}
        >
          <Sunrise className="w-4.5 h-4.5" />
        </button>
        <button
          onClick={() => {
            setSelectedDay(4);
            setActivePreset("nextWeek");
          }}
          title="Next 7 Days (+7)"
          className={cn("relative p-1 rounded-lg hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer flex items-center justify-center", activePreset === "nextWeek" && "text-primary")}
        >
          <CalendarDays className="w-4.5 h-4.5" />
          <span className="absolute text-[8px] font-bold top-2 font-mono">+7</span>
        </button>
        <button
          onClick={() => {
            setSelectedDay(29);
            setActivePreset("evening");
          }}
          title="Evening / Someday"
          className={cn("p-1 rounded-lg hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer", activePreset === "evening" && "text-purple-400")}
        >
          <Moon className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* 3. Month & Year Header with < ○ > Navigation */}
      <div className="flex items-center justify-between text-xs px-1">
        <span className="font-semibold text-white">August 2026</span>
        <div className="flex items-center gap-1.5 text-neutral-400">
          <button className="hover:text-white cursor-pointer"><ChevronLeft className="w-3.5 h-3.5" /></button>
          <button className="hover:text-white cursor-pointer"><Circle className="w-2.5 h-2.5" /></button>
          <button className="hover:text-white cursor-pointer"><ChevronRight className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* 4. Single-Letter Days Header */}
      <div className="grid grid-cols-7 text-center text-xs text-muted-foreground font-medium">
        <span>S</span><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span>
      </div>

      {/* 5. Calendar Days Grid */}
      <div className="grid grid-cols-7 gap-y-0.5 text-center text-xs">
        {calendarDays.map((item, idx) => {
          const isSelected = item.isCurrent && selectedDay !== null && item.d === selectedDay;
          return (
            <button
              key={idx}
              onClick={() => {
                if (item.isCurrent) {
                  setSelectedDay(item.d);
                  setActivePreset(null);
                }
              }}
              className={cn(
                "h-6.5 w-6.5 mx-auto rounded-full flex items-center justify-center transition-all text-xs cursor-pointer font-medium",
                isSelected
                  ? "bg-primary text-primary-foreground font-bold shadow-xs scale-105"
                  : item.isCurrent
                  ? "text-neutral-200 hover:bg-[var(--card-elevated)]"
                  : "text-neutral-600"
              )}
            >
              {item.d}
            </button>
          );
        })}
      </div>

      {/* 6. Time, Reminder, Repeat Options Rows */}
      <div className="space-y-0.5 pt-1 border-t border-border text-xs">
        {[
          { label: "Time", icon: Clock },
          { label: "Reminder", icon: Bell },
          { label: "Repeat", icon: RotateCcw },
        ].map((opt) => (
          <button
            key={opt.label}
            className="w-full flex items-center justify-between px-1.5 py-1 rounded-lg text-neutral-300 hover:bg-[var(--card-elevated)] transition-colors cursor-pointer text-left"
          >
            <div className="flex items-center gap-2">
              <opt.icon className="w-3 h-3 text-neutral-400" />
              <span className="text-xs">{opt.label}</span>
            </div>
            <ChevronRight className="w-3 h-3 text-muted-foreground" />
          </button>
        ))}
      </div>

      {/* 7. Footer Action Buttons (Clear & OK) */}
      <div className="flex items-center gap-2 pt-1 border-t border-border">
        <button
          type="button"
          onClick={() => {
            setSelectedDay(null);
            setActivePreset(null);
            onClear?.();
            onClose?.();
          }}
          className="flex-1 py-1.5 rounded-lg bg-secondary hover:bg-[#333] text-neutral-300 text-xs font-semibold transition-colors cursor-pointer text-center"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => {
            if (selectedDay) {
              onApply?.({ date: `Aug ${selectedDay}` });
            }
            onClose?.();
          }}
          className="flex-1 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition-colors cursor-pointer text-center shadow-xs"
        >
          OK
        </button>
      </div>
    </div>
  );
}

/* Alias for Backward Compatibility */
export const CalendarDateTimePickerDialog = TaskDatePickerDialog;

/* -------------------------------------------------------------------------- */
/* TickTick Style Task Input Bar with Exact Reference Dialogues               */
/* -------------------------------------------------------------------------- */

export function NLPTaskInput({
  onSubmit,
  placeholder = "+ Add task",
}: {
  onSubmit?: (title: string, date?: string, priority?: string) => void;
  placeholder?: string;
}) {
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<"high" | "medium" | "low" | "none">("none");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Click outside listener to dismiss popovers
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
        setShowOptionsMenu(false);
      }
    }
    if (showDatePicker || showOptionsMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDatePicker, showOptionsMenu]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && text.trim()) {
      e.preventDefault();
      onSubmit?.(text.trim(), selectedDate || undefined, selectedPriority !== "none" ? selectedPriority : undefined);
      setText("");
      setSelectedDate(null);
      setSelectedPriority("none");
      setShowDatePicker(false);
      setShowOptionsMenu(false);
    }
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <div
        className={cn(
          "relative flex items-center justify-between w-full h-10 px-3 rounded-lg transition-all bg-card border shadow-xs",
          isFocused || text
            ? "border-primary ring-1 ring-primary/40 text-foreground"
            : "border-border/70 text-muted-foreground hover:border-border"
        )}
      >
        {/* Transparent text input with custom placeholder */}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-transparent border-none outline-none text-xs sm:text-sm font-medium text-foreground placeholder:text-muted-foreground"
        />

        {/* Right Side: Date Pill Trigger & 3-Dot Options Trigger */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* 1. Date Pill Trigger: Shows Calendar icon first; if date selected, shows date badge */}
          <button
            type="button"
            onClick={() => {
              setShowDatePicker(!showDatePicker);
              setShowOptionsMenu(false);
            }}
            title={selectedDate ? `Date: ${selectedDate}` : "Select Date"}
            className={cn(
              "flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all border cursor-pointer",
              selectedDate
                ? "bg-primary/15 border-primary/40 text-primary hover:bg-primary/25 shadow-xs"
                : "bg-muted/30 border-border/70 text-muted-foreground hover:text-foreground hover:bg-muted/60"
            )}
          >
            <Calendar className="w-3.5 h-3.5" />
            {selectedDate && <span>{selectedDate}</span>}
            {selectedDate && <ChevronDown className="w-3 h-3 text-primary/70" />}
          </button>

          {/* 2. 3-Dot Menu / Options Trigger */}
          <button
            type="button"
            onClick={() => {
              setShowOptionsMenu(!showOptionsMenu);
              setShowDatePicker(false);
            }}
            title="Task Priority & Options"
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating Exact TickTick Date Picker Popover */}
      {showDatePicker && (
        <div className="absolute right-0 top-full mt-1.5 z-50 shadow-2xl">
          <TaskDatePickerDialog
            initialDate={selectedDate ? selectedDate.replace(/[^0-9]/g, "") : undefined}
            onApply={(data) => {
              setSelectedDate(data.date);
              setShowDatePicker(false);
            }}
            onClear={() => {
              setSelectedDate(null);
              setShowDatePicker(false);
            }}
            onClose={() => setShowDatePicker(false)}
          />
        </div>
      )}

      {/* Floating Exact TickTick Priority & Options Popover */}
      {showOptionsMenu && (
        <div className="absolute right-0 top-full mt-1.5 z-50 shadow-2xl">
          <TaskOptionsMenuPopover
            priority={selectedPriority}
            onSelectPriority={(p) => {
              setSelectedPriority(p);
              setShowOptionsMenu(false);
            }}
            onSelectOption={(opt) => {
              console.log("Selected option:", opt);
            }}
            onClose={() => setShowOptionsMenu(false)}
          />
        </div>
      )}

      {/* NLP Helper Chips Bar (P5-T24) */}
      {(isFocused || text) && (
        <div className="flex items-center gap-1.5 pt-2 text-[11px] overflow-x-auto custom-scrollbar animate-in fade-in">
          <span className="text-muted-foreground shrink-0 font-medium">Quick syntax:</span>
          <button
            type="button"
            onClick={() => setSelectedDate("Today")}
            className="px-2 py-0.5 rounded-md bg-card hover:bg-[var(--card-elevated)] border border-border text-muted-foreground hover:text-foreground shrink-0 transition-colors cursor-pointer"
          >
            📅 Today
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate("Tomorrow")}
            className="px-2 py-0.5 rounded-md bg-card hover:bg-[var(--card-elevated)] border border-border text-muted-foreground hover:text-foreground shrink-0 transition-colors cursor-pointer"
          >
            📅 Tomorrow
          </button>
          <button
            type="button"
            onClick={() => setSelectedPriority("high")}
            className="px-2 py-0.5 rounded-md bg-card hover:bg-[var(--card-elevated)] border border-border text-red-400 hover:text-red-300 shrink-0 transition-colors cursor-pointer"
          >
            🚩 High Priority
          </button>
          <button
            type="button"
            onClick={() => setSelectedPriority("medium")}
            className="px-2 py-0.5 rounded-md bg-card hover:bg-[var(--card-elevated)] border border-border text-amber-400 hover:text-amber-300 shrink-0 transition-colors cursor-pointer"
          >
            🚩 Medium Priority
          </button>
        </div>
      )}
    </div>
  );
}

export function NLPPreviewBar({
  parsedDate,
  parsedTime,
  parsedTag,
  parsedPriority,
}: {
  parsedDate?: string;
  parsedTime?: string;
  parsedTag?: string;
  parsedPriority?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-xs font-medium text-foreground">
      <span className="flex items-center gap-1 text-primary font-bold">
        <Sparkles className="w-3.5 h-3.5 fill-primary" /> NLP Parsed:
      </span>
      {parsedDate && (
        <Badge variant="outline" className="gap-1 bg-background/60 rounded-md">
          <Calendar className="w-3 h-3 text-primary" /> {parsedDate}
        </Badge>
      )}
      {parsedTime && (
        <Badge variant="outline" className="gap-1 bg-background/60 rounded-md">
          <Clock className="w-3 h-3 text-primary" /> {parsedTime}
        </Badge>
      )}
      {parsedTag && (
        <span className="px-2 py-0.5 rounded-md bg-muted text-xs font-sans">
          #{parsedTag}
        </span>
      )}
      {parsedPriority && (
        <Badge variant="default" className="bg-rose-500 text-white rounded-md">
          High Priority
        </Badge>
      )}
    </div>
  );
}
