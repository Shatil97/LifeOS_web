"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, X, ArrowRight } from "lucide-react";

export interface SubtaskItem {
  id: string | number;
  text: string;
  done: boolean;
}

export function SubtaskList({
  items = [],
  onToggle,
  onAdd,
  onRemove,
}: {
  items?: SubtaskItem[];
  onToggle?: (id: string | number) => void;
  onAdd?: (text: string) => void;
  onRemove?: (id: string | number) => void;
}) {
  const [input, setInput] = useState("");

  const handleAdd = () => {
    if (!input.trim()) return;
    onAdd?.(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div className="space-y-2 select-none">
      <div className="flex items-center justify-between text-xs font-semibold text-neutral-400">
        <span>
          Subtasks ({items.filter((s) => s.done).length}/{items.length})
        </span>
      </div>

      {items.length > 0 && (
        <div className="space-y-0.5 pl-2 border-l border-border">
          {items.map((st) => (
            <div
              key={st.id}
              className="flex items-center justify-between text-xs py-1 px-1.5 rounded-md bg-transparent hover:bg-[var(--card-elevated)]/40 transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onToggle?.(st.id)}
                  className={cn(
                    "w-4 h-4 rounded-[3px] flex items-center justify-center border transition-all shrink-0 cursor-pointer",
                    st.done
                      ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                      : "border-[#3E3E3E] hover:border-primary bg-transparent"
                  )}
                >
                  {st.done && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                </button>
                <span
                  className={cn(
                    "truncate text-neutral-300 text-xs",
                    st.done && "line-through text-muted-foreground"
                  )}
                >
                  {st.text}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onRemove?.(st.id)}
                className="text-muted-foreground hover:text-rose-400 cursor-pointer p-0.5 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Subtask Add Bar */}
      <div className="flex items-center gap-1.5 pt-1">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add subtask..."
          className="h-8 text-xs bg-[var(--card-elevated)] border-border text-neutral-200 placeholder:text-muted-foreground rounded-md"
        />
        <Button
          size="xs"
          onClick={handleAdd}
          className="h-8 px-2.5 rounded-md shrink-0 gap-1 bg-[#282828] hover:bg-[#333333] text-white"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}
