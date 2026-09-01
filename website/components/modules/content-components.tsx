"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Doc, Id } from "@/convex/_generated/dataModel";
import {
  Share2,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  Plus,
  Copy,
  Check,
  Hash,
  AlertCircle,
  ExternalLink,
  Sparkles,
  ArrowRight,
  MoreVertical,
  X,
  FileText,
  Send,
  Lightbulb,
  PenTool,
  CalendarCheck,
  CheckCircle2,
  Layers,
  AtSign,
  Video,
  BookOpen,
  Globe,
  Tag,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export type ContentStatus = "idea" | "drafting" | "scheduled" | "posted";

export interface SocialAccountItem {
  _id: Id<"socialAccounts">;
  _creationTime: number;
  userId: Id<"users">;
  platform: string;
  handle: string;
  purpose?: string;
  totalItems?: number;
  ideasCount?: number;
  draftsCount?: number;
  scheduledCount?: number;
  postedCount?: number;
}

export interface ContentItemData {
  _id: Id<"contentItems">;
  _creationTime: number;
  userId: Id<"users">;
  accountId: Id<"socialAccounts">;
  title: string;
  status: ContentStatus;
  scheduledAt?: number;
  body?: string;
  account?: {
    _id: Id<"socialAccounts">;
    platform: string;
    handle: string;
    purpose?: string;
  } | null;
}

export interface ContentStatsData {
  totalItems: number;
  ideas: number;
  drafting: number;
  scheduled: number;
  posted: number;
  scheduledThisWeek: number;
  totalAccounts: number;
}

// ============================================================================
// Platform Configurations & Helpers
// ============================================================================

export interface PlatformConfig {
  id: string;
  name: string;
  charLimit: number;
  color: string;
  bgLight: string;
  borderColor: string;
  icon: string;
}

export const PLATFORMS: Record<string, PlatformConfig> = {
  twitter: {
    id: "twitter",
    name: "X / Twitter",
    charLimit: 280,
    color: "#1DA1F2",
    bgLight: "rgba(29, 161, 242, 0.12)",
    borderColor: "rgba(29, 161, 242, 0.3)",
    icon: "twitter",
  },
  x: {
    id: "x",
    name: "X (Twitter)",
    charLimit: 280,
    color: "#E5E5E5",
    bgLight: "rgba(255, 255, 255, 0.08)",
    borderColor: "rgba(255, 255, 255, 0.2)",
    icon: "twitter",
  },
  linkedin: {
    id: "linkedin",
    name: "LinkedIn",
    charLimit: 3000,
    color: "#0A66C2",
    bgLight: "rgba(10, 102, 194, 0.12)",
    borderColor: "rgba(10, 102, 194, 0.3)",
    icon: "linkedin",
  },
  youtube: {
    id: "youtube",
    name: "YouTube",
    charLimit: 5000,
    color: "#FF0000",
    bgLight: "rgba(255, 0, 0, 0.12)",
    borderColor: "rgba(255, 0, 0, 0.3)",
    icon: "youtube",
  },
  instagram: {
    id: "instagram",
    name: "Instagram",
    charLimit: 2200,
    color: "#E1306C",
    bgLight: "rgba(225, 48, 108, 0.12)",
    borderColor: "rgba(225, 48, 108, 0.3)",
    icon: "instagram",
  },
  github: {
    id: "github",
    name: "GitHub",
    charLimit: 65536,
    color: "#F0F6FC",
    bgLight: "rgba(240, 246, 252, 0.1)",
    borderColor: "rgba(240, 246, 252, 0.25)",
    icon: "github",
  },
  threads: {
    id: "threads",
    name: "Threads",
    charLimit: 500,
    color: "#A3A3A3",
    bgLight: "rgba(163, 163, 163, 0.12)",
    borderColor: "rgba(163, 163, 163, 0.3)",
    icon: "threads",
  },
  tiktok: {
    id: "tiktok",
    name: "TikTok",
    charLimit: 2200,
    color: "#00F2FE",
    bgLight: "rgba(0, 242, 254, 0.12)",
    borderColor: "rgba(0, 242, 254, 0.3)",
    icon: "tiktok",
  },
  substack: {
    id: "substack",
    name: "Substack",
    charLimit: 50000,
    color: "#FF6719",
    bgLight: "rgba(255, 103, 25, 0.12)",
    borderColor: "rgba(255, 103, 25, 0.3)",
    icon: "substack",
  },
};

export function getPlatformConfig(platformKey: string): PlatformConfig {
  const normalized = platformKey.toLowerCase().trim();
  return (
    PLATFORMS[normalized] || {
      id: normalized,
      name: platformKey.charAt(0).toUpperCase() + platformKey.slice(1),
      charLimit: 280,
      color: "#38BDF8",
      bgLight: "rgba(56, 189, 248, 0.12)",
      borderColor: "rgba(56, 189, 248, 0.3)",
      icon: "globe",
    }
  );
}

export function PlatformIcon({
  platform,
  className = "w-4 h-4",
}: {
  platform: string;
  className?: string;
}) {
  const norm = platform.toLowerCase().trim();
  if (norm === "twitter" || norm === "x") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (norm === "linkedin") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.46 1.46 0 0 0 1.46-1.46 1.46 1.46 0 0 0-1.46-1.46 1.46 1.46 0 0 0-1.46 1.46 1.46 1.46 0 0 0 1.46 1.46m1.39 9.74v-8.37H5.07v8.37h2.78z" />
      </svg>
    );
  }
  if (norm === "youtube") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    );
  }
  if (norm === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }
  if (norm === "github") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
      </svg>
    );
  }
  if (norm === "threads") {
    return <AtSign className={className} />;
  }
  if (norm === "tiktok") {
    return <Video className={className} />;
  }
  if (norm === "substack") {
    return <BookOpen className={className} />;
  }
  return <Globe className={className} />;
}

