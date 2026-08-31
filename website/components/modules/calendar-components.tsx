"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  BookOpen,
  CheckSquare,
  Flame,
  Flag,
  Check,
  Target,
  GraduationCap,
  Sun,
  Briefcase,
  MapPin,
  Users,
  FileText,
  Sparkles,
  Car,
  FolderGit2,
  Share2,
  Plus,
  X,
  Filter,
  Layers,
  CheckCircle2,
  CalendarDays,
  ListTodo,
  Radio,
  ExternalLink,
  Trash2,
  Edit3,
  AlignLeft,
  ListPlus,
  Tag as TagIcon,
  Search,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  MoreHorizontal,
  Circle,
  Folder,
  Coffee,
  Dumbbell,
  Code2,
  Music,
  Heart,
  Plane,
  Camera,
  ShoppingBag,
  Terminal,
  Star,
  Zap,
  Compass,
  Smile,
  Save,
} from "lucide-react";
import { Doc, Id } from "@/convex/_generated/dataModel";

export type CalendarViewType = "month" | "week" | "3day" | "day" | "agenda";
export type CalendarModuleType = "task" | "event" | "habit" | "exam" | "milestone" | "content";

export interface CustomCategory {
  id: string;
  label: string;
  color: string;
  icon?: string;
  isDefault?: boolean;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  type: CalendarModuleType;
  date: number; // epoch ms
  endDate?: number;
  startTime?: string; // "HH:mm"
  endTime?: string; // "HH:mm"
  dueTime?: string; // "HH:mm" for tasks
  allDay?: boolean;
  completed?: boolean;
  priority?: "none" | "low" | "medium" | "high";
  tag?: string;
  category?: string;
  subtitle?: string;
  description?: string;
  location?: string;
  bulletPoints?: string[];
  attachment?: string;
  colorTheme?: string;
  iconName?: string;
  linkUrl?: string;
  raw?: any;
}

