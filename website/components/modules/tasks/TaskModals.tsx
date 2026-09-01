"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  X,
  List,
  Kanban,
  Layers,
  FolderPlus,
} from "lucide-react";
import { IconPickerPopover, RenderIcon } from "@/components/shared/icon-picker";
import { Doc, Id } from "@/convex/_generated/dataModel";

export const LIST_COLOR_OPTIONS = [
  { label: "None", value: "none", color: "#3E3E3E" },
  { label: "Blue", value: "#3B82F6", color: "#3B82F6" },
  { label: "Indigo", value: "#6366F1", color: "#6366F1" },
  { label: "Purple", value: "#8B5CF6", color: "#8B5CF6" },
  { label: "Rose", value: "#F43F5E", color: "#F43F5E" },
  { label: "Amber", value: "#F59E0B", color: "#F59E0B" },
  { label: "Emerald", value: "#10B981", color: "#10B981" },
  { label: "Cyan", value: "#06B6D4", color: "#06B6D4" },
];

export function CreateListModal({
  isOpen,
  isEditing,
  name,
  setName,
  icon,
  setIcon,
  color,
  setColor,
  folderId,
  setFolderId,
  viewType,
  setViewType,
  showIconPicker,
  setShowIconPicker,
  folders,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  isEditing: boolean;
  name: string;
  setName: (n: string) => void;
  icon: string;
  setIcon: (i: string) => void;
  color: string;
  setColor: (c: string) => void;
  folderId?: string;
  setFolderId: (f?: string) => void;
  viewType: "list" | "kanban" | "timeline";
  setViewType: (v: "list" | "kanban" | "timeline") => void;
  showIconPicker: boolean;
  setShowIconPicker: (s: boolean) => void;
  folders: Doc<"folders">[];
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-[420px] rounded-2xl bg-[var(--card-elevated)] border border-border p-6 shadow-2xl space-y-5 select-none font-sans">
        <h3 className="text-center text-base font-bold text-white tracking-wide">
          {isEditing ? "Edit List" : "New List"}
        </h3>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-background border border-border focus-within:border-primary">
            <button
              type="button"
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="w-10 h-10 rounded-lg bg-popover border border-[var(--border-hover)] hover:bg-[var(--card-elevated)] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
              title="Pick Icon"
            >
              <RenderIcon icon={icon} color={color} className="text-lg" />
            </button>

            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="List name (e.g. Work, Groceries)"
              className="w-full bg-transparent border-none outline-none text-sm font-medium text-white placeholder:text-neutral-600 pr-2"
            />

            {showIconPicker && (
              <div className="absolute left-0 top-full mt-2 z-50">
                <IconPickerPopover
                  selectedIcon={icon}
                  selectedColor={color}
                  onSelect={(ic) => {
                    setIcon(ic);
                    setShowIconPicker(false);
                  }}
                  onClose={() => setShowIconPicker(false)}
                />
              </div>
            )}
          </div>

          {/* List Color Row */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-neutral-400 font-medium shrink-0">List Color</span>
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {LIST_COLOR_OPTIONS.map((co) => (
                <button
                  key={co.value}
                  type="button"
                  onClick={() => setColor(co.value)}
                  className={cn(
                    "w-5 h-5 rounded-full transition-transform cursor-pointer flex items-center justify-center shrink-0",
                    color === co.value && "ring-2 ring-primary ring-offset-2 ring-offset-[#1A1A1A] scale-110"
                  )}
                  style={{
                    backgroundColor: co.value === "none" ? "#333333" : co.color,
                  }}
                  title={co.label}
                >
                  {co.value === "none" && <X className="w-3 h-3 text-muted-foreground" />}
                </button>
              ))}
            </div>
          </div>

          {/* View Type Row */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-neutral-400 font-medium shrink-0">View Type</span>
            <div className="flex items-center gap-1 bg-background p-1 rounded-lg border border-border">
              <button
                type="button"
                onClick={() => setViewType("list")}
                className={cn(
                  "p-1.5 rounded-md transition-all cursor-pointer",
                  viewType === "list"
                    ? "bg-secondary text-primary border border-primary/40 shadow-xs"
                    : "text-muted-foreground hover:text-white"
                )}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewType("kanban")}
                className={cn(
                  "p-1.5 rounded-md transition-all cursor-pointer",
                  viewType === "kanban"
                    ? "bg-secondary text-primary border border-primary/40 shadow-xs"
                    : "text-muted-foreground hover:text-white"
                )}
                title="Kanban View"
              >
                <Kanban className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewType("timeline")}
                className={cn(
                  "p-1.5 rounded-md transition-all cursor-pointer",
                  viewType === "timeline"
                    ? "bg-secondary text-primary border border-primary/40 shadow-xs"
                    : "text-muted-foreground hover:text-white"
                )}
                title="Timeline View"
              >
                <Layers className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Folder Row */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-neutral-400 font-medium shrink-0">Folder</span>
            <select
              value={folderId || "none"}
              onChange={(e) =>
                setFolderId(e.target.value === "none" ? undefined : e.target.value)
              }
              className="bg-background border border-border text-neutral-200 text-xs rounded-lg px-3 py-1.5 outline-none cursor-pointer min-w-[160px] text-right"
            >
              <option value="none">None</option>
              {folders.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="text-xs text-neutral-400 hover:text-white px-4"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="text-xs font-semibold px-6 rounded-xl shadow-xs"
            >
              Save
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateFolderModal({
  isOpen,
  isEditing,
  name,
  setName,
  icon,
  setIcon,
  color,
  setColor,
  showIconPicker,
  setShowIconPicker,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  isEditing: boolean;
  name: string;
  setName: (n: string) => void;
  icon: string;
  setIcon: (i: string) => void;
  color: string;
  setColor: (c: string) => void;
  showIconPicker: boolean;
  setShowIconPicker: (s: boolean) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-[420px] rounded-2xl bg-[var(--card-elevated)] border border-border p-6 shadow-2xl space-y-5 select-none font-sans">
        <h3 className="text-center text-base font-bold text-white tracking-wide">
          {isEditing ? "Edit Folder" : "New Folder"}
        </h3>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-background border border-border focus-within:border-primary">
            <button
              type="button"
              onClick={() => setShowIconPicker(!showIconPicker)}
              className="w-10 h-10 rounded-lg bg-popover border border-[var(--border-hover)] hover:bg-[var(--card-elevated)] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
              title="Pick Icon"
            >
              <RenderIcon icon={icon} color={color} className="text-lg" />
            </button>

            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Folder name (e.g. Academic, Work)"
              className="w-full bg-transparent border-none outline-none text-sm font-medium text-white placeholder:text-neutral-600 pr-2"
            />

            {showIconPicker && (
              <div className="absolute left-0 top-full mt-2 z-50">
                <IconPickerPopover
                  selectedIcon={icon}
                  selectedColor={color}
                  onSelect={(ic) => {
                    setIcon(ic);
                    setShowIconPicker(false);
                  }}
                  onClose={() => setShowIconPicker(false)}
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-neutral-400 font-medium shrink-0">Folder Color</span>
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {LIST_COLOR_OPTIONS.map((co) => (
                <button
                  key={co.value}
                  type="button"
                  onClick={() => setColor(co.value)}
                  className={cn(
                    "w-5 h-5 rounded-full transition-transform cursor-pointer flex items-center justify-center shrink-0",
                    color === co.value && "ring-2 ring-primary ring-offset-2 ring-offset-[#1A1A1A] scale-110"
                  )}
                  style={{
                    backgroundColor: co.value === "none" ? "#333333" : co.color,
                  }}
                  title={co.label}
                >
                  {co.value === "none" && <X className="w-3 h-3 text-muted-foreground" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="text-xs text-neutral-400 hover:text-white px-4"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="text-xs font-semibold px-6 rounded-xl shadow-xs"
            >
              Save
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DragToGroupModal({
  isOpen,
  folderName,
  setFolderName,
  folderIcon,
  setFolderIcon,
  folderColor,
  setFolderColor,
  showIconPicker,
  setShowIconPicker,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  folderName: string;
  setFolderName: (n: string) => void;
  folderIcon: string;
  setFolderIcon: (i: string) => void;
  folderColor: string;
  setFolderColor: (c: string) => void;
  showIconPicker: boolean;
  setShowIconPicker: (s: boolean) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-[420px] rounded-2xl bg-[var(--card-elevated)] border border-border p-6 shadow-2xl space-y-4 select-none font-sans">
        <h3 className="text-center text-base font-bold text-white flex items-center justify-center gap-2">
          <FolderPlus className="w-5 h-5 text-primary" />
          <span>Create Group / Folder</span>
        </h3>

        <div className="relative flex items-center gap-2.5 p-2 rounded-xl bg-background border border-border focus-within:border-primary">
          <button
            type="button"
            onClick={() => setShowIconPicker(!showIconPicker)}
            className="w-10 h-10 rounded-lg bg-popover border border-[var(--border-hover)] hover:bg-[var(--card-elevated)] flex items-center justify-center text-lg cursor-pointer transition-all shrink-0"
            title="Pick Icon"
          >
            <RenderIcon
              icon={folderIcon}
              color={folderColor}
              className="text-lg"
            />
          </button>

          <Input
            autoFocus
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="Folder name"
            className="bg-transparent border-none text-white text-sm"
          />

          {showIconPicker && (
            <div className="absolute left-0 top-full mt-2 z-50">
              <IconPickerPopover
                selectedIcon={folderIcon}
                selectedColor={folderColor}
                onSelect={(ic) => {
                  setFolderIcon(ic);
                  setShowIconPicker(false);
                }}
                onClose={() => setShowIconPicker(false)}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="text-xs text-neutral-400 hover:text-white px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={(e) => onSubmit(e)}
            className="text-xs font-semibold px-6 rounded-xl shadow-xs"
          >
            Create & Group
          </Button>
        </div>
      </div>
    </div>
  );
}