export function PlatformBadge({
  platform,
  handle,
  className,
}: {
  platform: string;
  handle?: string;
  className?: string;
}) {
  const config = getPlatformConfig(platform);
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-mono font-medium border",
        className
      )}
      style={{
        backgroundColor: config.bgLight,
        color: config.color,
        borderColor: config.borderColor,
      }}
    >
      <PlatformIcon platform={platform} className="w-3 h-3 shrink-0" />
      <span>{config.name}</span>
      {handle && (
        <span className="opacity-75 text-[10px] truncate max-w-[100px]">
          {handle}
        </span>
      )}
    </div>
  );
}

// ============================================================================
// Status Stepper & Badges
// ============================================================================

export const STATUS_DETAILS: Record<
  ContentStatus,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    textColor: string;
    bgColor: string;
    borderColor: string;
    description: string;
  }
> = {
  idea: {
    label: "Idea",
    icon: Lightbulb,
    color: "#F59E0B",
    textColor: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/20",
    description: "Concepts, raw angles & inspiration",
  },
  drafting: {
    label: "Drafting",
    icon: PenTool,
    color: "#38BDF8",
    textColor: "text-sky-400",
    bgColor: "bg-sky-500/10",
    borderColor: "border-sky-500/20",
    description: "Writing, refining hook & captions",
  },
  scheduled: {
    label: "Scheduled",
    icon: CalendarCheck,
    color: "#10B981",
    textColor: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
    borderColor: "border-emerald-500/20",
    description: "Queued for automatic/manual publishing",
  },
  posted: {
    label: "Posted",
    icon: CheckCircle2,
    color: "#A855F7",
    textColor: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20",
    description: "Published & active on social feed",
  },
};

