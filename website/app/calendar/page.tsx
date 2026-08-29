"use client";

import React, { useState } from "react";
import { Sidebar, TopBar, SectionHeader } from "@/components/shared/layout";
import { HeatmapGrid } from "@/components/shared/calendar-kanban";
import {
  CalendarNavBar,
  DayTimelineSlots,
} from "@/components/modules/calendar-components";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function CalendarPage() {
  const [currentDateRange, setCurrentDateRange] = useState("August 2026");

  // Query unified range from Convex
  const now = Date.now();
  const unifiedData = useQuery(api.calendar.getUnifiedRange, {
    startDate: now - 30 * 24 * 60 * 60 * 1000,
    endDate: now + 30 * 24 * 60 * 60 * 1000,
  });

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Pre-built Primary Sidebar */}
      <Sidebar activeRoute="/calendar" />

      {/* Main Calendar View Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Pre-built TopBar */}
        <TopBar
          title="Calendar View"
          breadcrumbs={[
            { label: "Life OS", href: "/" },
            { label: "Calendar", href: "/calendar" },
          ]}
        />

        {/* Scrollable Calendar Body */}
        <main className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6 max-w-7xl w-full mx-auto">
          {/* Pre-built Calendar Navigation Bar */}
          <CalendarNavBar
            dateRange={currentDateRange}
            onToday={() => setCurrentDateRange("Today")}
          />

          {/* Pre-built Activity Heatmap Grid */}
          <HeatmapGrid />

          {/* Pre-built Day & Schedule Timeline View */}
          <DayTimelineSlots />
        </main>
      </div>
    </div>
  );
}
