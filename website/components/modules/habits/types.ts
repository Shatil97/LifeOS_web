import { Clock, Sunrise, Sun, Sunset, Flame } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export const HABIT_COLORS = [
  { label: "Emerald", hex: "#10B981" },
  { label: "Teal", hex: "#14B8A6" },
  { label: "Cyan", hex: "#06B6D4" },
  { label: "Sky Blue", hex: "#0EA5E9" },
  { label: "Indigo", hex: "#6366F1" },
  { label: "Violet", hex: "#8B5CF6" },
  { label: "Purple", hex: "#A855F7" },
  { label: "Rose", hex: "#F43F5E" },
  { label: "Coral", hex: "#FF6464" },
  { label: "Orange", hex: "#FF9E43" },
  { label: "Amber", hex: "#F59E0B" },
  { label: "Lime", hex: "#84CC16" },
];

export const TIME_OF_DAY_CONFIG = {
  anytime: { label: "Anytime", icon: Clock, color: "text-neutral-400" },
  morning: { label: "Morning", icon: Sunrise, color: "text-amber-400" },
  afternoon: { label: "Afternoon", icon: Sun, color: "text-orange-400" },
  evening: { label: "Evening", icon: Sunset, color: "text-indigo-400" },
};

export const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type TimeOfDay = "anytime" | "morning" | "afternoon" | "evening";

export interface HabitItemData {
  _id: Id<"habits">;
  _creationTime: number;
  userId: Id<"users">;
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  timeOfDay?: TimeOfDay;
  targetDays?: number[];
  archived?: boolean;
  streak?: number;
  longestStreak?: number;
  completedToday?: boolean;
  totalLogs?: number;
  rate7d?: number;
  rate30d?: number;
}
