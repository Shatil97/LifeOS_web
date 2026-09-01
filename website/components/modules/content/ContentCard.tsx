"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Calendar,
  Clock,
  Trash2,
  Copy,
  Check,
} from "lucide-react";
import { ContentItemData, ContentStatus, STATUS_DETAILS } from "./types";
import { PlatformBadge, getPlatformConfig } from "./PlatformHelpers";

export function ContentCard({
  item,
  onEdit,
  onDelete,
  onStatusChange,
  onQuickSchedule,
}: {
  item: ContentItemData;
  onEdit?: (item: ContentItemData) => void;
  onDelete?: (item: ContentItemData) => void;
  onStatusChange?: (item: ContentItemData, newStatus: ContentStatus) => void;
  onQuickSchedule?: (item: ContentItemData) => void;
}) {
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const statusDetails = STATUS_DETAILS[item.status];
  const platformKey = item.account?.platform || "twitter";

  const handleCopyBody = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!item.body) return;
    try {
      await navigator.clipboard.writeText(item.body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div
      onClick={() => onEdit?.(item)}
      className="p-3.5 rounded-xl border border-border bg-[#1B1B1B] hover:bg-[#202020] hover:border-[#353535] transition-all cursor-pointer group relative space-y-3 shadow-xs"
    >
      {/* Top row: Platform & Quick Menu */}
      <div className="flex items-center justify-between gap-2">
        <PlatformBadge platform={platformKey} handle={item.account?.handle} />

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {item.body && (
            <button
              onClick={handleCopyBody}
              className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] transition-colors"
              title="Copy caption"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item);
              }}
              className="p-1 rounded-md text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Title */}
      <div>
        <h4 className="text-xs font-bold text-neutral-100 line-clamp-2 group-hover:text-white transition-colors">
          {item.title}
        </h4>
        {item.body && (
          <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1 leading-relaxed font-sans">
            {item.body}
          </p>
        )}
      </div>

      {/* Footer Info: Scheduled Tag & Status Indicator */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border text-[11px]">
        {item.scheduledAt ? (
          <div
            onClick={(e) => {
              e.stopPropagation();
              onQuickSchedule?.(item);
            }}
            className="flex items-center gap-1 text-emerald-400 font-mono text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 hover:bg-emerald-500/20"
          >
            <Calendar className="w-3 h-3" />
            <span>
              {new Date(item.scheduledAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
              ,{" "}
              {new Date(item.scheduledAt).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickSchedule?.(item);
            }}
            className="flex items-center gap-1 text-muted-foreground hover:text-neutral-300 text-[10px] font-mono hover:bg-[var(--card-elevated)] px-1.5 py-0.5 rounded transition-colors"
          >
            <Clock className="w-3 h-3" />
            <span>Unscheduled</span>
          </button>
        )}

        {/* Status Stage Switcher */}
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowStatusMenu(!showStatusMenu);
            }}
            className={cn(
              "flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border transition-colors"
            )}
            style={{
              backgroundColor: statusDetails.bgLight,
              borderColor: statusDetails.borderColor,
              color: statusDetails.color,
            }}
          >
            <span>{statusDetails.label}</span>
          </button>

          {showStatusMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 bottom-full mb-1 z-30 w-32 bg-[var(--card-elevated)] border border-border rounded-xl p-1 shadow-xl space-y-0.5"
            >
              {(
                ["idea", "drafting", "scheduled", "posted"] as ContentStatus[]
              ).map((st) => {
                const sDet = STATUS_DETAILS[st];
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onStatusChange?.(item, st);
                      setShowStatusMenu(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-mono transition-colors text-left",
                      st === item.status
                        ? "bg-primary/20 text-primary font-bold"
                        : "text-neutral-300 hover:bg-[var(--card-elevated)] hover:text-white"
                    )}
                  >
                    <span>{sDet.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
