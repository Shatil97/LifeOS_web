"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Edit2, Trash2 } from "lucide-react";
import { SocialAccountItem } from "./types";
import { getPlatformConfig, PlatformIcon } from "./PlatformHelpers";

export function SocialAccountCard({
  account,
  onEdit,
  onDelete,
  isSelected,
  onSelect,
}: {
  account: SocialAccountItem;
  onEdit?: (account: SocialAccountItem) => void;
  onDelete?: (account: SocialAccountItem) => void;
  isSelected?: boolean;
  onSelect?: (account: SocialAccountItem) => void;
}) {
  const config = getPlatformConfig(account.platform);

  return (
    <div
      onClick={() => onSelect?.(account)}
      className={cn(
        "p-4 rounded-xl border transition-all cursor-pointer group relative overflow-hidden bg-[#191919]",
        isSelected
          ? "border-primary bg-primary/5 shadow-md shadow-primary/5 ring-1 ring-primary/40"
          : "border-border hover:border-[var(--border-hover)] hover:bg-[var(--card-elevated)]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: config.bgLight,
              borderColor: config.borderColor,
              color: config.color,
            }}
          >
            <PlatformIcon platform={account.platform} className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-bold text-neutral-100 truncate">
                {config.name}
              </h4>
              {account.purpose && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-neutral-300 border border-[var(--border-hover)] truncate">
                  {account.purpose}
                </span>
              )}
            </div>
            <p className="text-xs font-mono text-primary font-medium truncate mt-0.5">
              {account.handle}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(account);
              }}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] transition-colors"
              title="Edit account"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(account);
              }}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete account"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-border text-center">
        <div>
          <div className="text-xs font-mono font-bold text-amber-400">
            {account.ideasCount ?? 0}
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
            Ideas
          </div>
        </div>
        <div>
          <div className="text-xs font-mono font-bold text-sky-400">
            {account.draftsCount ?? 0}
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
            Drafts
          </div>
        </div>
        <div>
          <div className="text-xs font-mono font-bold text-emerald-400">
            {account.scheduledCount ?? 0}
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
            Sched.
          </div>
        </div>
        <div>
          <div className="text-xs font-mono font-bold text-purple-400">
            {account.postedCount ?? 0}
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">
            Posted
          </div>
        </div>
      </div>
    </div>
  );
}
