export * from "./types";
export * from "./CalendarSidebar";
export * from "./CalendarHeader";
export * from "./MonthViewGrid";
export * from "./WeekViewGrid";
export * from "./AgendaView";
export * from "./QuickScheduleDialog";
export * from "./UnifiedItemDetailDrawer";

// Backwards-compatible aliases
import { CalendarHeaderBar } from "./CalendarHeader";
import { UnifiedItemDetailDrawer } from "./UnifiedItemDetailDrawer";

export const CalendarNavBar = CalendarHeaderBar;
export const EventInspectorModal = UnifiedItemDetailDrawer;

export function DayTimelineSlots() {
  return null;
}
