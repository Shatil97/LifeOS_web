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
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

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
  currentListId,
  lists,
  tagIds = [],
  tags,
  onSelectPriority,
  onSelectList,
  onToggleTag,
  onCreateTag,
  onSelectOption,
  onClose,
}: {
  priority?: "high" | "medium" | "low" | "none";
  currentListId?: string;
  lists?: { _id: string; name: string; color?: string; icon?: string }[];
  tagIds?: string[];
  tags?: { _id: string; name: string; color?: string }[];
  onSelectPriority?: (p: "high" | "medium" | "low" | "none") => void;
  onSelectList?: (listId?: string) => void;
  onToggleTag?: (tagId: string) => void;
  onCreateTag?: (tagName: string) => void;
  onSelectOption?: (option: string) => void;
  onClose?: () => void;
}) {
  const [selectedPriority, setSelectedPriority] = useState(priority);
  const [viewMode, setViewMode] = useState<"main" | "list" | "tags">("main");
  const [newTagName, setNewTagName] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose?.();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  // Convex live queries as fallback
  const dbLists = useQuery(api.lists.listLists) || [];
  const dbTags = useQuery(api.tags.list) || [];
  const createTagMutation = useMutation(api.tags.create);

  const availableLists = lists || dbLists;
  const availableTags = tags || dbTags;

  const currentList = availableLists.find((l: any) => l._id === currentListId);
  const currentListName = currentList ? currentList.name : "Inbox";

  const priorityFlags = [
    { id: "high", color: "text-red-500 fill-red-500" },
    { id: "medium", color: "text-amber-500 fill-amber-500" },
    { id: "low", color: "text-blue-500 fill-blue-500" },
    { id: "none", color: "text-neutral-100 fill-neutral-100" },
  ] as const;

  const handleCreateTagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    const name = newTagName.trim();
    setNewTagName("");
    if (onCreateTag) {
      onCreateTag(name);
    } else {
      try {
        const newTagId = await createTagMutation({ name });
        if (onToggleTag && newTagId) {
          onToggleTag(newTagId);
        }
      } catch (err) {
        console.error("Failed to create tag:", err);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-64 rounded-xl bg-[var(--card-elevated)] border border-border shadow-2xl p-3 space-y-3 text-foreground select-none animate-in fade-in zoom-in-95 font-sans z-[9999]"
    >
      {viewMode === "main" && (
        <>
          {/* Priority Header */}
          <div className="space-y-1.5">
            <span className="text-xs text-neutral-400 font-medium px-1">Priority</span>
            <div className="flex items-center justify-between gap-1 pt-0.5">
              {priorityFlags.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPriority(p.id);
                    onSelectPriority?.(p.id);
                  }}
                  className={cn(
                    "w-10 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer",
                    selectedPriority === p.id
                      ? "bg-secondary shadow-xs ring-1 ring-primary/50"
                      : "hover:bg-[var(--card-elevated)]"
                  )}
                >
                  <Flag className={cn("w-4 h-4", p.color)} />
                </button>
              ))}
            </div>
          </div>

          <div className="h-[1px] bg-[#2D2D2D]" />

          {/* Menu Items */}
          <div className="space-y-1">
            {/* List Selection */}
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-neutral-200 hover:bg-secondary transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5 truncate">
                <Inbox className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate">{currentListName}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>

            {/* Tags Selection & Creation */}
            <button
              type="button"
              onClick={() => setViewMode("tags")}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-neutral-200 hover:bg-secondary transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5 truncate">
                <TagIcon className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="truncate">
                  Tags {tagIds.length > 0 ? `(${tagIds.length})` : ""}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>

            {/* Attachment */}
            <button
              type="button"
              onClick={() => {
                onSelectOption?.("attachment");
                onClose?.();
              }}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-neutral-200 hover:bg-secondary transition-colors cursor-pointer text-left"
            >
              <div className="flex items-center gap-2.5">
                <Paperclip className="w-4 h-4 text-neutral-400 shrink-0" />
                <span>Attachment</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>
          </div>
        </>
      )}

      {/* List Selection Sub-View */}
      {viewMode === "list" && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <button
              type="button"
              onClick={() => setViewMode("main")}
              className="p-1 rounded text-neutral-400 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-white">Select Task List</span>
          </div>

          <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-1">
            <button
              type="button"
              onClick={() => {
                onSelectList?.(undefined);
                onClose?.();
              }}
              className={cn(
                "w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between",
                !currentListId
                  ? "bg-primary/20 text-primary font-semibold"
                  : "text-neutral-300 hover:bg-secondary"
              )}
            >
              <div className="flex items-center gap-2">
                <Inbox className="w-3.5 h-3.5" />
                <span>Inbox</span>
              </div>
              {!currentListId && <Check className="w-3.5 h-3.5" />}
            </button>

            {availableLists.map((l: any) => {
              const isSelected = l._id === currentListId;
              return (
                <button
                  key={l._id}
                  type="button"
                  onClick={() => {
                    onSelectList?.(l._id);
                    onClose?.();
                  }}
                  className={cn(
                    "w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between truncate",
                    isSelected
                      ? "bg-primary/20 text-primary font-semibold"
                      : "text-neutral-300 hover:bg-secondary"
                  )}
                >
                  <span className="truncate">{l.name}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tags Sub-View */}
      {viewMode === "tags" && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 border-b border-border pb-2">
            <button
              type="button"
              onClick={() => setViewMode("main")}
              className="p-1 rounded text-neutral-400 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-white">Manage & Add Tags</span>
          </div>

          <form onSubmit={handleCreateTagSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="Create tag..."
              className="flex-1 h-7 text-xs bg-background border border-border rounded-lg px-2 text-white outline-none placeholder:text-neutral-500"
            />
            <button
              type="submit"
              className="h-7 px-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold rounded-lg shrink-0 cursor-pointer"
            >
              Add
            </button>
          </form>

          <div className="max-h-44 overflow-y-auto custom-scrollbar space-y-1">
            {availableTags.map((t: any) => {
              const isChecked = tagIds.includes(t._id);
              return (
                <button
                  key={t._id}
                  type="button"
                  onClick={() => onToggleTag?.(t._id)}
                  className={cn(
                    "w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between",
                    isChecked
                      ? "bg-primary/15 text-primary font-semibold"
                      : "text-neutral-300 hover:bg-secondary"
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: t.color || "#3B82F6" }}
                    />
                    <span className="truncate">{t.name}</span>
                  </div>
                  {isChecked && <Check className="w-3.5 h-3.5 shrink-0 text-primary" />}
                </button>
              );
            })}

            {availableTags.length === 0 && (
              <p className="text-[11px] text-muted-foreground text-center py-2">
                No tags yet. Create one above!
              </p>
            )}
          </div>
        </div>
      )}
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
  onApply?: (data: {
    date: string;
    timestamp?: number;
    time?: string;
    reminder?: string;
    repeat?: string;
    startDate?: string;
    endDate?: string;
    durationMin?: number;
  }) => void;
  onClear?: () => void;
  onClose?: () => void;
}) {
  const now = new Date();
  const [activeTab, setActiveTab] = useState<"date" | "duration">("date");

  // Date view state
  const [viewDate, setViewDate] = useState<Date>(now);
  const [selectedDate, setSelectedDate] = useState<Date | null>(now);
  const [activePreset, setActivePreset] = useState<string | null>("today");

  // Extra options state
  const [selectedTime, setSelectedTime] = useState<string | undefined>(undefined);
  const [selectedReminder, setSelectedReminder] = useState<string>("None");
  const [selectedRepeat, setSelectedRepeat] = useState<string>("None");

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showReminderPicker, setShowReminderPicker] = useState(false);
  const [showRepeatPicker, setShowRepeatPicker] = useState(false);

  // Duration tab state
  const [startDateTime, setStartDateTime] = useState<Date>(now);
  const [endDateTime, setEndDateTime] = useState<Date>(new Date(now.getTime() + 1800000)); // +30m
  const [durationMin, setDurationMin] = useState<number>(30);

  // Sync duration min when start or end changes
  useEffect(() => {
    const diff = Math.max(0, Math.round((endDateTime.getTime() - startDateTime.getTime()) / 60000));
    setDurationMin(diff);
  }, [startDateTime, endDateTime]);

  // Calendar math
  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();

  const monthName = viewDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

  const calendarGrid: { d: number; isCurrent: boolean; dateObj: Date }[] = [];

  // Previous month trailing days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    calendarGrid.push({
      d,
      isCurrent: false,
      dateObj: new Date(viewYear, viewMonth - 1, d),
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    calendarGrid.push({
      d,
      isCurrent: true,
      dateObj: new Date(viewYear, viewMonth, d),
    });
  }

  // Next month leading days
  const remainingCells = (7 - (calendarGrid.length % 7)) % 7;
  for (let d = 1; d <= remainingCells; d++) {
    calendarGrid.push({
      d,
      isCurrent: false,
      dateObj: new Date(viewYear, viewMonth + 1, d),
    });
  }

  const handlePrevMonth = () => {
    setViewDate(new Date(viewYear, viewMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewYear, viewMonth + 1, 1));
  };

  const handleResetToday = () => {
    const today = new Date();
    setViewDate(today);
    setSelectedDate(today);
    setActivePreset("today");
  };

  const handlePresetSelect = (preset: "today" | "tomorrow" | "nextWeek" | "nextMonth") => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let target = new Date(today);

    if (preset === "today") {
      target = new Date(today);
    } else if (preset === "tomorrow") {
      target.setDate(today.getDate() + 1);
    } else if (preset === "nextWeek") {
      target.setDate(today.getDate() + 7);
    } else if (preset === "nextMonth") {
      target.setMonth(today.getMonth() + 1);
      target.setDate(1);
    }

    setSelectedDate(target);
    setViewDate(new Date(target));
    setActivePreset(preset);
  };

  const formattedSelectedDate = selectedDate
    ? selectedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "";

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose?.();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  return (
    <div
      ref={containerRef}
      className="w-[280px] max-h-[85vh] overflow-y-auto custom-scrollbar rounded-2xl bg-[var(--card-elevated)] border border-border shadow-2xl p-3 space-y-2.5 text-foreground select-none animate-in fade-in zoom-in-95 font-sans z-[9999]"
    >
      {/* 1. Date | Duration Segmented Tab Switcher */}
      <div className="flex rounded-lg bg-secondary p-1 text-xs">
        <button
          type="button"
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
          type="button"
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

      {activeTab === "date" && (
        <>
          {/* 2. Quick Preset Icon Bar (Today, Tomorrow, +7, Next Month) */}
          <div className="flex items-center justify-around px-1 text-neutral-400">
            <button
              type="button"
              onClick={() => handlePresetSelect("today")}
              title="Today"
              className={cn(
                "p-1.5 rounded-lg hover:text-white hover:bg-secondary transition-colors cursor-pointer",
                activePreset === "today" && "text-amber-400 bg-secondary"
              )}
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handlePresetSelect("tomorrow")}
              title="Tomorrow"
              className={cn(
                "p-1.5 rounded-lg hover:text-white hover:bg-secondary transition-colors cursor-pointer",
                activePreset === "tomorrow" && "text-primary bg-secondary"
              )}
            >
              <Sunrise className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handlePresetSelect("nextWeek")}
              title="Next 7 Days (+7)"
              className={cn(
                "relative p-1.5 rounded-lg hover:text-white hover:bg-secondary transition-colors cursor-pointer flex items-center justify-center",
                activePreset === "nextWeek" && "text-primary bg-secondary"
              )}
            >
              <CalendarDays className="w-4 h-4" />
              <span className="absolute text-[8px] font-bold top-2 font-mono">+7</span>
            </button>
            <button
              type="button"
              onClick={() => handlePresetSelect("nextMonth")}
              title="Next Month"
              className={cn(
                "p-1.5 rounded-lg hover:text-white hover:bg-secondary transition-colors cursor-pointer",
                activePreset === "nextMonth" && "text-purple-400 bg-secondary"
              )}
            >
              <Calendar className="w-4 h-4" />
            </button>
          </div>

          {/* 3. Month & Year Header with < ○ > Navigation */}
          <div className="flex items-center justify-between text-xs px-1 pt-1">
            <span className="font-semibold text-white">{monthName}</span>
            <div className="flex items-center gap-1 text-neutral-400">
              <button
                type="button"
                onClick={handlePrevMonth}
                title="Previous Month"
                className="p-1 hover:text-white hover:bg-secondary rounded cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetToday}
                title="Today"
                className="p-1 hover:text-white hover:bg-secondary rounded cursor-pointer transition-colors"
              >
                <Circle className="w-2.5 h-2.5" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                title="Next Month"
                className="p-1 hover:text-white hover:bg-secondary rounded cursor-pointer transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4. Single-Letter Days Header */}
          <div className="grid grid-cols-7 text-center text-[11px] text-muted-foreground font-medium pt-1">
            <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
          </div>

          {/* 5. Calendar Days Grid */}
          <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
            {calendarGrid.map((item, idx) => {
              const isSelected =
                selectedDate &&
                selectedDate.getFullYear() === item.dateObj.getFullYear() &&
                selectedDate.getMonth() === item.dateObj.getMonth() &&
                selectedDate.getDate() === item.dateObj.getDate();

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedDate(item.dateObj);
                    if (!item.isCurrent) {
                      setViewDate(new Date(item.dateObj.getFullYear(), item.dateObj.getMonth(), 1));
                    }
                    setActivePreset(null);
                  }}
                  className={cn(
                    "h-6.5 w-6.5 mx-auto rounded-full flex items-center justify-center transition-all text-xs cursor-pointer font-medium",
                    isSelected
                      ? "bg-primary text-primary-foreground font-bold shadow-xs scale-105"
                      : item.isCurrent
                      ? "text-neutral-200 hover:bg-secondary"
                      : "text-neutral-600 hover:bg-secondary/50"
                  )}
                >
                  {item.d}
                </button>
              );
            })}
          </div>

          {/* 6. Time, Reminder, Repeat Options Rows */}
          <div className="space-y-1 pt-1.5 border-t border-border text-xs">
            {/* Time Toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowTimePicker(!showTimePicker)}
                className="w-full flex items-center justify-between px-1.5 py-1 rounded-lg text-neutral-300 hover:bg-secondary transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="text-xs font-medium">Time</span>
                </div>
                <span className="text-[11px] text-primary font-semibold">
                  {selectedTime || "None"}
                </span>
              </button>
              {showTimePicker && (
                <div className="flex flex-wrap gap-1 p-1 bg-background rounded-lg border border-border mt-1">
                  {["09:00", "12:00", "15:00", "18:00", "20:00"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setSelectedTime(selectedTime === t ? undefined : t);
                        setShowTimePicker(false);
                      }}
                      className={cn(
                        "px-2 py-0.5 text-[11px] rounded-md font-mono transition-colors cursor-pointer",
                        selectedTime === t
                          ? "bg-primary text-primary-foreground font-bold"
                          : "bg-secondary text-neutral-300 hover:text-white"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                  <input
                    type="time"
                    value={selectedTime || ""}
                    onChange={(e) => setSelectedTime(e.target.value || undefined)}
                    className="text-[11px] bg-secondary text-white rounded px-1 py-0.5 outline-none font-mono cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Reminder Toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowReminderPicker(!showReminderPicker)}
                className="w-full flex items-center justify-between px-1.5 py-1 rounded-lg text-neutral-300 hover:bg-secondary transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2">
                  <Bell className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="text-xs font-medium">Reminder</span>
                </div>
                <span className="text-[11px] text-primary font-semibold">
                  {selectedReminder}
                </span>
              </button>
              {showReminderPicker && (
                <div className="flex flex-wrap gap-1 p-1 bg-background rounded-lg border border-border mt-1">
                  {[
                    "None",
                    "At time",
                    "5m before",
                    "15m before",
                    "30m before",
                    "1h before",
                    "1d before",
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setSelectedReminder(r);
                        setShowReminderPicker(false);
                      }}
                      className={cn(
                        "px-2 py-0.5 text-[11px] rounded-md transition-colors cursor-pointer",
                        selectedReminder === r
                          ? "bg-primary text-primary-foreground font-bold"
                          : "bg-secondary text-neutral-300 hover:text-white"
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Repeat Toggle */}
            <div>
              <button
                type="button"
                onClick={() => setShowRepeatPicker(!showRepeatPicker)}
                className="w-full flex items-center justify-between px-1.5 py-1 rounded-lg text-neutral-300 hover:bg-secondary transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-3.5 h-3.5 text-neutral-400" />
                  <span className="text-xs font-medium">Repeat</span>
                </div>
                <span className="text-[11px] text-primary font-semibold">
                  {selectedRepeat}
                </span>
              </button>
              {showRepeatPicker && (
                <div className="flex flex-wrap gap-1 p-1 bg-background rounded-lg border border-border mt-1">
                  {["None", "Daily", "Weekdays", "Weekly", "Monthly", "Yearly"].map((rep) => (
                    <button
                      key={rep}
                      type="button"
                      onClick={() => {
                        setSelectedRepeat(rep);
                        setShowRepeatPicker(false);
                      }}
                      className={cn(
                        "px-2 py-0.5 text-[11px] rounded-md transition-colors cursor-pointer",
                        selectedRepeat === rep
                          ? "bg-primary text-primary-foreground font-bold"
                          : "bg-secondary text-neutral-300 hover:text-white"
                      )}
                    >
                      {rep}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* DURATION TAB VIEW */}
      {activeTab === "duration" && (
        <div className="space-y-3 pt-1 text-xs">
          {/* Start Date & Time */}
          <div className="space-y-1 bg-background p-2 rounded-xl border border-border">
            <label className="text-[11px] font-semibold text-neutral-400 block">Start Date & Time</label>
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={startDateTime.toISOString().split("T")[0]}
                onChange={(e) => {
                  if (e.target.value) {
                    const [y, m, d] = e.target.value.split("-").map(Number);
                    const newStart = new Date(startDateTime);
                    newStart.setFullYear(y, m - 1, d);
                    setStartDateTime(newStart);
                  }
                }}
                className="flex-1 bg-secondary text-white text-xs rounded-lg px-2 py-1 outline-none border border-border cursor-pointer font-mono"
              />
              <input
                type="time"
                value={`${String(startDateTime.getHours()).padStart(2, "0")}:${String(startDateTime.getMinutes()).padStart(2, "0")}`}
                onChange={(e) => {
                  if (e.target.value) {
                    const [h, m] = e.target.value.split(":").map(Number);
                    const newStart = new Date(startDateTime);
                    newStart.setHours(h, m);
                    setStartDateTime(newStart);
                  }
                }}
                className="w-20 bg-secondary text-white text-xs rounded-lg px-2 py-1 outline-none border border-border cursor-pointer font-mono"
              />
            </div>
          </div>

          {/* End Date & Time */}
          <div className="space-y-1 bg-background p-2 rounded-xl border border-border">
            <label className="text-[11px] font-semibold text-neutral-400 block">End Date & Time</label>
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={endDateTime.toISOString().split("T")[0]}
                onChange={(e) => {
                  if (e.target.value) {
                    const [y, m, d] = e.target.value.split("-").map(Number);
                    const newEnd = new Date(endDateTime);
                    newEnd.setFullYear(y, m - 1, d);
                    setEndDateTime(newEnd);
                  }
                }}
                className="flex-1 bg-secondary text-white text-xs rounded-lg px-2 py-1 outline-none border border-border cursor-pointer font-mono"
              />
              <input
                type="time"
                value={`${String(endDateTime.getHours()).padStart(2, "0")}:${String(endDateTime.getMinutes()).padStart(2, "0")}`}
                onChange={(e) => {
                  if (e.target.value) {
                    const [h, m] = e.target.value.split(":").map(Number);
                    const newEnd = new Date(endDateTime);
                    newEnd.setHours(h, m);
                    setEndDateTime(newEnd);
                  }
                }}
                className="w-20 bg-secondary text-white text-xs rounded-lg px-2 py-1 outline-none border border-border cursor-pointer font-mono"
              />
            </div>
          </div>

          {/* Quick Duration Preset Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-neutral-400">Quick Duration</span>
            <div className="flex flex-wrap gap-1">
              {[
                { label: "15m", mins: 15 },
                { label: "30m", mins: 30 },
                { label: "45m", mins: 45 },
                { label: "1h", mins: 60 },
                { label: "2h", mins: 120 },
                { label: "4h", mins: 240 },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => {
                    setEndDateTime(new Date(startDateTime.getTime() + chip.mins * 60000));
                  }}
                  className={cn(
                    "px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer font-medium",
                    durationMin === chip.mins
                      ? "bg-primary text-primary-foreground border-primary font-bold"
                      : "bg-secondary text-neutral-300 border-border hover:text-white"
                  )}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Total Duration Summary */}
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-center">
            <span className="text-xs text-primary font-bold">
              Total Duration: {durationMin >= 60 ? `${Math.floor(durationMin / 60)}h ${durationMin % 60 ? (durationMin % 60) + 'm' : ''}` : `${durationMin} mins`}
            </span>
          </div>
        </div>
      )}

      {/* 7. Footer Action Buttons (Clear & OK) */}
      <div className="flex items-center gap-2 pt-1.5 border-t border-border">
        <button
          type="button"
          onClick={() => {
            setSelectedDate(null);
            setSelectedTime(undefined);
            setSelectedReminder("None");
            setSelectedRepeat("None");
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
            if (activeTab === "date") {
              if (selectedDate) {
                onApply?.({
                  date: formattedSelectedDate,
                  timestamp: selectedDate.getTime(),
                  time: selectedTime,
                  reminder: selectedReminder !== "None" ? selectedReminder : undefined,
                  repeat: selectedRepeat !== "None" ? selectedRepeat : undefined,
                });
              }
            } else {
              onApply?.({
                date: startDateTime.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                timestamp: startDateTime.getTime(),
                time: `${String(startDateTime.getHours()).padStart(2, "0")}:${String(startDateTime.getMinutes()).padStart(2, "0")}`,
                startDate: startDateTime.toISOString(),
                endDate: endDateTime.toISOString(),
                durationMin,
              });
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
/* -------------------------------------------------------------------------- */
/* TickTick Style Task Input Bar with Exact Reference Dialogues               */
/* -------------------------------------------------------------------------- */

export function NLPTaskInput({
  onSubmit,
  placeholder = "+ Add task",
}: {
  onSubmit?: (
    title: string,
    date?: string,
    priority?: string,
    specificDueDate?: number,
    dueTime?: string,
    durationEstimateMin?: number,
    listId?: string,
    tagIds?: string[]
  ) => void;
  placeholder?: string;
}) {
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTimestamp, setSelectedTimestamp] = useState<number | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | undefined>(undefined);
  const [selectedDurationMin, setSelectedDurationMin] = useState<number | undefined>(undefined);
  const [selectedListId, setSelectedListId] = useState<string | undefined>(undefined);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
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
      onSubmit?.(
        text.trim(),
        selectedDate || undefined,
        selectedPriority !== "none" ? selectedPriority : undefined,
        selectedTimestamp,
        selectedTime,
        selectedDurationMin,
        selectedListId,
        selectedTagIds
      );
      setText("");
      setSelectedDate(null);
      setSelectedTimestamp(undefined);
      setSelectedTime(undefined);
      setSelectedDurationMin(undefined);
      setSelectedListId(undefined);
      setSelectedTagIds([]);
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
          {/* List Indicator Pill if selected */}
          {selectedListId && (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-primary/10 border border-primary/30 text-primary">
              Folder/List
            </span>
          )}

          {/* Tags Count Pill if selected */}
          {selectedTagIds.length > 0 && (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-400">
              🏷️ {selectedTagIds.length}
            </span>
          )}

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
            {selectedDate && (
              <span>
                {selectedDate}
                {selectedTime ? ` ${selectedTime}` : ""}
              </span>
            )}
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
              setSelectedTimestamp(data.timestamp);
              setSelectedTime(data.time);
              setSelectedDurationMin(data.durationMin);
              setShowDatePicker(false);
            }}
            onClear={() => {
              setSelectedDate(null);
              setSelectedTimestamp(undefined);
              setSelectedTime(undefined);
              setSelectedDurationMin(undefined);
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
            currentListId={selectedListId}
            tagIds={selectedTagIds}
            onSelectPriority={(p) => {
              setSelectedPriority(p);
            }}
            onSelectList={(lId) => {
              setSelectedListId(lId);
            }}
            onToggleTag={(tId) => {
              setSelectedTagIds((prev) =>
                prev.includes(tId) ? prev.filter((id) => id !== tId) : [...prev, tId]
              );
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
