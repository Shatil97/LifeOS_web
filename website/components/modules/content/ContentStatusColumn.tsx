"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContentItemData, ContentStatus, STATUS_DETAILS } from "./types";
import { ContentCard } from "./ContentCard";

export function ContentStatusColumn({
  status,
  items,
  onQuickAdd,
  onEditItem,
  onDeleteItem,
  onStatusChange,
  onQuickSchedule,
}: {
  status: ContentStatus;
  items: ContentItemData[];
  onQuickAdd?: (status: ContentStatus) => void;
  onEditItem?: (item: ContentItemData) => void;
  onDeleteItem?: (item: ContentItemData) => void;
  onStatusChange?: (item: ContentItemData, newStatus: ContentStatus) => void;
  onQuickSchedule?: (item: ContentItemData) => void;
}) {
  const details = STATUS_DETAILS[status];

  return (
    <div className="flex flex-col bg-[#141414] border border-[#242424] rounded-2xl p-3 min-w-[280px] flex-1">
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#222222] mb-3">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: details.color }}
          />
          <div>
            <h3 className="text-xs font-bold text-neutral-200">
              {details.label}
            </h3>
          </div>
          <span className="text-[11px] font-mono font-bold px-1.5 py-0.2 rounded-md bg-[#222222] text-neutral-400 border border-[#2E2E2E]">
            {items.length}
          </span>
        </div>

        {onQuickAdd && (
          <Button
            size="xs"
            variant="ghost"
            onClick={() => onQuickAdd(status)}
            className="h-6 w-6 p-0 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
            title={`Add ${details.label}`}
          >
            <Plus className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>

      {/* Cards List */}
      <div className="space-y-2.5 flex-1 overflow-y-auto custom-scrollbar pr-0.5 min-h-[150px]">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-6 border border-dashed border-[#242424] rounded-xl text-neutral-500 space-y-2 min-h-[120px]">
            <p className="text-xs">No {details.label.toLowerCase()} items</p>
            {onQuickAdd && (
              <button
                type="button"
                onClick={() => onQuickAdd(status)}
                className="text-[11px] font-medium text-primary hover:underline"
              >
                + Create post
              </button>
            )}
          </div>
        ) : (
          items.map((item) => (
            <ContentCard
              key={item._id}
              item={item}
              onEdit={onEditItem}
              onDelete={onDeleteItem}
              onStatusChange={onStatusChange}
              onQuickSchedule={onQuickSchedule}
            />
          ))
        )}
      </div>
    </div>
  );
}