// Local Timezone YYYY-MM-DD Date Key Helper (Bans UTC shifting bug)
export function toLocalDateString(d: Date | number): string {
  const date = typeof d === "number" ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// 12-Hour Display Time Formatter (e.g. "9:00 AM", "1:30 PM", "10:30 AM")
export function formatDisplayTime12h(timeStr?: string): string {
  if (!timeStr) return "";
  const parts = timeStr.split(":");
  if (parts.length < 2) return timeStr;
  const h = parseInt(parts[0], 10);
  const m = parts[1];
  if (isNaN(h)) return timeStr;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${m} ${period}`;
}

// 12 Curated Colors matching high-end productivity UI
export const PALETTE_COLORS = [
  { id: "teal", hex: "#345B63", label: "Teal" },
  { id: "blue", hex: "#1E3A8A", label: "Muted Blue" },
  { id: "royal", hex: "#1D4ED8", label: "Royal Blue" },
  { id: "olive", hex: "#6B6B38", label: "Olive Gold" },
  { id: "rose", hex: "#831843", label: "Mauve Rose" },
  { id: "amber", hex: "#7C2D12", label: "Amber Wood" },
  { id: "orange", hex: "#C25E00", label: "Sunset Orange" },
  { id: "lavender", hex: "#581C87", label: "Lavender" },
  { id: "emerald", hex: "#065F46", label: "Forest Mint" },
  { id: "coral", hex: "#6B3434", label: "Warm Coral" },
  { id: "plum", hex: "#4C1D95", label: "Deep Plum" },
  { id: "slate", hex: "#334155", label: "Slate Gray" },
];

// Rich 30+ Icons matching list/folder system
export const ALL_EVENT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  briefcase: Briefcase,
  users: Users,
  sun: Sun,
  graduation: GraduationCap,
  target: Target,
  sparkles: Sparkles,
  coffee: Coffee,
  dumbbell: Dumbbell,
  code: Code2,
  music: Music,
  heart: Heart,
  plane: Plane,
  camera: Camera,
  shopping: ShoppingBag,
  terminal: Terminal,
  star: Star,
  zap: Zap,
  compass: Compass,
  flame: Flame,
  folder: Folder,
  list: ListTodo,
  mapPin: MapPin,
  tag: TagIcon,
  flag: Flag,
  book: BookOpen,
  car: Car,
  fileText: FileText,
  layers: Layers,
  smile: Smile,
  calendar: CalendarIcon,
};

// Category style helper (matches reference image block pills)
export function getCategoryStyle(colorHexOrName?: string) {
  const c = colorHexOrName?.toLowerCase() || "";
  if (c === "teal" || c.includes("345b63") || c.includes("3a5f65")) {
    return { bg: "bg-[#163840]/90 hover:bg-[#1C434D]", border: "border-[#2D616C]", text: "text-[#D2EFF3]", dot: "#345B63" };
  }
  if (c === "blue" || c.includes("1e3a8a") || c.includes("2d4571") || c.includes("sky")) {
    return { bg: "bg-[#1E293B]/90 hover:bg-[#283548]", border: "border-[#3B5B96]", text: "text-[#D8E6FF]", dot: "#2563EB" };
  }
  if (c === "royal" || c.includes("1d4ed8") || c.includes("007aff")) {
    return { bg: "bg-[#1E3A8A]/90 hover:bg-[#1E40AF]", border: "border-[#3B82F6]", text: "text-[#DBEAFE]", dot: "#2563EB" };
  }
  if (c === "olive" || c.includes("6b6b38") || c.includes("amber")) {
    return { bg: "bg-[#423C1E]/90 hover:bg-[#4E4624]", border: "border-[#7E743A]", text: "text-[#F3F4D3]", dot: "#6B6B38" };
  }
  if (c === "rose" || c.includes("831843") || c.includes("6d3d52")) {
    return { bg: "bg-[#4A152E]/90 hover:bg-[#5C1B3A]", border: "border-[#831843]", text: "text-[#FCE7F3]", dot: "#BE185D" };
  }
  if (c === "orange" || c.includes("c25e00") || c.includes("ff7a00") || c.includes("7c2d12")) {
    return { bg: "bg-[#4E2415]/90 hover:bg-[#602D1A]", border: "border-[#9A3412]", text: "text-[#FFEDD5]", dot: "#EA580C" };
  }
  if (c === "lavender" || c.includes("581c87") || c.includes("53436b") || c.includes("purple")) {
    return { bg: "bg-[#3B1754]/90 hover:bg-[#4A1E69]", border: "border-[#6B21A8]", text: "text-[#F3E8FF]", dot: "#9333EA" };
  }
  if (c === "emerald" || c.includes("065f46") || c.includes("2b5743") || c.includes("green")) {
    return { bg: "bg-[#064E3B]/90 hover:bg-[#065F46]", border: "border-[#059669]", text: "text-[#D1FAE5]", dot: "#10B981" };
  }
  if (c === "coral" || c.includes("6b3434") || c.includes("f43f5e")) {
    return { bg: "bg-[#4C1D24]/90 hover:bg-[#5E242C]", border: "border-[#881337]", text: "text-[#FFE4E6]", dot: "#F43F5E" };
  }
  if (c === "plum" || c.includes("4c1d95")) {
    return { bg: "bg-[#2E1065]/90 hover:bg-[#3B147F]", border: "border-[#581C87]", text: "text-[#EDE9FE]", dot: "#7C3AED" };
  }
  return { bg: "bg-[#1E1E1E] hover:bg-[#252525]", border: "border-[#333333]", text: "text-neutral-200", dot: "#525252" };
}

// 12-Hour Time Format Helper
export function format12Hour(hour24: number): string {
  if (hour24 === 0) return "12 AM";
  if (hour24 === 12) return "12 PM";
  if (hour24 > 12) return `${hour24 - 12} PM`;
  return `${hour24} AM`;
}

/* -------------------------------------------------------------------------- */
/* Overlap Layout Engine (Google Calendar Side-by-Side Algorithm)             */
/* -------------------------------------------------------------------------- */

export interface PositionedEvent {
  event: CalendarEventItem;
  topPx: number;
  heightPx: number;
  startDec: number;
  endDec: number;
  colIndex: number;
  totalCols: number;
}

export function layoutDayEvents(
  events: CalendarEventItem[],
  slotHeight: number
): PositionedEvent[] {
  if (events.length === 0) return [];

  const parsed: PositionedEvent[] = events.map((ev) => {
    const timeField = ev.startTime || ev.dueTime || "09:00";
    const [sh, sm] = timeField.split(":").map(Number);
    const startDec = (sh || 0) + (sm || 0) / 60;

    let endDec = startDec + 1;
    if (ev.endTime) {
      const [eh, em] = ev.endTime.split(":").map(Number);
      endDec = Math.max(startDec + 0.5, (eh || 0) + (em || 0) / 60);
    }
    return {
      event: ev,
      startDec,
      endDec,
      topPx: startDec * slotHeight,
      heightPx: Math.max(34, (endDec - startDec) * slotHeight - 3),
      colIndex: 0,
      totalCols: 1,
    };
  }).sort((a, b) => a.startDec - b.startDec || (b.endDec - b.startDec) - (a.endDec - a.startDec));

  const clusters: PositionedEvent[][] = [];
  let currentCluster: PositionedEvent[] = [];
  let clusterEnd = -1;

  for (const item of parsed) {
    if (currentCluster.length === 0) {
      currentCluster.push(item);
      clusterEnd = item.endDec;
    } else if (item.startDec < clusterEnd) {
      currentCluster.push(item);
      clusterEnd = Math.max(clusterEnd, item.endDec);
    } else {
      clusters.push(currentCluster);
      currentCluster = [item];
      clusterEnd = item.endDec;
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  for (const cluster of clusters) {
    const columns: PositionedEvent[][] = [];
    for (const item of cluster) {
      let placed = false;
      for (let c = 0; c < columns.length; c++) {
        const lastInCol = columns[c][columns[c].length - 1];
        if (lastInCol.endDec <= item.startDec) {
          columns[c].push(item);
          item.colIndex = c;
          placed = true;
          break;
        }
      }
      if (!placed) {
        item.colIndex = columns.length;
        columns.push([item]);
      }
    }
    const totalCols = columns.length;
    for (const item of cluster) {
      item.totalCols = totalCols;
    }
  }

  return parsed;
}

/* -------------------------------------------------------------------------- */
/* 1. Contextual Sub-Sidebar (All Categories Editable & Deletable)            */
/* -------------------------------------------------------------------------- */

export function CalendarSubSidebar({
  events = [],
  categories = [],
  visibleCategories = new Set(),
  onToggleCategoryVisibility,
  onSelectCategory,
  onSelectEvent,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onQuickAdd,
  isOpen = true,
}: {
  events: CalendarEventItem[];
  categories: CustomCategory[];
  visibleCategories: Set<string>;
  onToggleCategoryVisibility: (catId: string) => void;
  onSelectCategory?: (catId: string | undefined) => void;
  onSelectEvent: (item: CalendarEventItem) => void;
  onAddCategory?: (category: { name: string; color: string; icon?: string }) => void;
  onUpdateCategory?: (catId: string, patch: { name?: string; color?: string; icon?: string }) => void;
  onDeleteCategory?: (catId: string) => void;
  onQuickAdd?: (category?: string) => void;
  isOpen?: boolean;
}) {
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CustomCategory | null>(null);

  const [catName, setCatName] = useState("");
  const [catColor, setCatColor] = useState(PALETTE_COLORS[0].hex);
  const [openMenuCatId, setOpenMenuCatId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    onAddCategory?.({
      name: catName.trim(),
      color: catColor,
    });
    setCatName("");
    setShowAddCatModal(false);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !catName.trim()) return;
    onUpdateCategory?.(editingCategory.id, {
      name: catName.trim(),
      color: catColor,
    });
    setEditingCategory(null);
    setCatName("");
  };

  const getEventsForCat = (cat: CustomCategory) => {
    return events.filter((e) => {
      const matchTag = e.tag?.toLowerCase() === cat.id.toLowerCase() || e.tag?.toLowerCase() === cat.label.toLowerCase();
      const matchCategory = e.category?.toLowerCase() === cat.id.toLowerCase() || e.category?.toLowerCase() === cat.label.toLowerCase();
      return matchTag || matchCategory;
    });
  };

  return (
    <aside className="w-72 shrink-0 h-full bg-[#161616] border-r border-[#242424] flex flex-col select-none animate-in slide-in-from-left-2 duration-150">
      {/* Sub-Sidebar Header */}
      <div className="p-4 pb-3 flex items-center justify-between border-b border-[#222222]">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-bold text-white tracking-tight">
            Event Categories
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setCatName("");
            setCatColor(PALETTE_COLORS[0].hex);
            setShowAddCatModal(true);
          }}
          className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-[#252525] transition-colors cursor-pointer"
          title="Create New Category"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Categories List with Visibility Checkboxes & 3-Dots for ALL Categories */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 py-3 space-y-2">
        {categories.map((cat) => {
          const isVisible = visibleCategories.has(cat.id);
          const catEvents = getEventsForCat(cat);
          const isMenuOpen = openMenuCatId === cat.id;

          return (
            <div
              key={cat.id}
              className="relative flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[#1E1E1E] transition-colors group/cat"
            >
              {/* Category Checkbox & Label */}
              <div className="flex items-center gap-2.5 truncate flex-1">
                <button
                  type="button"
                  onClick={() => onToggleCategoryVisibility(cat.id)}
                  className={cn(
                    "w-4 h-4 rounded-[4px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                    isVisible
                      ? "border-transparent text-white"
                      : "border-neutral-600 bg-transparent hover:border-neutral-400"
                  )}
                  style={{
                    backgroundColor: isVisible ? cat.color : "transparent",
                    borderColor: isVisible ? cat.color : undefined,
                  }}
                  title={isVisible ? "Hide from calendar" : "Show on calendar"}
                >
                  {isVisible && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectCategory?.(cat.id)}
                  className="text-xs font-semibold text-neutral-200 hover:text-white truncate cursor-pointer text-left flex-1"
                >
                  {cat.label}
                </button>
              </div>

              {/* Actions: Count, Quick Add (+), and 3-Dots Edit/Delete Menu on ALL categories */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono text-neutral-500">
                  {catEvents.length}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickAdd?.(cat.id);
                  }}
                  className="p-1 text-neutral-500 hover:text-white rounded opacity-0 group-hover/cat:opacity-100 transition-opacity cursor-pointer"
                  title={`Add event to ${cat.label}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenMenuCatId(isMenuOpen ? null : cat.id);
                  }}
                  className="p-1 text-neutral-500 hover:text-white rounded opacity-0 group-hover/cat:opacity-100 transition-opacity cursor-pointer"
                  title="Category Options"
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3-Dots Dropdown Menu */}
              {isMenuOpen && (
                <div className="absolute right-2 top-full mt-1 w-32 rounded-xl bg-[#222222] border border-[#333333] p-1 shadow-2xl z-40 animate-in fade-in zoom-in-95">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(cat);
                      setCatName(cat.label);
                      setCatColor(cat.color);
                      setOpenMenuCatId(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-neutral-300 hover:bg-[#2C2C2C] hover:text-white flex items-center gap-2"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCategory?.(cat.id);
                      setOpenMenuCatId(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {categories.length === 0 && (
          <div className="px-3 py-6 text-center text-xs text-neutral-500 space-y-2">
            <p>No categories yet</p>
            <button
              type="button"
              onClick={() => {
                setCatName("");
                setCatColor(PALETTE_COLORS[0].hex);
                setShowAddCatModal(true);
              }}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Category</span>
            </button>
          </div>
        )}
      </div>

      {/* Create / Edit Category Modal */}
      {(showAddCatModal || editingCategory) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-[#1A1A1A] border border-[#2D2D2D] rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#282828] pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingCategory ? "Edit Category" : "Create Category"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddCatModal(false);
                  setEditingCategory(null);
                }}
                className="p-1 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={editingCategory ? handleUpdateSubmit : handleCreateSubmit}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Category Name
                </label>
                <Input
                  autoFocus
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Design Syncs, Fitness, Research"
                  className="text-xs h-9 rounded-xl bg-[#121212] border-[#2A2A2A] text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Color Tag
                </label>
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {PALETTE_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCatColor(c.hex)}
                      className={cn(
                        "w-6 h-6 rounded-full transition-transform cursor-pointer flex items-center justify-center",
                        catColor === c.hex && "ring-2 ring-white ring-offset-2 ring-offset-[#1A1A1A] scale-110"
                      )}
                      style={{ backgroundColor: c.hex }}
                    >
                      {catColor === c.hex && <Check className="w-3 h-3 text-white stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    setShowAddCatModal(false);
                    setEditingCategory(null);
                  }}
                  className="rounded-lg h-8 text-neutral-400"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="xs"
                  className="rounded-lg h-8 px-4 font-bold bg-white text-black hover:bg-neutral-200"
                >
                  {editingCategory ? "Save Changes" : "Create Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Top Header Bar (Navigation: [Toggle] < September 2026 > ... [+] [View] [Today]) */
/* -------------------------------------------------------------------------- */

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
    <header className="h-14 border-b border-[#262626] bg-[#121212] flex items-center justify-between px-4 sm:px-6 gap-3 shrink-0 select-none">
      {/* Left: Sidebar Toggle & < Month Year > */}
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
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-[#222222] transition-colors cursor-pointer"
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
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-[#222222] transition-colors cursor-pointer"
            title="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right: [+] [View Dropdown] [Today] */}
      <div className="flex items-center gap-2">
        {onQuickAdd && (
          <button
            type="button"
            onClick={onQuickAdd}
            className="w-8 h-8 rounded-lg bg-[#1F1F1F] border border-[#333333] hover:bg-[#2A2A2A] text-neutral-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Create Event or Task"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShowViewMenu(!showViewMenu)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1A1A1A] border border-[#2D2D2D] hover:border-[#404040] text-xs font-semibold text-neutral-200 transition-colors cursor-pointer h-8"
          >
            <span>{currentViewLabel}</span>
            <ChevronDown className="w-3 h-3 text-neutral-500" />
          </button>

          {showViewMenu && (
            <div className="absolute right-0 top-full mt-1.5 w-32 rounded-xl bg-[#1C1C1C] border border-[#2D2D2D] p-1 shadow-2xl z-50 animate-in fade-in zoom-in-95">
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
                      : "text-neutral-300 hover:bg-[#282828] hover:text-white"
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
          className="font-semibold rounded-lg text-xs h-8 px-3 bg-[#1F1F1F] hover:bg-[#2A2A2A] text-white border-[#2D2D2D] cursor-pointer"
        >
          Today
        </Button>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Month View Grid (1:1 with Reference Image: Square cells, pills, 'N more') */
/* -------------------------------------------------------------------------- */

export function MonthViewGrid({
  currentDate,
  events,
  onSelectSlot,
  onSelectEvent,
  onToggleTask,
}: {
  currentDate: Date;
  events: CalendarEventItem[];
  onSelectSlot: (date: Date) => void;
  onSelectEvent: (item: CalendarEventItem) => void;
  onToggleTask: (taskId: string) => void;
}) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const firstDayOfWeek = (firstDay.getDay() + 6) % 7; // Monday-first (0 to 6)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const today = new Date();
  const todayKey = toLocalDateString(today);

  const cells: {
    date: Date;
    dayNum: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    dateKey: string;
  }[] = [];

  // Previous month trailing days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const dateObj = new Date(year, month - 1, d);
    cells.push({
      date: dateObj,
      dayNum: d,
      isCurrentMonth: false,
      isToday: toLocalDateString(dateObj) === todayKey,
      dateKey: toLocalDateString(dateObj),
    });
  }

  // Active month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month, d);
    cells.push({
      date: dateObj,
      dayNum: d,
      isCurrentMonth: true,
      isToday: toLocalDateString(dateObj) === todayKey,
      dateKey: toLocalDateString(dateObj),
    });
  }

  // Next month leading days (fill full 5 or 6 weeks)
  const totalSlotsNeeded = Math.ceil(cells.length / 7) * 7;
  const remaining = (totalSlotsNeeded < 35 ? 35 : totalSlotsNeeded) - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const dateObj = new Date(year, month + 1, d);
    cells.push({
      date: dateObj,
      dayNum: d,
      isCurrentMonth: false,
      isToday: toLocalDateString(dateObj) === todayKey,
      dateKey: toLocalDateString(dateObj),
    });
  }

  const weekDayHeaders = ["Mon", "Tues", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Local date matching
  const getEventsForDate = (dateKey: string) => {
    return events.filter((ev) => {
      const evDateStr = toLocalDateString(ev.date);
      return evDateStr === dateKey;
    });
  };

  const numRows = cells.length > 35 ? 6 : 5;

  return (
    <div className="flex-1 rounded-2xl border border-[#262626] bg-[#121212] overflow-hidden flex flex-col min-h-0 select-none shadow-xl">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-[#242424] bg-[#161616] text-center py-2 shrink-0">
        {weekDayHeaders.map((name) => (
          <div
            key={name}
            className="text-xs font-semibold text-neutral-400 tracking-wide"
          >
            {name}
          </div>
        ))}
      </div>

      {/* Month Days Grid with strict row bounding */}
      <div
        className={cn(
          "grid grid-cols-7 divide-x divide-y divide-[#222222] flex-1 min-h-0",
          numRows === 6 ? "grid-rows-6" : "grid-rows-5"
        )}
      >
        {cells.map((cell, idx) => {
          const dayEvents = getEventsForDate(cell.dateKey);
          // Show at most 2 items if there are more than 2, so the "+N more" line fits cleanly without overflowing
          const maxVisible = dayEvents.length > 2 ? 2 : 2;
          const visibleEvents = dayEvents.slice(0, maxVisible);
          const overflowCount = dayEvents.length - maxVisible;

          return (
            <div
              key={idx}
              onClick={() => onSelectSlot(cell.date)}
              className={cn(
                "group relative p-1.5 sm:p-2 flex flex-col justify-start min-h-0 overflow-hidden transition-colors cursor-pointer",
                cell.isCurrentMonth
                  ? "bg-[#121212] hover:bg-[#181818]"
                  : "bg-[#0E0E0E] opacity-45 hover:opacity-75 hover:bg-[#141414]"
              )}
            >
              {/* Day Number in Top-Left */}
              <div className="flex items-center justify-between pb-1 shrink-0">
                {cell.isToday ? (
                  <span className="w-5 h-5 rounded-full bg-[#007AFF] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {cell.dayNum}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "text-xs font-semibold pl-0.5",
                      cell.isCurrentMonth ? "text-neutral-300" : "text-neutral-600"
                    )}
                  >
                    {cell.dayNum}
                  </span>
                )}
              </div>

              {/* Event & Task List bounded inside cell */}
              <div className="space-y-1 flex-1 min-h-0 overflow-hidden flex flex-col justify-start">
                {visibleEvents.map((ev) => {
                  const style = getCategoryStyle(ev.colorTheme || ev.tag);
                  const isTask = ev.type === "task";
                  const isCompleted = ev.completed;
                  const timeFormatted = formatDisplayTime12h(ev.startTime || ev.dueTime);

                  return (
                    <div
                      key={ev.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(ev);
                      }}
                      className={cn(
                        "w-full h-5.5 px-1.5 rounded-md text-[10.5px] font-medium border flex items-center justify-between gap-1 transition-all shadow-xs shrink-0 truncate",
                        style.bg,
                        style.border,
                        style.text,
                        isCompleted && "opacity-60"
                      )}
                    >
                      {/* Left: Checkbox or Dot + Title */}
                      <div className="flex items-center gap-1.5 truncate flex-1 min-w-0">
                        {isTask ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleTask(ev.id);
                            }}
                            className={cn(
                              "w-3 h-3 rounded-[3px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                              isCompleted
                                ? "bg-white/20 border-white/40 text-white"
                                : "border-white/40 hover:border-white bg-transparent"
                            )}
                          >
                            {isCompleted && <Check className="w-2 h-2 stroke-[3]" />}
                          </button>
                        ) : (
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: style.dot }}
                          />
                        )}

                        <span
                          className={cn(
                            "truncate font-medium",
                            isCompleted && "line-through opacity-75"
                          )}
                        >
                          {ev.title}
                        </span>
                      </div>

                      {/* Right: 12-Hour Formatted Time */}
                      {timeFormatted && (
                        <span className="text-[9.5px] font-mono opacity-80 shrink-0">
                          {timeFormatted}
                        </span>
                      )}
                    </div>
                  );
                })}

                {/* Clean '+N more' overflow badge that stays strictly inside cell */}
                {overflowCount > 0 && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSlot(cell.date);
                    }}
                    className="text-[10px] text-neutral-400 hover:text-white font-medium pl-1 shrink-0 cursor-pointer truncate"
                  >
                    +{overflowCount} more...
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Timeline Grid with Local Date Engine & Un-Squeezed Cards               */
/* -------------------------------------------------------------------------- */

export function WeekViewGrid({
  startDate,
  daysCount = 7,
  events = [],
  onSelectSlot,
  onSelectRange,
  onSelectEvent,
  onToggleTask,
}: {
  startDate: Date;
  daysCount?: number;
  events: CalendarEventItem[];
  onSelectSlot?: (date: Date, hour?: number) => void;
  onSelectRange?: (date: Date, startHour: number, endHour: number) => void;
  onSelectEvent: (item: CalendarEventItem) => void;
  onToggleTask: (taskId: string) => void;
}) {
  const days = Array.from({ length: daysCount }).map((_, i) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    return d;
  });

  const hours = Array.from({ length: 24 }).map((_, i) => i);
  const todayKey = toLocalDateString(new Date());

  const [dragState, setDragState] = useState<{
    isDragging: boolean;
    date: Date;
    startHour: number;
    currentHour: number;
  } | null>(null);

  const handleMouseDown = (date: Date, hour: number) => {
    setDragState({
      isDragging: true,
      date,
      startHour: hour,
      currentHour: hour + 1,
    });
  };

  const handleMouseEnter = (hour: number) => {
    if (dragState && dragState.isDragging) {
      setDragState((prev) =>
        prev ? { ...prev, currentHour: Math.max(prev.startHour + 1, hour + 1) } : null
      );
    }
  };

  const handleMouseUp = () => {
    if (dragState && dragState.isDragging) {
      const minH = Math.min(dragState.startHour, dragState.currentHour);
      const maxH = Math.max(dragState.startHour, dragState.currentHour);
      onSelectRange?.(dragState.date, minH, maxH);
      setDragState(null);
    }
  };

  const getDayItems = (date: Date) => {
    const dateKey = toLocalDateString(date);
    const dayAll = events.filter((ev) => {
      const evDateStr = toLocalDateString(ev.date);
      return evDateStr === dateKey;
    });

    const allDayItems = dayAll.filter((e) => e.allDay || (!e.startTime && !e.dueTime));
    const timedItems = dayAll.filter((e) => !e.allDay && (e.startTime || e.dueTime));

    return { allDayItems, timedItems };
  };

  const slotHeight = 60;

  const gridTemplateClass =
    daysCount === 7
      ? "grid-cols-[64px_repeat(7,minmax(0,1fr))]"
      : daysCount === 3
      ? "grid-cols-[64px_repeat(3,minmax(0,1fr))]"
      : "grid-cols-[64px_minmax(0,1fr)]";

  return (
    <div
      onMouseUp={handleMouseUp}
      className="flex-1 rounded-2xl border border-[#262626] bg-[#121212] overflow-hidden flex flex-col min-h-0 select-none"
    >
      <div className={cn("grid border-b border-[#242424] bg-[#141414] sticky top-0 z-20", gridTemplateClass)}>
        <div className="p-3 border-r border-[#242424]" />

        {days.map((d, i) => {
          const isToday = toLocalDateString(d) === todayKey;
          const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
          const dayNum = d.getDate();

          return (
            <div
              key={i}
              className={cn(
                "p-2.5 text-center flex flex-col items-center justify-center gap-1 border-r border-[#242424] last:border-r-0 select-none",
                isToday && "bg-white/[0.02]"
              )}
            >
              <span className="text-xs font-semibold text-neutral-400">
                {weekday}
              </span>
              {isToday ? (
                <span className="w-6 h-6 rounded-full bg-[#007AFF] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                  {dayNum}
                </span>
              ) : (
                <span className="text-sm font-bold text-white tracking-tight">
                  {dayNum}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* All-Day Items Row Tray */}
      <div className={cn("grid border-b border-[#242424] bg-[#141414]/70 min-h-[36px]", gridTemplateClass)}>
        <div className="p-2 border-r border-[#242424] flex items-center justify-end pr-2.5 text-[10px] font-bold text-neutral-500 uppercase">
          All-Day
        </div>

        {days.map((d, i) => {
          const { allDayItems } = getDayItems(d);

          return (
            <div
              key={i}
              className="p-1 space-y-1 border-r border-[#242424] last:border-r-0 min-h-[32px]"
            >
              {allDayItems.map((ev) => {
                const style = getCategoryStyle(ev.colorTheme || ev.tag);
                const isTask = ev.type === "task";

                return (
                  <div
                    key={ev.id}
                    onClick={() => onSelectEvent(ev)}
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[11px] font-semibold border flex items-center gap-1.5 truncate cursor-pointer transition-all shadow-xs",
                      style.bg,
                      style.border,
                      style.text
                    )}
                  >
                    {isTask ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTask(ev.id);
                        }}
                        className={cn(
                          "w-3.5 h-3.5 rounded-[3px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                          ev.completed
                            ? "bg-white/20 border-white/40 text-white"
                            : "border-white/40 hover:border-white bg-transparent"
                        )}
                      >
                        {ev.completed && <Check className="w-2 h-2 stroke-[3]" />}
                      </button>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                    )}

                    <span className={cn("truncate", ev.completed && "line-through opacity-75")}>
                      {ev.title}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Hourly Timeline Grid */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative">
        <div className={cn("grid min-h-full", gridTemplateClass)}>
          <div className="border-r border-[#242424] bg-[#141414] text-right pr-2.5 pt-1 select-none">
            {hours.map((h) => (
              <div
                key={h}
                style={{ height: `${slotHeight}px` }}
                className="text-[11px] font-mono font-medium text-neutral-500 flex items-start justify-end"
              >
                <span>{format12Hour(h)}</span>
              </div>
            ))}
          </div>

          {days.map((d, dIdx) => {
            const { timedItems } = getDayItems(d);
            const positioned = layoutDayEvents(timedItems, slotHeight);
            const isToday = toLocalDateString(d) === todayKey;

            return (
              <div
                key={dIdx}
                className={cn(
                  "relative divide-y divide-[#202020] border-r border-[#242424] last:border-r-0",
                  isToday && "bg-white/[0.01]"
                )}
                style={{ height: `${24 * slotHeight}px` }}
              >
                {hours.map((h) => (
                  <div
                    key={h}
                    style={{ height: `${slotHeight}px` }}
                    onMouseDown={() => handleMouseDown(d, h)}
                    onMouseEnter={() => handleMouseEnter(h)}
                    className="hover:bg-white/[0.02] transition-colors cursor-pointer relative group/slot"
                  />
                ))}

                {dragState &&
                  dragState.isDragging &&
                  toLocalDateString(dragState.date) === toLocalDateString(d) && (
                    <div
                      className="absolute left-1 right-1 rounded-xl bg-[#007AFF]/30 border-2 border-[#007AFF] z-30 pointer-events-none transition-all flex items-center justify-center text-xs font-bold text-white font-mono"
                      style={{
                        top: `${Math.min(dragState.startHour, dragState.currentHour) * slotHeight}px`,
                        height: `${Math.abs(dragState.currentHour - dragState.startHour) * slotHeight}px`,
                      }}
                    >
                      {format12Hour(Math.min(dragState.startHour, dragState.currentHour))} - {format12Hour(Math.max(dragState.startHour, dragState.currentHour))}
                    </div>
                  )}

                {positioned.map(({ event: ev, topPx, heightPx, colIndex, totalCols }) => {
                  const style = getCategoryStyle(ev.colorTheme || ev.tag);
                  const isTask = ev.type === "task";
                  const isCompleted = ev.completed;
                  const timeRangeLabel =
                    ev.startTime && ev.endTime
                      ? `${formatDisplayTime12h(ev.startTime)} - ${formatDisplayTime12h(ev.endTime)}`
                      : formatDisplayTime12h(ev.startTime || ev.dueTime) || "Scheduled";

                  const IconComp = (ev.iconName && ALL_EVENT_ICONS[ev.iconName]) || Briefcase;

                  const colWidthPercent = 100 / totalCols;
                  const leftPercent = colIndex * colWidthPercent;

                  return (
                    <div
                      key={ev.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(ev);
                      }}
                      style={{
                        top: `${topPx}px`,
                        height: `${heightPx}px`,
                        left: `calc(${leftPercent}% + 2px)`,
                        width: `calc(${colWidthPercent}% - 4px)`,
                      }}
                      className={cn(
                        "absolute rounded-xl p-2.5 border flex flex-col justify-between transition-all z-20 cursor-pointer shadow-lg overflow-hidden",
                        style.bg,
                        style.border,
                        style.text,
                        isCompleted && "opacity-60"
                      )}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isTask ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleTask(ev.id);
                              }}
                              className={cn(
                                "w-4 h-4 rounded-[3px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                                isCompleted
                                  ? "bg-white/20 border-white/40 text-white"
                                  : "border-white/40 hover:border-white bg-transparent"
                              )}
                            >
                              {isCompleted && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </button>
                          ) : (
                            <div className="w-4.5 h-4.5 rounded-md flex items-center justify-center bg-black/20 border border-white/10 shrink-0">
                              <IconComp className="w-3 h-3 text-white" />
                            </div>
                          )}

                          <h4
                            className={cn(
                              "text-xs font-bold text-white tracking-tight truncate flex-1",
                              isCompleted && "line-through opacity-75"
                            )}
                          >
                            {ev.title}
                          </h4>
                        </div>

                        <p className="text-[10px] font-mono opacity-80 pl-0.5">
                          {timeRangeLabel}
                        </p>
                      </div>

                      {ev.location && heightPx > 45 && (
                        <p className="text-[10px] truncate opacity-80 flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{ev.location}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Day View Component                                                      */
/* -------------------------------------------------------------------------- */

export function DayTimelineView({
  date,
  events,
  onSelectSlot,
  onSelectRange,
  onSelectEvent,
  onToggleTask,
}: {
  date: Date;
  events: CalendarEventItem[];
  onSelectSlot?: (date: Date, hour?: number) => void;
  onSelectRange?: (date: Date, startHour: number, endHour: number) => void;
  onSelectEvent: (item: CalendarEventItem) => void;
  onToggleTask: (taskId: string) => void;
}) {
  return (
    <WeekViewGrid
      startDate={date}
      daysCount={1}
      events={events}
      onSelectSlot={onSelectSlot}
      onSelectRange={onSelectRange}
      onSelectEvent={onSelectEvent}
      onToggleTask={onToggleTask}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Agenda View Component                                                   */
/* -------------------------------------------------------------------------- */

export function AgendaView({
  events,
  onSelectEvent,
  onToggleTask,
}: {
  events: CalendarEventItem[];
  onSelectEvent: (item: CalendarEventItem) => void;
  onToggleTask: (taskId: string) => void;
}) {
  const grouped = useMemo(() => {
    const map = new Map<string, { date: Date; items: CalendarEventItem[] }>();
    const sorted = [...events].sort((a, b) => a.date - b.date);

    for (const ev of sorted) {
      const d = new Date(ev.date);
      const key = toLocalDateString(d);
      if (!map.has(key)) {
        map.set(key, { date: d, items: [] });
      }
      map.get(key)!.items.push(ev);
    }

    return Array.from(map.values());
  }, [events]);

  const todayKey = toLocalDateString(new Date());

  if (grouped.length === 0) {
    return (
      <div className="flex-1 rounded-2xl border border-[#262626] bg-[#121212] flex items-center justify-center p-8 text-neutral-500 text-sm">
        No scheduled agenda items in range
      </div>
    );
  }

  return (
    <div className="flex-1 rounded-2xl border border-[#262626] bg-[#121212] overflow-y-auto custom-scrollbar p-6 space-y-8 select-none">
      {grouped.map((group, gIdx) => {
        const isToday = toLocalDateString(group.date) === todayKey;
        const dayNum = group.date.getDate();
        const weekday = group.date.toLocaleDateString("en-US", { weekday: "short" });

        return (
          <div key={gIdx} className="space-y-4">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "text-lg font-bold",
                  isToday ? "text-[#007AFF]" : "text-white"
                )}
              >
                {dayNum}
              </span>
              <span className="text-sm font-semibold text-neutral-400">
                {weekday}
              </span>
            </div>

            <div className="space-y-3 pl-2 border-l border-[#262626] ml-2.5">
              {group.items.map((ev) => {
                const style = getCategoryStyle(ev.colorTheme || ev.tag);
                const isTask = ev.type === "task";
                const timeLabel =
                  ev.startTime && ev.endTime
                    ? `${formatDisplayTime12h(ev.startTime)} - ${formatDisplayTime12h(ev.endTime)}`
                    : formatDisplayTime12h(ev.startTime || ev.dueTime) || "All-Day";

                const IconComp = (ev.iconName && ALL_EVENT_ICONS[ev.iconName]) || Briefcase;

                return (
                  <div
                    key={ev.id}
                    onClick={() => onSelectEvent(ev)}
                    className="flex items-center gap-4 group/item cursor-pointer"
                  >
                    <div className="w-14 shrink-0 text-xs font-mono text-neutral-500 group-hover/item:text-white transition-colors">
                      {formatDisplayTime12h(ev.startTime || ev.dueTime) || "Anytime"}
                    </div>

                    <div
                      className="w-2.5 h-2.5 rounded-full border shrink-0 -ml-5.5 bg-[#121212]"
                      style={{ borderColor: style.dot }}
                    />

                    <div
                      className={cn(
                        "flex-1 p-3 rounded-xl border flex items-center justify-between gap-4 transition-all shadow-md",
                        style.bg,
                        style.border,
                        style.text
                      )}
                    >
                      <div className="flex items-center gap-3 truncate">
                        {isTask ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleTask(ev.id);
                            }}
                            className={cn(
                              "w-4 h-4 rounded-[4px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                              ev.completed
                                ? "bg-white/20 border-white/40 text-white"
                                : "border-white/40 hover:border-white bg-transparent"
                            )}
                          >
                            {ev.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </button>
                        ) : (
                          <div className="w-5 h-5 rounded-md bg-black/20 border border-white/10 flex items-center justify-center shrink-0">
                            <IconComp className="w-3 h-3 text-white" />
                          </div>
                        )}

                        <div className="space-y-0.5 truncate">
                          <p className="text-[11px] font-mono opacity-80">
                            {timeLabel}
                          </p>
                          <h4
                            className={cn(
                              "text-sm font-bold text-white truncate",
                              ev.completed && "line-through opacity-75"
                            )}
                          >
                            {ev.title}
                          </h4>
                        </div>
                      </div>

                      {ev.tag && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-black/20 text-white/90">
                          #{ev.tag}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Modern Create Dialog with Local Date Defaults                           */
/* -------------------------------------------------------------------------- */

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
        setSelectedCatId(categories[0].id);
      }

      setColorHex(PALETTE_COLORS[0].hex);
      setIconKey("briefcase");
    }
  }, [isOpen, initialDate, initialStartHour, initialEndHour, initialCategory]);

  if (!isOpen) return null;

  const SelectedIcon = ALL_EVENT_ICONS[iconKey] || Briefcase;

  const handleAddBullet = () => {
    if (!newBullet.trim()) return;
    setBulletPoints((prev) => [...prev, newBullet.trim()]);
    setNewBullet("");
  };

  const handleRemoveBullet = (idx: number) => {
    setBulletPoints((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const [y, m, d] = dateStr.split("-").map(Number);
    const dateTimestamp = new Date(y, m - 1, d, 9, 0).getTime();

    if (itemType === "task") {
      onCreateTask({
        title: title.trim(),
        dueDate: dateTimestamp,
        dueTime: allDay ? undefined : startTime || undefined,
        priority,
        category: selectedCatId,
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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="w-full max-w-lg bg-[#181818] border border-[#2D2D2D] rounded-2xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between border-b border-[#282828] pb-3.5">
          <div className="flex items-center gap-1 bg-[#121212] p-1 rounded-xl border border-[#282828]">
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
              className="text-xs font-mono bg-[#121212] border border-[#2D2D2D] text-white rounded-lg px-2.5 py-1 cursor-pointer focus:border-primary focus:outline-hidden"
            />
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#252525] cursor-pointer"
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
                <div className="absolute left-0 top-full mt-2 p-3 bg-[#1C1C1C] border border-[#2D2D2D] rounded-2xl shadow-2xl z-50 grid grid-cols-6 gap-2 w-72 max-h-60 overflow-y-auto custom-scrollbar">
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
                            : "hover:bg-[#252525] text-white hover:text-white"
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
                className="text-xs sm:text-sm h-10 rounded-xl bg-[#121212] border-[#2E2E2E] text-white flex-1"
              />
            </div>
          </div>

          {/* Time Range Selector */}
          <div className="p-3.5 rounded-xl bg-[#131313] border border-[#262626] space-y-3">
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
                  className="rounded border-[#333333]"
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
                    className="text-xs h-9 rounded-lg font-mono bg-[#1A1A1A] border-[#2A2A2A] text-white"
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
                      className="text-xs h-9 rounded-lg font-mono bg-[#1A1A1A] border-[#2A2A2A] text-white"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Category
            </label>
            <select
              value={selectedCatId}
              onChange={(e) => setSelectedCatId(e.target.value)}
              className="w-full h-9 rounded-xl bg-[#121212] border border-[#2E2E2E] px-3 text-xs text-white cursor-pointer focus:border-primary focus:outline-hidden"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#181818] text-white">
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* 12 Circular Color Swatches */}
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
                  className="text-xs h-9 rounded-xl bg-[#121212] border-[#2E2E2E] text-white"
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
                  className="text-xs h-9 rounded-xl bg-[#121212] border-[#2E2E2E] text-white"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#262626]">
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

/* -------------------------------------------------------------------------- */
/* 8. Fully Editable Right Slide-Over Drawer for Tasks & Events               */
/* -------------------------------------------------------------------------- */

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
      onUpdateTask?.(item.id, {
        title,
        notes: subtitle,
        dueDate: dateTimestamp,
        dueTime: startTime || undefined,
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

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-[#161616] border-l border-[#282828] shadow-2xl flex flex-col animate-in slide-in-from-right duration-200 select-none">
      <div className="h-14 border-b border-[#242424] px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#222222] border border-[#333333] text-white flex items-center justify-center">
            <IconComp className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            {isTask ? "Edit Task" : "Edit Event"}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#222222] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
        {/* Title Input */}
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
              className="text-sm font-bold bg-[#121212] border-[#2A2A2A] text-white rounded-xl h-9.5 flex-1"
            />
          </div>
        </div>

        {/* Date & Time Picker */}
        <div className="p-3.5 rounded-xl bg-[#121212] border border-[#262626] space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              Date
            </label>
            <input
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full text-xs font-mono bg-[#1A1A1A] border border-[#2D2D2D] text-white rounded-lg px-2.5 py-1.5 cursor-pointer"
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
                className="text-xs h-8.5 rounded-lg font-mono bg-[#1A1A1A] border-[#2A2A2A] text-white"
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
                  className="text-xs h-8.5 rounded-lg font-mono bg-[#1A1A1A] border-[#2A2A2A] text-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* Location for Events */}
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
              className="text-xs h-9 rounded-xl bg-[#121212] border-[#2A2A2A] text-white"
            />
          </div>
        )}

        {/* Description / Notes */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Notes / Description
          </label>
          <textarea
            rows={3}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Add notes or details..."
            className="w-full text-xs bg-[#121212] border border-[#2A2A2A] text-white rounded-xl p-2.5 resize-none focus:outline-hidden focus:border-primary"
          />
        </div>

        {/* Agenda / Checklist Bullet Points */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Agenda / Sub-items
          </label>
          {bulletPoints.length > 0 && (
            <ul className="space-y-1.5">
              {bulletPoints.map((bp, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 text-xs text-neutral-200 bg-[#121212] px-2.5 py-1.5 rounded-lg border border-[#242424]"
                >
                  <span className="truncate">{bp}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveBullet(idx)}
                    className="text-neutral-500 hover:text-rose-400 p-0.5 cursor-pointer"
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
              className="text-xs h-8 rounded-lg bg-[#121212] border-[#2A2A2A] text-white"
            />
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={handleAddBullet}
              className="h-8 rounded-lg px-2.5 bg-[#222222] border-[#333333] text-white cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Category Color Palette */}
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

      <div className="p-4 border-t border-[#242424] flex items-center justify-between shrink-0 bg-[#141414]">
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

// Backwards-compatible aliases
export const CalendarNavBar = CalendarHeaderBar;
export const EventInspectorModal = UnifiedItemDetailDrawer;

export function DayTimelineSlots() {
  return null;
}