export function ContentStatusStepper({
  status = "idea",
  onSelectStatus,
}: {
  status?: ContentStatus;
  onSelectStatus?: (status: ContentStatus) => void;
}) {
  const steps: ContentStatus[] = ["idea", "drafting", "scheduled", "posted"];
  const currentIdx = steps.indexOf(status);

  return (
    <div className="flex items-center gap-1 p-1 rounded-xl bg-[#141414] border border-[#242424]">
      {steps.map((step, idx) => {
        const details = STATUS_DETAILS[step];
        const Icon = details.icon;
        const isCurrent = idx === currentIdx;
        const isPassed = idx < currentIdx;

        return (
          <React.Fragment key={step}>
            {idx > 0 && (
              <div
                className={cn(
                  "h-0.5 flex-1 transition-colors",
                  isPassed ? "bg-primary/50" : "bg-[#252525]"
                )}
              />
            )}
            <button
              type="button"
              onClick={() => onSelectStatus?.(step)}
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-medium border transition-all cursor-pointer select-none",
                isCurrent
                  ? `${details.bgColor} ${details.textColor} ${details.borderColor} shadow-xs font-bold ring-1 ring-primary/30`
                  : isPassed
                  ? "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
                  : "bg-[#181818] text-neutral-500 border-[#2A2A2A] hover:text-neutral-300 hover:border-neutral-700"
              )}
            >
              <Icon className="w-3 h-3" />
              <span>{details.label}</span>
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ============================================================================
// Social Account Card
// ============================================================================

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
          : "border-[#262626] hover:border-[#383838] hover:bg-[#1E1E1E]"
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
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#252525] text-neutral-300 border border-[#333333] truncate">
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
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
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
      <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-[#252525] text-center">
        <div>
          <div className="text-xs font-mono font-bold text-amber-400">
            {account.ideasCount ?? 0}
          </div>
          <div className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5">
            Ideas
          </div>
        </div>
        <div>
          <div className="text-xs font-mono font-bold text-sky-400">
            {account.draftsCount ?? 0}
          </div>
          <div className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5">
            Drafts
          </div>
        </div>
        <div>
          <div className="text-xs font-mono font-bold text-emerald-400">
            {account.scheduledCount ?? 0}
          </div>
          <div className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5">
            Sched.
          </div>
        </div>
        <div>
          <div className="text-xs font-mono font-bold text-purple-400">
            {account.postedCount ?? 0}
          </div>
          <div className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5">
            Posted
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Caption Editor with Character Counters & Hashtags
// ============================================================================

export function ContentCaptionEditor({
  value = "",
  onChange,
  platform = "twitter",
  placeholder = "Write your caption, script draft, or thought hook here...",
}: {
  value?: string;
  onChange?: (val: string) => void;
  platform?: string;
  placeholder?: string;
}) {
  const [copied, setCopied] = useState(false);
  const config = getPlatformConfig(platform);
  const charCount = value.length;
  const limit = config.charLimit;
  const isOver = charCount > limit;
  const percentage = Math.min(100, Math.round((charCount / limit) * 100));

  // Extract hashtags
  const hashtags = (value.match(/#[a-zA-Z0-9_]+/g) || []).map((h) => h.trim());

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const handleInsertTag = (tag: string) => {
    const space = value.length > 0 && !value.endsWith(" ") ? " " : "";
    onChange?.(value + space + tag + " ");
  };

  return (
    <div className="space-y-2 rounded-xl border border-[#2B2B2B] bg-[#171717] p-3.5">
      <div className="flex items-center justify-between gap-2 border-b border-[#252525] pb-2">
        <div className="flex items-center gap-2">
          <PlatformIcon platform={platform} className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-semibold text-neutral-200">
            {config.name} Caption Draft
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Copy */}
          <Button
            type="button"
            size="xs"
            variant="ghost"
            onClick={handleCopy}
            disabled={!value}
            className="text-[11px] h-6 px-2 text-neutral-400 hover:text-white hover:bg-neutral-800 gap-1 rounded-md"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400 font-medium">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Editor textarea */}
      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        rows={5}
        className="w-full bg-transparent text-xs text-neutral-100 placeholder:text-neutral-500 resize-y focus:outline-hidden custom-scrollbar leading-relaxed font-sans"
      />

      {/* Quick Hashtag Suggestions */}
      <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[#232323]">
        <span className="text-[10px] font-mono text-neutral-500 flex items-center gap-0.5 mr-1">
          <Hash className="w-3 h-3" /> Add:
        </span>
        {["#buildinpublic", "#tech", "#dev", "#indiedev", "#lifeos", "#productivity"].map(
          (t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleInsertTag(t)}
              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#202020] text-neutral-400 hover:text-primary hover:bg-[#282828] border border-[#2D2D2D] transition-colors"
            >
              {t}
            </button>
          )
        )}
      </div>

      {/* Metrics Footer */}
      <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#232323]">
        <div className="flex items-center gap-3">
          <span className="text-neutral-400 font-mono">
            {hashtags.length} {hashtags.length === 1 ? "hashtag" : "hashtags"}
          </span>
        </div>

        {/* Char Counter with Progress Color */}
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-[#252525] rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                isOver
                  ? "bg-rose-500"
                  : percentage > 85
                  ? "bg-amber-400"
                  : "bg-primary"
              )}
              style={{ width: `${percentage}%` }}
            />
          </div>
          <span
            className={cn(
              "font-mono text-xs font-semibold",
              isOver
                ? "text-rose-400 font-bold"
                : percentage > 85
                ? "text-amber-400"
                : "text-neutral-400"
            )}
          >
            {charCount} / {limit.toLocaleString()}
            {isOver && (
              <span className="ml-1 text-[10px] text-rose-400 font-normal">
                (+{charCount - limit})
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Content Card (Kanban & List Item)
// ============================================================================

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
  const config = getPlatformConfig(platformKey);

  const charCount = item.body?.length || 0;
  const isOverLimit = charCount > config.charLimit;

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
      className="p-3.5 rounded-xl border border-[#262626] bg-[#1B1B1B] hover:bg-[#202020] hover:border-[#353535] transition-all cursor-pointer group relative space-y-3 shadow-xs"
    >
      {/* Top row: Platform & Quick Menu */}
      <div className="flex items-center justify-between gap-2">
        <PlatformBadge
          platform={platformKey}
          handle={item.account?.handle}
        />

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {item.body && (
            <button
              onClick={handleCopyBody}
              className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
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
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#262626] text-[11px]">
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
            className="flex items-center gap-1 text-neutral-500 hover:text-neutral-300 text-[10px] font-mono hover:bg-[#252525] px-1.5 py-0.5 rounded transition-colors"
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
              "flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md border transition-colors",
              statusDetails.bgColor,
              statusDetails.textColor,
              statusDetails.borderColor
            )}
          >
            <statusDetails.icon className="w-2.5 h-2.5" />
            <span>{statusDetails.label}</span>
          </button>

          {showStatusMenu && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 bottom-full mb-1 z-30 w-32 bg-[#1C1C1C] border border-[#2E2E2E] rounded-xl p-1 shadow-xl space-y-0.5"
            >
              {(["idea", "drafting", "scheduled", "posted"] as ContentStatus[]).map(
                (st) => {
                  const sDet = STATUS_DETAILS[st];
                  const SIcon = sDet.icon;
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
                          : "text-neutral-300 hover:bg-[#282828] hover:text-white"
                      )}
                    >
                      <SIcon className="w-3 h-3" />
                      <span>{sDet.label}</span>
                    </button>
                  );
                }
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Content Status Kanban Column
// ============================================================================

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
  const Icon = details.icon;

  return (
    <div className="flex flex-col bg-[#141414] border border-[#242424] rounded-2xl p-3 min-w-[280px] flex-1">
      {/* Column Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#222222] mb-3">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-6 h-6 rounded-lg flex items-center justify-center border",
              details.bgColor,
              details.borderColor,
              details.textColor
            )}
          >
            <Icon className="w-3.5 h-3.5" />
          </div>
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
            <Icon className="w-6 h-6 opacity-30" />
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

// ============================================================================
// Content Stats Header Bar
// ============================================================================

export function ContentStatsHeader({
  stats,
}: {
  stats: ContentStatsData;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {/* 1. Total Ideas */}
      <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">Ideas & Angles</span>
          <Lightbulb className="w-4 h-4 text-amber-400" />
        </div>
        <div className="text-xl font-bold font-mono text-amber-400">
          {stats.ideas}
        </div>
        <div className="text-[10px] text-neutral-500">Backlog concepts</div>
      </div>

      {/* 2. In Drafting */}
      <div className="p-3.5 rounded-xl border border-sky-500/20 bg-sky-500/5 space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">In Drafting</span>
          <PenTool className="w-4 h-4 text-sky-400" />
        </div>
        <div className="text-xl font-bold font-mono text-sky-400">
          {stats.drafting}
        </div>
        <div className="text-[10px] text-neutral-500">Scripts & captions</div>
      </div>

      {/* 3. Scheduled */}
      <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">Scheduled</span>
          <CalendarCheck className="w-4 h-4 text-emerald-400" />
        </div>
        <div className="text-xl font-bold font-mono text-emerald-400">
          {stats.scheduled}
        </div>
        <div className="text-[10px] text-neutral-500">
          {stats.scheduledThisWeek} queued this week
        </div>
      </div>

      {/* 4. Total Posted */}
      <div className="p-3.5 rounded-xl border border-purple-500/20 bg-purple-500/5 space-y-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">Total Posted</span>
          <CheckCircle2 className="w-4 h-4 text-purple-400" />
        </div>
        <div className="text-xl font-bold font-mono text-purple-400">
          {stats.posted}
        </div>
        <div className="text-[10px] text-neutral-500">Live on feed</div>
      </div>

      {/* 5. Connected Accounts */}
      <div className="p-3.5 rounded-xl border border-[#2D2D2D] bg-[#181818] space-y-1 col-span-2 sm:col-span-1">
        <div className="flex items-center justify-between text-neutral-400">
          <span className="text-xs font-semibold">Social Accounts</span>
          <Share2 className="w-4 h-4 text-primary" />
        </div>
        <div className="text-xl font-bold font-mono text-neutral-100">
          {stats.totalAccounts}
        </div>
        <div className="text-[10px] text-neutral-500">
          {stats.totalItems} total posts managed
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Account Modal (Create / Edit Social Account)
// ============================================================================

export function AccountModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    platform: string;
    handle: string;
    purpose?: string;
  }) => Promise<void>;
  initialData?: SocialAccountItem | null;
}) {
  const [platform, setPlatform] = useState("twitter");
  const [handle, setHandle] = useState("");
  const [purpose, setPurpose] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setPlatform(initialData.platform);
      setHandle(initialData.handle);
      setPurpose(initialData.purpose || "");
    } else {
      setPlatform("twitter");
      setHandle("");
      setPurpose("");
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle.trim()) return;

    try {
      setIsSubmitting(true);
      await onSave({
        platform: platform.trim(),
        handle: handle.trim(),
        purpose: purpose.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-[#181818] border border-[#2D2D2D] rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-white">
              {initialData ? "Edit Social Account" : "Connect Social Account"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Platform Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Platform <span className="text-primary">*</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {Object.values(PLATFORMS)
                .slice(0, 8)
                .map((p) => {
                  const isSel = platform.toLowerCase() === p.id.toLowerCase();
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlatform(p.id)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-center transition-all cursor-pointer",
                        isSel
                          ? "bg-primary/10 border-primary text-white shadow-xs font-bold"
                          : "bg-[#202020] border-[#303030] text-neutral-400 hover:text-white hover:border-neutral-600"
                      )}
                    >
                      <PlatformIcon platform={p.id} className="w-4 h-4" />
                      <span className="text-[10px] font-mono truncate w-full">
                        {p.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Handle */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Handle / Username <span className="text-primary">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs text-neutral-500 font-mono">
                @
              </span>
              <Input
                value={handle.replace(/^@/, "")}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="ShetuDev"
                required
                className="bg-[#202020] border-[#303030] text-white pl-7 font-mono text-xs"
              />
            </div>
          </div>

          {/* Purpose / Niche */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Account Purpose / Topic (Optional)
            </label>
            <Input
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Tech & Dev, SaaS Marketing, AI Updates"
              className="bg-[#202020] border-[#303030] text-white text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#262626]">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-neutral-400 hover:text-white text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting || !handle.trim()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold"
            >
              {isSubmitting
                ? "Saving..."
                : initialData
                ? "Update Account"
                : "Add Account"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// Content Modal (Create / Full Edit Dialog)
// ============================================================================

export function ContentModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialData,
  accounts = [],
  defaultStatus = "idea",
  defaultAccountId,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    accountId: Id<"socialAccounts">;
    title: string;
    status: ContentStatus;
    scheduledAt?: number;
    body?: string;
  }) => Promise<void>;
  onDelete?: (contentId: Id<"contentItems">) => Promise<void>;
  initialData?: ContentItemData | null;
  accounts?: SocialAccountItem[];
  defaultStatus?: ContentStatus;
  defaultAccountId?: Id<"socialAccounts">;
}) {
  const [accountId, setAccountId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<ContentStatus>("idea");
  const [body, setBody] = useState("");
  const [scheduledDateStr, setScheduledDateStr] = useState("");
  const [scheduledTimeStr, setScheduledTimeStr] = useState("10:00");
  const [isScheduledEnabled, setIsScheduledEnabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setAccountId(initialData.accountId);
      setTitle(initialData.title);
      setStatus(initialData.status);
      setBody(initialData.body || "");
      if (initialData.scheduledAt) {
        const d = new Date(initialData.scheduledAt);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        setScheduledDateStr(`${yyyy}-${mm}-${dd}`);
        setScheduledTimeStr(
          `${String(d.getHours()).padStart(2, "0")}:${String(
            d.getMinutes()
          ).padStart(2, "0")}`
        );
        setIsScheduledEnabled(true);
      } else {
        setScheduledDateStr("");
        setScheduledTimeStr("10:00");
        setIsScheduledEnabled(false);
      }
    } else {
      setAccountId(defaultAccountId || (accounts[0]?._id ?? ""));
      setTitle("");
      setStatus(defaultStatus);
      setBody("");
      setScheduledDateStr("");
      setScheduledTimeStr("10:00");
      setIsScheduledEnabled(defaultStatus === "scheduled");
    }
  }, [initialData, accounts, defaultStatus, defaultAccountId, isOpen]);

  if (!isOpen) return null;

  const selectedAccount = accounts.find((a) => a._id === accountId);
  const platform = selectedAccount?.platform || "twitter";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !accountId) return;

    let scheduledAt: number | undefined = undefined;
    if (isScheduledEnabled && scheduledDateStr) {
      const [year, month, day] = scheduledDateStr.split("-").map(Number);
      const [hour, minute] = scheduledTimeStr.split(":").map(Number);
      const d = new Date(year, month - 1, day, hour || 0, minute || 0, 0, 0);
      scheduledAt = d.getTime();
    }

    try {
      setIsSubmitting(true);
      await onSave({
        accountId: accountId as Id<"socialAccounts">,
        title: title.trim(),
        status: isScheduledEnabled && scheduledAt ? "scheduled" : status,
        scheduledAt,
        body: body.trim() || undefined,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const setQuickSchedule = (offsetDays: number, hour: number, minute = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    setScheduledDateStr(`${yyyy}-${mm}-${dd}`);
    setScheduledTimeStr(
      `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
    );
    setIsScheduledEnabled(true);
    setStatus("scheduled");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-[#181818] border border-[#2D2D2D] rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-white">
              {initialData ? "Edit Content Item" : "Create Content Piece"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Target Account & Status Stepper */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Target Account <span className="text-primary">*</span>
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full bg-[#202020] border border-[#303030] rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:border-primary"
                required
              >
                {accounts.length === 0 && (
                  <option value="">No accounts connected</option>
                )}
                {accounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {getPlatformConfig(acc.platform).name} ({acc.handle})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">
                Publishing Stage
              </label>
              <ContentStatusStepper
                status={status}
                onSelectStatus={(st) => {
                  setStatus(st);
                  if (st === "scheduled" && !isScheduledEnabled) {
                    setIsScheduledEnabled(true);
                  }
                }}
              />
            </div>
          </div>

          {/* Title / Working Hook */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Post Title / Concept Hook <span className="text-primary">*</span>
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 5 lessons from shipping LifeOS with Convex & Next.js"
              required
              className="bg-[#202020] border-[#303030] text-white text-xs font-medium"
            />
          </div>

          {/* Deep Caption / Script Editor */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Draft Caption & Body
            </label>
            <ContentCaptionEditor
              value={body}
              onChange={setBody}
              platform={platform}
            />
          </div>

          {/* Schedule Section */}
          <div className="p-3.5 rounded-xl border border-[#2B2B2B] bg-[#161616] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-neutral-200">
                  Publishing Schedule (Unified Calendar)
                </span>
              </div>
              <label className="flex items-center gap-2 text-xs font-mono text-neutral-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isScheduledEnabled}
                  onChange={(e) => {
                    setIsScheduledEnabled(e.target.checked);
                    if (e.target.checked) setStatus("scheduled");
                  }}
                  className="rounded border-[#3E3E3E] bg-[#222222] text-primary focus:ring-primary accent-primary"
                />
                Schedule Date & Time
              </label>
            </div>

            {isScheduledEnabled && (
              <div className="space-y-3 pt-2 border-t border-[#242424] animate-in fade-in">
                {/* Presets */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-mono text-neutral-500 mr-1">
                    Presets:
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuickSchedule(1, 9, 0)}
                    className="text-[10px] font-mono px-2 py-1 rounded bg-[#222222] text-neutral-300 hover:text-white hover:bg-[#2A2A2A] border border-[#303030]"
                  >
                    Tomorrow 9:00 AM
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickSchedule(1, 18, 0)}
                    className="text-[10px] font-mono px-2 py-1 rounded bg-[#222222] text-neutral-300 hover:text-white hover:bg-[#2A2A2A] border border-[#303030]"
                  >
                    Tomorrow 6:00 PM
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickSchedule(7, 10, 0)}
                    className="text-[10px] font-mono px-2 py-1 rounded bg-[#222222] text-neutral-300 hover:text-white hover:bg-[#2A2A2A] border border-[#303030]"
                  >
                    Next Week
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-neutral-400">
                      Date
                    </label>
                    <Input
                      type="date"
                      value={scheduledDateStr}
                      onChange={(e) => setScheduledDateStr(e.target.value)}
                      className="bg-[#202020] border-[#303030] text-white text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-neutral-400">
                      Time
                    </label>
                    <Input
                      type="time"
                      value={scheduledTimeStr}
                      onChange={(e) => setScheduledTimeStr(e.target.value)}
                      className="bg-[#202020] border-[#303030] text-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#262626]">
            {initialData && onDelete ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onDelete(initialData._id)}
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 text-xs gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Post
              </Button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-neutral-400 hover:text-white text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting || !title.trim() || !accountId}
                className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold"
              >
                {isSubmitting
                  ? "Saving..."
                  : initialData
                  ? "Update Post"
                  : "Create Post"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
