"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Doc } from "@/convex/_generated/dataModel";
import {
  Calendar as CalendarIcon,
  Check,
  MapPin,
  Plus,
  Trash2,
  X,
  Save,
} from "lucide-react";
import {
  CalendarEventItem,
  CalendarModuleType,
  CustomCategory,
  PALETTE_COLORS,
  ALL_EVENT_ICONS,
  toLocalDateString,
} from "./types";

export function UnifiedItemDetailDrawer({
  item,
  isOpen,
  categories = [],
  onClose,
  onToggleTask,
  onUpdateEvent,
  onUpdateTask,
  onDelete,
}: {
  item: CalendarEventItem | null;
  isOpen: boolean;
  categories?: CustomCategory[];
  onClose: () => void;
  onToggleTask?: (id: string) => void;
  onUpdateEvent?: (id: string, patch: Partial<CalendarEventItem>) => void;
  onUpdateTask?: (id: string, patch: Partial<Doc<"tasks">>) => void;
  onDelete?: (id: string, type: CalendarModuleType) => void;
}) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [location, setLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [dateStr, setDateStr] = useState("");
  const [tag, setTag] = useState("");
  const [colorTheme, setColorTheme] = useState("");
  const [bulletPoints, setBulletPoints] = useState<string[]>([]);
  const [newBullet, setNewBullet] = useState("");

  useEffect(() => {
    if (item) {
      setTitle(item.title);
      setSubtitle(item.subtitle || item.description || "");
      setLocation(item.location || "");
      setStartTime(item.startTime || item.dueTime || "");
      setEndTime(item.endTime || "");
      setDateStr(toLocalDateString(item.date));
      setTag(item.tag || item.category || "");
      setColorTheme(item.colorTheme || PALETTE_COLORS[0].hex);
      setBulletPoints(item.bulletPoints || []);
    }
  }, [item]);

  if (!isOpen || !item) return null;

  const isTask = item.type === "task";
  const IconComp = (item.iconName && ALL_EVENT_ICONS[item.iconName]) || CalendarIcon;

  const handleSave = () => {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dateTimestamp = new Date(y, m - 1, d, 9, 0).getTime();

    if (isTask) {
      let durationMin: number | undefined = undefined;
      if (startTime && endTime) {
        const [sh, sm] = startTime.split(":").map(Number);
        const [eh, em] = endTime.split(":").map(Number);
        const diff = (eh * 60 + em) - (sh * 60 + sm);
        if (diff > 0) durationMin = diff;
      }
      onUpdateTask?.(item.id, {
        title,
        notes: subtitle,
        dueDate: dateTimestamp,
        dueTime: startTime || undefined,
        allDay: startTime ? false : true,
        durationEstimateMin: durationMin,
      });
    } else {
      onUpdateEvent?.(item.id, {
        title,
        subtitle,
        description: subtitle,
        location,
        date: dateTimestamp,
        startDate: dateTimestamp,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        tag,
        colorTheme,
        bulletPoints,
      } as any);
    }
    onClose();
  };

  const handleAddBullet = () => {
    if (!newBullet.trim()) return;
    setBulletPoints((prev) => [...prev, newBullet.trim()]);
    setNewBullet("");
  };

  const handleRemoveBullet = (idx: number) => {
    setBulletPoints((prev) => prev.filter((_, i) => i !== idx));
  };

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose();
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
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-card border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-200 select-none"
    >
      <div className="h-14 border-b border-border px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-popover border border-[var(--border-hover)] text-white flex items-center justify-center">
            <IconComp className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            {isTask ? "Edit Task" : "Edit Event"}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-popover transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Title
          </label>
          <div className="flex items-center gap-2">
            {isTask && (
              <button
                type="button"
                onClick={() => onToggleTask?.(item.id)}
                className={cn(
                  "w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                  item.completed
                    ? "bg-[#007AFF] border-[#007AFF] text-white"
                    : "border-neutral-500 hover:border-white bg-transparent"
                )}
              >
                {item.completed && <Check className="w-3 h-3 stroke-[3]" />}
              </button>
            )}
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-sm font-bold bg-background border-border text-white rounded-xl h-9.5 flex-1"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-background border border-border space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Date
            </label>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full text-xs font-mono bg-[var(--card-elevated)] border border-border text-white rounded-lg px-2.5 py-1.5 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-400">
                Start / Due Time
              </label>
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="text-xs h-8.5 rounded-lg font-mono bg-[var(--card-elevated)] border-border text-white"
              />
            </div>
            {!isTask && (
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-neutral-400">
                  End Time
                </label>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="text-xs h-8.5 rounded-lg font-mono bg-[var(--card-elevated)] border-border text-white"
                />
              </div>
            )}
          </div>
        </div>

        {!isTask && (
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-white" />
              <span>Location</span>
            </label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Conference Room or Zoom"
              className="text-xs h-9 rounded-xl bg-background border-border text-white"
            />
          </div>
        )}

        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Notes / Description
          </label>
          <textarea
            rows={3}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Add notes or details..."
            className="w-full text-xs bg-background border border-border text-white rounded-xl p-2.5 resize-none focus:outline-hidden focus:border-primary"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Agenda / Sub-items
          </label>
          {bulletPoints.length > 0 && (
            <ul className="space-y-1.5">
              {bulletPoints.map((bp, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 text-xs text-neutral-200 bg-background px-2.5 py-1.5 rounded-lg border border-border"
                >
                  <span className="truncate">{bp}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveBullet(idx)}
                    className="text-muted-foreground hover:text-rose-400 p-0.5 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center gap-2">
            <Input
              value={newBullet}
              onChange={(e) => setNewBullet(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddBullet();
                }
              }}
              placeholder="Add bullet item and press Enter..."
              className="text-xs h-8 rounded-lg bg-background border-border text-white"
            />
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={handleAddBullet}
              className="h-8 rounded-lg px-2.5 bg-popover border-[var(--border-hover)] text-white cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Color Theme
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            {PALETTE_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColorTheme(c.hex)}
                className={cn(
                  "w-6 h-6 rounded-full transition-transform cursor-pointer flex items-center justify-center",
                  colorTheme === c.hex && "ring-2 ring-white ring-offset-2 ring-offset-[#161616] scale-110"
                )}
                style={{ backgroundColor: c.hex }}
              >
                {colorTheme === c.hex && <Check className="w-3 h-3 text-white stroke-[3]" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-border flex items-center justify-between shrink-0 bg-card">
        {onDelete ? (
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              onDelete(item.id, item.type);
              onClose();
            }}
            className="text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </Button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onClose}
            className="text-neutral-400 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="xs"
            onClick={handleSave}
            className="rounded-lg h-8 px-4 font-bold bg-white text-black hover:bg-neutral-200 cursor-pointer gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
