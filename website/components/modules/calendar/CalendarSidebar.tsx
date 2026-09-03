"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar as CalendarIcon,
  Plus,
  X,
  Check,
  MoreHorizontal,
  Edit3,
  Trash2,
} from "lucide-react";
import {
  CustomCategory,
  CalendarEventItem,
  PALETTE_COLORS,
} from "./types";

export function CalendarSubSidebar({
  events = [],
  categories = [],
  visibleCategories = new Set(),
  onToggleCategoryVisibility,
  onSelectCategory,
  onSelectEvent,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onQuickAdd,
  isOpen = true,
}: {
  events: CalendarEventItem[];
  categories: CustomCategory[];
  visibleCategories: Set<string>;
  onToggleCategoryVisibility: (catId: string) => void;
  onSelectCategory?: (catId: string | undefined) => void;
  onSelectEvent: (item: CalendarEventItem) => void;
  onAddCategory?: (category: { name: string; color: string; icon?: string }) => void;
  onUpdateCategory?: (catId: string, patch: { name?: string; color?: string; icon?: string }) => void;
  onDeleteCategory?: (catId: string) => void;
  onQuickAdd?: (category?: string) => void;
  isOpen?: boolean;
}) {
  const [showAddCatModal, setShowAddCatModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CustomCategory | null>(null);

  const [catName, setCatName] = useState("");
  const [catColor, setCatColor] = useState(PALETTE_COLORS[0].hex);
  const [openMenuCatId, setOpenMenuCatId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    onAddCategory?.({
      name: catName.trim(),
      color: catColor,
    });
    setCatName("");
    setShowAddCatModal(false);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !catName.trim()) return;
    onUpdateCategory?.(editingCategory.id, {
      name: catName.trim(),
      color: catColor,
    });
    setEditingCategory(null);
    setCatName("");
  };

  const getEventsForCat = (cat: CustomCategory) => {
    return events.filter((e) => {
      const matchTag = e.tag?.toLowerCase() === cat.id.toLowerCase() || e.tag?.toLowerCase() === cat.label.toLowerCase();
      const matchCategory = e.category?.toLowerCase() === cat.id.toLowerCase() || e.category?.toLowerCase() === cat.label.toLowerCase();
      return matchTag || matchCategory;
    });
  };

  return (
    <aside className="w-72 shrink-0 h-full bg-card border-r border-border flex flex-col select-none animate-in slide-in-from-left-2 duration-150">
      <div className="p-4 pb-3 flex items-center justify-between border-b border-[#222222]">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-bold text-white tracking-tight">
            Event Categories
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setCatName("");
            setCatColor(PALETTE_COLORS[0].hex);
            setShowAddCatModal(true);
          }}
          className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
          title="Create New Category"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-3 py-3 space-y-2">
        {categories.map((cat) => {
          const isVisible = visibleCategories.has(cat.id);
          const catEvents = getEventsForCat(cat);
          const isMenuOpen = openMenuCatId === cat.id;

          return (
            <div
              key={cat.id}
              className="relative flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-[var(--card-elevated)] transition-colors group/cat"
            >
              <div className="flex items-center gap-2.5 truncate flex-1">
                <button
                  type="button"
                  onClick={() => onToggleCategoryVisibility(cat.id)}
                  className={cn(
                    "w-4 h-4 rounded-[4px] border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                    isVisible
                      ? "border-transparent text-white"
                      : "border-neutral-600 bg-transparent hover:border-neutral-400"
                  )}
                  style={{
                    backgroundColor: isVisible ? cat.color : "transparent",
                    borderColor: isVisible ? cat.color : undefined,
                  }}
                  title={isVisible ? "Hide from calendar" : "Show on calendar"}
                >
                  {isVisible && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectCategory?.(cat.id)}
                  className="text-xs font-semibold text-neutral-200 hover:text-white truncate cursor-pointer text-left flex-1"
                >
                  {cat.label}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono text-muted-foreground">
                  {catEvents.length}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickAdd?.(cat.id);
                  }}
                  className="p-1 text-muted-foreground hover:text-white rounded opacity-0 group-hover/cat:opacity-100 transition-opacity cursor-pointer"
                  title={`Add event to ${cat.label}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                {cat.label.toLowerCase() !== "uncategorized" && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuCatId(isMenuOpen ? null : cat.id);
                    }}
                    className="p-1 text-muted-foreground hover:text-white rounded opacity-0 group-hover/cat:opacity-100 transition-opacity cursor-pointer"
                    title="Category Options"
                  >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {isMenuOpen && (
                <div className="absolute right-2 top-full mt-1 w-32 rounded-xl bg-popover border border-[var(--border-hover)] p-1 shadow-2xl z-40 animate-in fade-in zoom-in-95">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(cat);
                      setCatName(cat.label);
                      setCatColor(cat.color);
                      setOpenMenuCatId(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-neutral-300 hover:bg-[#2C2C2C] hover:text-white flex items-center gap-2"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCategory?.(cat.id);
                      setOpenMenuCatId(null);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {categories.length === 0 && (
          <div className="px-3 py-6 text-center text-xs text-muted-foreground space-y-2">
            <p>No categories yet</p>
            <button
              type="button"
              onClick={() => {
                setCatName("");
                setCatColor(PALETTE_COLORS[0].hex);
                setShowAddCatModal(true);
              }}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Category</span>
            </button>
          </div>
        )}
      </div>

      {(showAddCatModal || editingCategory) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-sm bg-[var(--card-elevated)] border border-border rounded-2xl shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-sm font-bold text-white">
                {editingCategory ? "Edit Category" : "Create Category"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddCatModal(false);
                  setEditingCategory(null);
                }}
                className="p-1 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={editingCategory ? handleUpdateSubmit : handleCreateSubmit}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Category Name
                </label>
                <Input
                  autoFocus
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Design Syncs, Fitness, Research"
                  className="text-xs h-9 rounded-xl bg-background border-border text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-300">
                  Color Tag
                </label>
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {PALETTE_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCatColor(c.hex)}
                      className={cn(
                        "w-6 h-6 rounded-full transition-transform cursor-pointer flex items-center justify-center",
                        catColor === c.hex && "ring-2 ring-white ring-offset-2 ring-offset-[#1A1A1A] scale-110"
                      )}
                      style={{ backgroundColor: c.hex }}
                    >
                      {catColor === c.hex && <Check className="w-3 h-3 text-white stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    setShowAddCatModal(false);
                    setEditingCategory(null);
                  }}
                  className="rounded-lg h-8 text-neutral-400"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="xs"
                  className="rounded-lg h-8 px-4 font-bold bg-white text-black hover:bg-neutral-200"
                >
                  {editingCategory ? "Save Changes" : "Create Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
}
