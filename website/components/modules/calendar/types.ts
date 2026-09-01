import React from "react";
import {
  Briefcase,
  Users,
  Sun,
  GraduationCap,
  Target,
  Sparkles,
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
  Flame,
  Folder,
  ListTodo,
  MapPin,
  Tag as TagIcon,
  Flag,
  BookOpen,
  Car,
  FileText,
  Layers,
  Smile,
  Calendar as CalendarIcon,
} from "lucide-react";

export type CalendarViewType = "month" | "week" | "3day" | "day" | "agenda";
export type CalendarModuleType =
  | "task"
  | "event"
  | "habit"
  | "exam"
  | "milestone"
  | "content";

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

export function toLocalDateString(d: Date | number): string {
  const date = typeof d === "number" ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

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

export const ALL_EVENT_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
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

export function getCategoryStyle(colorHexOrName?: string) {
  const c = colorHexOrName?.toLowerCase() || "";
  if (c === "teal" || c.includes("345b63") || c.includes("3a5f65")) {
    return {
      bg: "bg-[#163840]/90 hover:bg-[#1C434D]",
      border: "border-[#2D616C]",
      text: "text-[#D2EFF3]",
      dot: "#345B63",
    };
  }
  if (
    c === "blue" ||
    c.includes("1e3a8a") ||
    c.includes("2d4571") ||
    c.includes("sky")
  ) {
    return {
      bg: "bg-[#1E293B]/90 hover:bg-[#283548]",
      border: "border-[#3B5B96]",
      text: "text-[#D8E6FF]",
      dot: "#2563EB",
    };
  }
  if (c === "royal" || c.includes("1d4ed8") || c.includes("007aff")) {
    return {
      bg: "bg-[#1E3A8A]/90 hover:bg-[#1E40AF]",
      border: "border-[#3B82F6]",
      text: "text-[#DBEAFE]",
      dot: "#2563EB",
    };
  }
  if (c === "olive" || c.includes("6b6b38") || c.includes("amber")) {
    return {
      bg: "bg-[#423C1E]/90 hover:bg-[#4E4624]",
      border: "border-[#7E743A]",
      text: "text-[#F3F4D3]",
      dot: "#6B6B38",
    };
  }
  if (c === "rose" || c.includes("831843") || c.includes("6d3d52")) {
    return {
      bg: "bg-[#4A152E]/90 hover:bg-[#5C1B3A]",
      border: "border-[#831843]",
      text: "text-[#FCE7F3]",
      dot: "#BE185D",
    };
  }
  if (
    c === "orange" ||
    c.includes("c25e00") ||
    c.includes("ff7a00") ||
    c.includes("7c2d12")
  ) {
    return {
      bg: "bg-[#4E2415]/90 hover:bg-[#602D1A]",
      border: "border-[#9A3412]",
      text: "text-[#FFEDD5]",
      dot: "#EA580C",
    };
  }
  if (
    c === "lavender" ||
    c.includes("581c87") ||
    c.includes("53436b") ||
    c.includes("purple")
  ) {
    return {
      bg: "bg-[#3B1754]/90 hover:bg-[#4A1E69]",
      border: "border-[#6B21A8]",
      text: "text-[#F3E8FF]",
      dot: "#9333EA",
    };
  }
  if (
    c === "emerald" ||
    c.includes("065f46") ||
    c.includes("2b5743") ||
    c.includes("green")
  ) {
    return {
      bg: "bg-[#064E3B]/90 hover:bg-[#065F46]",
      border: "border-[#059669]",
      text: "text-[#D1FAE5]",
      dot: "#10B981",
    };
  }
  if (c === "coral" || c.includes("6b3434") || c.includes("f43f5e")) {
    return {
      bg: "bg-[#4C1D24]/90 hover:bg-[#5E242C]",
      border: "border-[#881337]",
      text: "text-[#FFE4E6]",
      dot: "#F43F5E",
    };
  }
  if (c === "plum" || c.includes("4c1d95")) {
    return {
      bg: "bg-[#2E1065]/90 hover:bg-[#3B147F]",
      border: "border-[#581C87]",
      text: "text-[#EDE9FE]",
      dot: "#7C3AED",
    };
  }
  return {
    bg: "bg-[#1E1E1E] hover:bg-[#252525]",
    border: "border-[#333333]",
    text: "text-neutral-200",
    dot: "#525252",
  };
}

export function format12Hour(hour24: number): string {
  if (hour24 === 0) return "12 AM";
  if (hour24 === 12) return "12 PM";
  if (hour24 > 12) return `${hour24 - 12} PM`;
  return `${hour24} AM`;
}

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

  const parsed: PositionedEvent[] = events
    .map((ev) => {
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
    })
    .sort(
      (a, b) =>
        a.startDec - b.startDec ||
        b.endDec - b.startDec - (a.endDec - a.startDec)
    );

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
