"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Id, Doc } from "@/convex/_generated/dataModel";
import {
  Tag as TagIcon,
  Sparkles,
  Send,
  X,
  Check,
} from "lucide-react";

export function QuickCaptureComposer({
  allTags = [],
  onSubmit,
  placeholder = "Capture an idea, thought, or snippet... (Ctrl+Enter to save)",
  autoFocus = false,
}: {
  allTags?: Doc<"tags">[];
  onSubmit: (text: string, tagIds: Id<"tags">[]) => void;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<Id<"tags">[]>([]);
  const [showTagSelector, setShowTagSelector] = useState(false);

  const handleSave = () => {
    if (!text.trim()) return;
    onSubmit(text.trim(), selectedTagIds);
    setText("");
    setSelectedTagIds([]);
    setShowTagSelector(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSave();
    }
  };

  const toggleTag = (tagId: Id<"tags">) => {
    if (selectedTagIds.includes(tagId)) {
      setSelectedTagIds(selectedTagIds.filter((id) => id !== tagId));
    } else {
      setSelectedTagIds([...selectedTagIds, tagId]);
    }
  };

  return (
    <div className="p-4 rounded-xl bg-card border border-border focus-within:border-primary/50 shadow-lg space-y-3 transition-colors">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={3}
        className="w-full bg-transparent text-xs sm:text-sm text-neutral-200 placeholder:text-muted-foreground outline-none resize-none leading-relaxed"
        autoFocus={autoFocus}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#222222]">
        <div className="flex flex-wrap items-center gap-1.5">
          {selectedTagIds.map((id) => {
            const tag = allTags.find((t) => t._id === id);
            if (!tag) return null;
            return (
              <span
                key={tag._id}
                onClick={() => toggleTag(tag._id)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-popover text-neutral-300 border border-[#303030] cursor-pointer hover:bg-rose-500/15 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                title="Click to remove tag"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: tag.color || "#FF9E43" }}
                />
                {tag.name}
                <X className="w-3 h-3 ml-0.5" />
              </span>
            );
          })}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTagSelector(!showTagSelector)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-neutral-400 hover:text-neutral-200 hover:bg-popover transition-colors cursor-pointer"
            >
              <TagIcon className="w-3.5 h-3.5" />
              <span>Tag</span>
            </button>

            {showTagSelector && (
              <div
                className="absolute left-0 bottom-full mb-1 w-44 rounded-xl bg-[var(--card-elevated)] border border-border p-1.5 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95 max-h-48 overflow-y-auto custom-scrollbar"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Select Tags
                </div>
                {allTags.map((tag) => {
                  const isSelected = selectedTagIds.includes(tag._id);
                  return (
                    <button
                      key={tag._id}
                      type="button"
                      onClick={() => toggleTag(tag._id)}
                      className={cn(
                        "w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer",
                        isSelected ? "bg-primary/20 text-primary" : "hover:bg-[var(--card-elevated)] text-neutral-300"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: tag.color || "#FF9E43" }}
                        />
                        <span className="truncate">{tag.name}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-primary" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-block text-[11px] text-muted-foreground font-mono">
            Ctrl+Enter
          </span>
          <Button
            size="xs"
            onClick={handleSave}
            disabled={!text.trim()}
            className="h-7 px-3 rounded-lg text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-1"
          >
            <Send className="w-3 h-3" /> Save Note
          </Button>
        </div>
      </div>
    </div>
  );
}

export function QuickCaptureModal({
  isOpen,
  onClose,
  allTags = [],
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  allTags?: Doc<"tags">[];
  onSubmit: (text: string, tagIds: Id<"tags">[]) => void;
}) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs select-none animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-card border border-border shadow-2xl p-5 space-y-4 animate-in zoom-in-95">
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold text-neutral-200">Zero-Chrome Quick Capture (N)</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-200 hover:bg-popover transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <QuickCaptureComposer
          allTags={allTags}
          onSubmit={(text, tagIds) => {
            onSubmit(text, tagIds);
            onClose();
          }}
          autoFocus={true}
          placeholder="Capture anything fast... First line becomes the title when converted."
        />
      </div>
    </div>
  );
}
