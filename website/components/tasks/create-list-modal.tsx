"use client";

import React, { useState } from "react";
import { X, Folder, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

const PRESET_COLORS = [
  "#FF9E43", // Light Orange Primary
  "#3B82F6", // Blue
  "#10B981", // Emerald
  "#8B5CF6", // Purple
  "#EC4899", // Pink
  "#F59E0B", // Amber
  "#06B6D4", // Cyan
  "#64748B", // Slate
];

export function CreateListModal({
  isOpen,
  onClose,
  initialFolderId,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialFolderId?: Id<"folders">;
}) {
  const [name, setName] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState<
    Id<"folders"> | undefined
  >(initialFolderId);
  const [color, setColor] = useState(PRESET_COLORS[0]);

  const folders = useQuery(api.folders.listFolders) || [];
  const createList = useMutation(api.lists.createList);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await createList({
      name: name.trim(),
      folderId: selectedFolderId,
      color,
    });

    setName("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-[#141414] border border-border/80 rounded-2xl p-5 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 select-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <h3 className="text-sm font-bold text-foreground">Create New List</h3>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">
              List Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Work Projects, Health, Groceries"
              className="h-9 text-xs"
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5 text-blue-400" /> Folder Group (Optional)
            </label>
            <select
              value={selectedFolderId ?? ""}
              onChange={(e) =>
                setSelectedFolderId(
                  e.target.value ? (e.target.value as Id<"folders">) : undefined
                )
              }
              className="w-full h-9 rounded-lg border border-border/60 bg-muted/40 px-3 text-xs text-foreground outline-none cursor-pointer"
            >
              <option value="">No Folder (Top Level)</option>
              {folders.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-primary" /> Color Tag
            </label>
            <div className="flex items-center gap-2 pt-1">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="w-6 h-6 rounded-full border-2 transition-transform cursor-pointer"
                  style={{
                    backgroundColor: c,
                    borderColor: color === c ? "#ffffff" : "transparent",
                    transform: color === c ? "scale(1.15)" : "scale(1)",
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!name.trim()}
              className="text-xs font-semibold"
            >
              Create List
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
