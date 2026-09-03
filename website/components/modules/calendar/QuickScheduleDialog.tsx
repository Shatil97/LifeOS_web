"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar as CalendarIcon,
  CheckSquare,
  Clock,
  MapPin,
  X,
  Check,
  Briefcase,
} from "lucide-react";
import {
  CustomCategory,
  PALETTE_COLORS,
  ALL_EVENT_ICONS,
  toLocalDateString,
} from "./types";

export function QuickScheduleDialog({
  isOpen,
  initialDate,
  initialStartHour,
  initialEndHour,
  initialCategory,
  categories = [],
  onClose,
  onCreateTask,
  onCreateEvent,
}: {
  isOpen: boolean;
  initialDate?: Date;
  initialStartHour?: number;
  initialEndHour?: number;
  initialCategory?: string;
  categories?: CustomCategory[];
  onClose: () => void;
  onCreateTask: (data: {
    title: string;
    dueDate?: number;
    dueTime?: string;
    priority: "none" | "low" | "medium" | "high";
    category?: string;
    durationEstimateMin?: number;
  }) => void;
  onCreateEvent: (data: {
    title: string;
    startDate: number;
    endDate?: number;
    startTime?: string;
    endTime?: string;
    allDay: boolean;
    location?: string;
    description?: string;
    colorTheme?: string;
    tag?: string;
    icon?: string;
    bulletPoints?: string[];
  }) => void;
}) {
  const [itemType, setItemType] = useState<"event" | "task">("event");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [selectedCatId, setSelectedCatId] = useState("work");
  const [colorHex, setColorHex] = useState(PALETTE_COLORS[0].hex);
  const [iconKey, setIconKey] = useState<string>("briefcase");
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [allDay, setAllDay] = useState(false);

  const [dateStr, setDateStr] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");

  const [bulletPoints, setBulletPoints] = useState<string[]>([]);
  const [newBullet, setNewBullet] = useState("");
  const [priority, setPriority] = useState<"none" | "low" | "medium" | "high">("none");

  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setDescription("");
      setLocation("");
      setBulletPoints([]);
      setNewBullet("");
      setPriority("none");
      setShowIconPicker(false);
      setAllDay(false);

      const d = initialDate || new Date();
      setDateStr(toLocalDateString(d));

      const sHour = initialStartHour !== undefined ? initialStartHour : 9;
      const eHour = initialEndHour !== undefined ? initialEndHour : sHour + 1;
      setStartTime(`${String(sHour).padStart(2, "0")}:00`);
      setEndTime(`${String(eHour).padStart(2, "0")}:00`);

      if (initialCategory) {
        setSelectedCatId(initialCategory);
      } else if (categories.length > 0) {
        const uncat = categories.find((c) => c.label.toLowerCase() === "uncategorized");
        setSelectedCatId(uncat ? uncat.id : categories[0].id);
      }

      setColorHex(PALETTE_COLORS[0].hex);
      setIconKey("briefcase");
    }
  }, [isOpen, initialDate, initialStartHour, initialEndHour, initialCategory]);

  if (!isOpen) return null;

  const SelectedIcon = ALL_EVENT_ICONS[iconKey] || Briefcase;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const [y, m, d] = dateStr.split("-").map(Number);
    const dateTimestamp = new Date(y, m - 1, d, 9, 0).getTime();

    if (itemType === "task") {
      let durationMin: number | undefined = undefined;
      if (!allDay && startTime && endTime) {
        const [sh, sm] = startTime.split(":").map(Number);
        const [eh, em] = endTime.split(":").map(Number);
        const diff = (eh * 60 + em) - (sh * 60 + sm);
        if (diff > 0) durationMin = diff;
      }
      onCreateTask({
        title: title.trim(),
        dueDate: dateTimestamp,
        dueTime: allDay ? undefined : startTime || undefined,
        priority,
        category: selectedCatId,
        durationEstimateMin: durationMin,
      });
    } else {
      onCreateEvent({
        title: title.trim(),
        startDate: dateTimestamp,
        endDate: dateTimestamp,
        startTime: allDay ? undefined : startTime,
        endTime: allDay ? undefined : endTime,
        allDay,
        location: location.trim() || undefined,
        description: description.trim() || undefined,
        colorTheme: colorHex,
        tag: selectedCatId,
        icon: iconKey,
        bulletPoints: bulletPoints.length > 0 ? bulletPoints : undefined,
      });
    }

    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto custom-scrollbar cursor-default"
      >
        <div className="flex items-center justify-between border-b border-border pb-3.5">
          <div className="flex items-center gap-1 bg-background p-1 rounded-xl border border-border">
            <button
              type="button"
              onClick={() => setItemType("event")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer",
                itemType === "event"
                  ? "bg-white text-black shadow-xs"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              <span>Event</span>
            </button>
            <button
              type="button"
              onClick={() => setItemType("task")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer",
                itemType === "task"
                  ? "bg-white text-black shadow-xs"
                  : "text-neutral-400 hover:text-white"
              )}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Task</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="text-xs font-mono bg-background border border-border text-white rounded-lg px-2.5 py-1 cursor-pointer focus:border-primary focus:outline-hidden"
            />
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              {itemType === "task" ? "Task Title" : "Event Title"}
            </label>
            <div className="flex items-center gap-2 relative">
              <button
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                style={{
                  backgroundColor: colorHex ? `${colorHex}30` : "#1E1E1E",
                  borderColor: colorHex || "#3A3A3A",
                }}
                title="Select Icon"
              >
                <SelectedIcon className="w-4.5 h-4.5 text-white" />
              </button>

              {showIconPicker && (
                <div className="absolute left-0 top-full mt-2 p-3 bg-[var(--card-elevated)] border border-border rounded-2xl shadow-2xl z-50 grid grid-cols-6 gap-2 w-72 max-h-60 overflow-y-auto custom-scrollbar">
                  {Object.keys(ALL_EVENT_ICONS).map((k) => {
                    const Ic = ALL_EVENT_ICONS[k];
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setIconKey(k);
                          setShowIconPicker(false);
                        }}
                        className={cn(
                          "w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer",
                          iconKey === k
                            ? "bg-white text-black font-bold"
                            : "hover:bg-[var(--card-elevated)] text-white hover:text-white"
                        )}
                        title={k}
                      >
                        <Ic className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              )}

              <Input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  itemType === "task"
                    ? "e.g. Planning a project..."
                    : "e.g. Product review meeting..."
                }
                className="text-xs sm:text-sm h-10 rounded-xl bg-background border-border text-white flex-1"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#131313] border border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-200 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-white" />
                <span>Time Schedule</span>
              </span>
              <label className="flex items-center gap-1.5 text-xs text-neutral-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allDay}
                  onChange={(e) => setAllDay(e.target.checked)}
                  className="rounded border-[var(--border-hover)]"
                />
                <span>All-Day</span>
              </label>
            </div>

            {!allDay && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-neutral-400">
                    {itemType === "task" ? "Due Time" : "Start Time"}
                  </label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="text-xs h-9 rounded-lg font-mono bg-[var(--card-elevated)] border-border text-white"
                  />
                </div>
                {itemType === "event" && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-neutral-400">
                      End Time
                    </label>
                    <Input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="text-xs h-9 rounded-lg font-mono bg-[var(--card-elevated)] border-border text-white"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Category
            </label>
            <select
              value={selectedCatId}
              onChange={(e) => setSelectedCatId(e.target.value)}
              className="w-full h-9 rounded-xl bg-background border border-border px-3 text-xs text-white cursor-pointer focus:border-primary focus:outline-hidden"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-card text-white">
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Color Theme
            </label>
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              {PALETTE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColorHex(c.hex)}
                  className={cn(
                    "w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center",
                    colorHex === c.hex && "ring-2 ring-white ring-offset-2 ring-offset-[#181818] scale-110"
                  )}
                  style={{ backgroundColor: c.hex }}
                  title={c.label}
                >
                  {colorHex === c.hex && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                </button>
              ))}
            </div>
          </div>

          {itemType === "event" && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-white" />
                  <span>Location</span>
                </label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. 116 New Montgomery St or Zoom"
                  className="text-xs h-9 rounded-xl bg-background border-border text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Description / Agenda Note
                </label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Review sprint demo and feedback"
                  className="text-xs h-9 rounded-xl bg-background border-border text-white"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onClose}
              className="rounded-lg h-8.5 px-3.5 text-neutral-400 hover:text-white cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="xs"
              className="rounded-lg h-8.5 px-5 font-bold bg-white text-black hover:bg-neutral-200 cursor-pointer"
            >
              {itemType === "task" ? "Create Task" : "Create Event"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
