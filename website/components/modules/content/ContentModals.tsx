"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Share2,
  Calendar,
  Sparkles,
  Trash2,
  X,
  Copy,
  Check,
  Hash,
  Lightbulb,
  PenTool,
  CalendarCheck,
  CheckCircle2,
} from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import {
  ContentItemData,
  ContentStatus,
  SocialAccountItem,
  PLATFORMS,
} from "./types";
import { getPlatformConfig, PlatformIcon } from "./PlatformHelpers";

export const CONTENT_STATUS_DETAILS: Record<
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
    <div className="flex items-center gap-1 p-1 rounded-xl bg-card border border-border">
      {steps.map((step, idx) => {
        const details = CONTENT_STATUS_DETAILS[step];
        const Icon = details.icon;
        const isCurrent = idx === currentIdx;
        const isPassed = idx < currentIdx;

        return (
          <React.Fragment key={step}>
            {idx > 0 && (
              <div
                className={cn(
                  "h-0.5 flex-1 transition-colors",
                  isPassed ? "bg-primary/50" : "bg-secondary"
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
                  : "bg-card text-muted-foreground border-border hover:text-neutral-300 hover:border-neutral-700"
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
    <div className="space-y-2 rounded-xl border border-border bg-card p-3.5">
      <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <PlatformIcon platform={platform} className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-semibold text-neutral-200">
            {config.name} Caption Draft
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="xs"
            variant="ghost"
            onClick={handleCopy}
            disabled={!value}
            className="text-[11px] h-6 px-2 text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] gap-1 rounded-md"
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

      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        rows={5}
        className="w-full bg-transparent text-xs text-neutral-100 placeholder:text-muted-foreground resize-y focus:outline-hidden custom-scrollbar leading-relaxed font-sans"
      />

      <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[#232323]">
        <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-0.5 mr-1">
          <Hash className="w-3 h-3" /> Add:
        </span>
        {[
          "#buildinpublic",
          "#tech",
          "#dev",
          "#indiedev",
          "#lifeos",
          "#productivity",
        ].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleInsertTag(t)}
            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#202020] text-neutral-400 hover:text-primary hover:bg-[var(--card-elevated)] border border-border transition-colors"
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#232323]">
        <span className="text-neutral-400 font-mono">
          {hashtags.length} {hashtags.length === 1 ? "hashtag" : "hashtags"}
        </span>

        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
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
          </span>
        </div>
      </div>
    </div>
  );
}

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
      <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-white">
              {initialData ? "Edit Social Account" : "Connect Social Account"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">
              Handle / Username <span className="text-primary">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs text-muted-foreground font-mono">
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

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-card border border-border rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="text-base font-bold text-white">
              {initialData ? "Edit Content Item" : "Create Content Piece"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="p-3.5 rounded-xl border border-border bg-card space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-neutral-200">
                  Publishing Schedule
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
                  className="rounded border-[#3E3E3E] bg-popover text-primary focus:ring-primary accent-primary"
                />
                Schedule Date & Time
              </label>
            </div>

            {isScheduledEnabled && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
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
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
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
