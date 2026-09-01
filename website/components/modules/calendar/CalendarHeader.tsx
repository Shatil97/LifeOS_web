"use client";

import React, { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Check,
} from "lucide-react";
import { CalendarViewType } from "./types";

export function CalendarHeaderBar({
  dateRange = "September 2026",
  viewMode = "month",
  onViewChange,
  onPrev,
  onNext,
  onToday,
  onQuickAdd,
  isSidebarOpen = true,
  onToggleSidebar,
}: {
  dateRange?: string;
  viewMode?: CalendarViewType;
  onViewChange?: (mode: CalendarViewType) => void;
  onPrev?: () => void;
  onNext?: () => void;
  onToday?: () => void;
  onQuickAdd?: () => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}) {
  const [showViewMenu, setShowViewMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const views: { id: CalendarViewType; label: string }[] = [
    { id: "month", label: "Month" },
    { id: "week", label: "Week" },
    { id: "3day", label: "3-Day" },
    { id: "day", label: "Day" },
    { id: "agenda", label: "Agenda" },
  ];

  const currentViewLabel =
    views.find((v) => v.id === viewMode)?.label || "Month";

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowViewMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-14 border-b border-border bg-background flex items-center justify-between px-4 sm:px-6 gap-3 shrink-0 select-none">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#202020] transition-colors cursor-pointer"
            title={isSidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrev}
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-popover transition-colors cursor-pointer"
            title="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <h1 className="text-base sm:text-lg font-bold text-white tracking-tight px-1 select-none whitespace-nowrap">
            {dateRange}
          </h1>

          <button
            type="button"
            onClick={onNext}
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-popover transition-colors cursor-pointer"
            title="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {onQuickAdd && (
          <button
            type="button"
            onClick={onQuickAdd}
            className="w-8 h-8 rounded-lg bg-[var(--card-elevated)] border border-[var(--border-hover)] hover:bg-[var(--card-elevated)] text-neutral-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Create Event or Task"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShowViewMenu(!showViewMenu)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--card-elevated)] border border-border hover:border-[#404040] text-xs font-semibold text-neutral-200 transition-colors cursor-pointer h-8"
          >
            <span>{currentViewLabel}</span>
            <ChevronDown className="w-3 h-3 text-muted-foreground" />
          </button>

          {showViewMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-32 rounded-xl bg-[var(--card-elevated)] border border-border p-1 shadow-2xl z-50 animate-in fade-in zoom-in-95">
              {views.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    onViewChange?.(v.id);
                    setShowViewMenu(false);
                  }}
                  className={cn(
                    "w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer",
                    viewMode === v.id
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "text-neutral-300 hover:bg-[var(--card-elevated)] hover:text-white"
                  )}
                >
                  <span>{v.label}</span>
                  {viewMode === v.id && <Check className="w-3 h-3 stroke-[3]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <Button
          variant="outline"
          size="xs"
          onClick={onToday}
          className="font-semibold rounded-lg text-xs h-8 px-3 bg-[var(--card-elevated)] hover:bg-[var(--card-elevated)] text-white border-border cursor-pointer"
        >
          Today
        </Button>
      </div>
    </header>
  );
}
