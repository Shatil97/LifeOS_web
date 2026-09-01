"use client";

import React from "react";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  NoteCard,
  QuickCaptureComposer,
  QuickCaptureModal,
  NoteConvertTaskModal,
  NoteConvertProjectModal,
  NoteEditorModal,
  NoteItemData,
} from "@/components/modules/notes";
import { Doc } from "@/convex/_generated/dataModel";
import { useNotes, NoteFilterType } from "@/hooks/useNotes";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  Search,
  Plus,
  Tag as TagIcon,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function NotesPage() {
  const {
    activeFilter,
    setActiveFilter,
    selectedTagId,
    setSelectedTagId,
    searchQuery,
    setSearchQuery,
    isQuickCaptureModalOpen,
    setIsQuickCaptureModalOpen,
    convertingTaskNote,
    setConvertingTaskNote,
    convertingProjectNote,
    setConvertingProjectNote,
    editingNote,
    setEditingNote,
    allNotes,
    allTags,
    allProjects,
    allLists,
    handleCreateNote,
    handleUpdateNote,
    handleRemoveNote,
    convertToTask,
    convertToProject,
  } = useNotes();

  const filterTabs: { id: NoteFilterType; label: string }[] = [
    { id: "all", label: "All Notes" },
    { id: "unconverted", label: "Unprocessed Ideas" },
    { id: "converted_tasks", label: "→ Tasks" },
    { id: "converted_projects", label: "→ Projects" },
  ];

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <Sidebar activeRoute="/notes" />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-background">
        <TopBar title="Notes" />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 max-w-5xl mx-auto w-full">
          <QuickCaptureComposer
            allTags={allTags}
            onSubmit={handleCreateNote}
          />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-card border border-border overflow-x-auto max-w-full">
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilter(tab.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-neutral-400 hover:text-neutral-200 hover:bg-[var(--card-elevated)]"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes or tags..."
                  className="pl-8 h-8 text-xs bg-card border-border text-neutral-200 rounded-lg placeholder:text-muted-foreground"
                />
              </div>

              <Button
                onClick={() => setIsQuickCaptureModalOpen(true)}
                size="sm"
                className="gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-xs h-8 px-3 shadow-md shadow-primary/20 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Capture (N)</span>
              </Button>
            </div>
          </div>

          {allTags.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-xs">
              <span className="text-muted-foreground flex items-center gap-1 shrink-0 font-medium mr-1">
                <TagIcon className="w-3.5 h-3.5" /> Tags:
              </span>
              <button
                type="button"
                onClick={() => setSelectedTagId(undefined)}
                className={cn(
                  "px-2.5 py-1 rounded-lg font-medium transition-all shrink-0 cursor-pointer",
                  !selectedTagId
                    ? "bg-neutral-800 text-white border border-neutral-700"
                    : "bg-[#151515] text-neutral-400 hover:text-neutral-200 border border-border"
                )}
              >
                All
              </button>
              {allTags.map((tag: Doc<"tags">) => {
                const isSelected = selectedTagId === tag._id;
                return (
                  <button
                    key={tag._id}
                    type="button"
                    onClick={() => setSelectedTagId(isSelected ? undefined : tag._id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all shrink-0 cursor-pointer border",
                      isSelected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-[#151515] text-neutral-400 hover:text-neutral-200 hover:border-[var(--border-hover)]"
                    )}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: tag.color || "#888888" }}
                    />
                    <span>#{tag.name}</span>
                    {isSelected && <X className="w-3 h-3 ml-0.5" />}
                  </button>
                );
              })}
            </div>
          )}

          <div className="space-y-3 pt-2">
            {allNotes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-neutral-800/60 border border-border flex items-center justify-center mx-auto text-neutral-400">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-neutral-200">
                    {searchQuery
                      ? "No notes found matching your search"
                      : activeFilter !== "all"
                      ? "No notes in this category"
                      : "Zero-Friction Scratchpad is empty"}
                  </h3>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    Press <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 font-mono text-[10px]">N</kbd> anywhere or write above to capture instant thoughts and convert them into actionable tasks or projects.
                  </p>
                </div>
              </div>
            ) : (
              allNotes.map((note: NoteItemData) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onEdit={(n) => setEditingNote(n)}
                  onDelete={(id) => handleRemoveNote(id)}
                  onConvertToTask={(n) => setConvertingTaskNote(n)}
                  onConvertToProject={(n) => setConvertingProjectNote(n)}
                />
              ))
            )}
          </div>
        </main>

        <QuickCaptureModal
          isOpen={isQuickCaptureModalOpen}
          allTags={allTags}
          onClose={() => setIsQuickCaptureModalOpen(false)}
          onSubmit={handleCreateNote}
        />

        <NoteConvertTaskModal
          isOpen={Boolean(convertingTaskNote)}
          note={convertingTaskNote}
          lists={allLists}
          onClose={() => setConvertingTaskNote(null)}
          onConvert={async (data) => {
            await convertToTask({
              noteId: data.noteId,
              customTitle: data.customTitle,
              listId: data.listId,
              projectId: data.projectId,
              dueDate: data.dueDate,
              priority: data.priority,
            });
            setConvertingTaskNote(null);
          }}
        />

        <NoteConvertProjectModal
          isOpen={Boolean(convertingProjectNote)}
          note={convertingProjectNote}
          onClose={() => setConvertingProjectNote(null)}
          onConvert={async (data) => {
            await convertToProject({
              noteId: data.noteId,
              customName: data.customName,
              status: data.status,
              targetDate: data.targetDate,
            });
            setConvertingProjectNote(null);
          }}
        />

        <NoteEditorModal
          isOpen={Boolean(editingNote)}
          note={editingNote}
          allTags={allTags}
          onClose={() => setEditingNote(null)}
          onSubmit={handleUpdateNote}
        />
      </div>
    </div>
  );
}

