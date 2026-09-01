"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";
import { Sidebar, TopBar } from "@/components/shared/layout";
import {
  NoteCard,
  QuickCaptureComposer,
  QuickCaptureModal,
  NoteConvertTaskModal,
  NoteConvertProjectModal,
  NoteEditorModal,
  NoteItemData,
} from "@/components/modules/note-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Search,
  Plus,
  Sparkles,
  Tag as TagIcon,
  Filter,
  CheckSquare,
  FolderGit2,
  Lightbulb,
  FileText,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function NotesPage() {
  const [activeFilter, setActiveFilter] = useState<
    "all" | "unconverted" | "converted_tasks" | "converted_projects"
  >("all");
  const [selectedTagId, setSelectedTagId] = useState<Id<"tags"> | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [isQuickCaptureModalOpen, setIsQuickCaptureModalOpen] = useState(false);

  // Modals for conversion & edit
  const [convertingTaskNote, setConvertingTaskNote] = useState<NoteItemData | null>(null);
  const [convertingProjectNote, setConvertingProjectNote] = useState<NoteItemData | null>(null);
  const [editingNote, setEditingNote] = useState<NoteItemData | null>(null);

  // Convex Queries
  const allNotes = (useQuery(api.notes.list, {
    filter: activeFilter,
    tagId: selectedTagId,
    search: searchQuery,
  }) || []) as NoteItemData[];

  const allTags = useQuery(api.tags.list, {}) || [];
  const allProjects = useQuery(api.projects.list, {}) || [];
  const allLists = useQuery(api.lists.listLists) || [];

  // Convex Mutations
  const createNote = useMutation(api.notes.create);
  const updateNote = useMutation(api.notes.update);
  const removeNote = useMutation(api.notes.remove);
  const convertToTask = useMutation(api.notes.convertToTask);
  const convertToProject = useMutation(api.notes.convertToProject);

  // Global hotkey 'N' for Zero-Chrome Quick Capture
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if user is typing in an input/textarea/select
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (
        activeTag === "input" ||
        activeTag === "textarea" ||
        activeTag === "select" ||
        document.activeElement?.getAttribute("contenteditable") === "true"
      ) {
        return;
      }

      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setIsQuickCaptureModalOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleCreateNote = async (text: string, tagIds: Id<"tags">[]) => {
    await createNote({
      text,
      tagIds,
    });
  };

  const handleUpdateNote = async (
    noteId: Id<"notes">,
    text: string,
    tagIds: Id<"tags">[]
  ) => {
    await updateNote({
      noteId,
      patch: {
        text,
        tagIds,
      },
    });
  };

  const handleDeleteNote = async (noteId: Id<"notes">) => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      await removeNote({ noteId });
    }
  };

  const handleExecuteConvertToTask = async (data: {
    noteId: Id<"notes">;
    customTitle: string;
    projectId?: Id<"projects">;
    listId?: Id<"lists">;
    priority: "none" | "low" | "medium" | "high";
    dueDate?: number;
  }) => {
    await convertToTask({
      noteId: data.noteId,
      customTitle: data.customTitle,
      projectId: data.projectId,
      listId: data.listId,
      priority: data.priority,
      dueDate: data.dueDate,
    });
  };

  const handleExecuteConvertToProject = async (data: {
    noteId: Id<"notes">;
    customName: string;
    status: "idea" | "planning" | "active" | "paused" | "shipped" | "archived";
    targetDate?: number;
  }) => {
    await convertToProject({
      noteId: data.noteId,
      customName: data.customName,
      status: data.status,
      targetDate: data.targetDate,
    });
  };

  const filterTabs = [
    { id: "all", label: "All Notes" },
    { id: "unconverted", label: "Ideas & Raw Notes" },
    { id: "converted_tasks", label: "Converted to Tasks" },
    { id: "converted_projects", label: "Converted to Projects" },
  ];

  return (
    <div className="flex h-screen bg-[#0D0D0D] text-foreground overflow-hidden font-sans select-none">
      {/* Primary Navigation Rail */}
      <Sidebar activeRoute="/notes" />

      {/* Main Notes Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar title="Notes & Ideas Inbox" />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. Header with Quick Capture CTA & Shortcut Helper */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
                <BookOpen className="w-6 h-6 text-primary" />
                Notes & Quick Ideas
              </h1>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                Capture thoughts instantly and walk them into actionable tasks or structured projects.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#161616] border border-[#262626] text-xs text-neutral-400">
                <span>Press</span>
                <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-[10px] font-mono text-white">
                  N
                </kbd>
                <span>anywhere to quick-capture</span>
              </div>

              <Button
                onClick={() => setIsQuickCaptureModalOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl gap-2 shadow-lg shadow-primary/20 shrink-0 cursor-pointer text-xs sm:text-sm"
              >
                <Sparkles className="w-4 h-4" /> Quick Capture
              </Button>
            </div>
          </div>

          {/* 2. Top Inline Composer */}
          <QuickCaptureComposer
            allTags={allTags}
            onSubmit={handleCreateNote}
            placeholder="Type a thought, copy a link, or outline an idea... First line becomes the task/project title when converted. (Ctrl+Enter to save)"
          />

          {/* 3. Filters & Tags Bar */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Type filter tabs */}
              <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar pb-1 sm:pb-0">
                {filterTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveFilter(tab.id as any)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                      activeFilter === tab.id
                        ? "bg-neutral-800 text-white shadow-xs"
                        : "text-neutral-400 hover:text-neutral-200 hover:bg-[#1A1A1A]"
                    )}
                  >
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Search input */}
              <div className="relative w-full sm:w-56 shrink-0">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes or tags..."
                  className="pl-8 h-8 text-xs bg-[#141414] border-[#262626] text-neutral-200 rounded-lg placeholder:text-neutral-500"
                />
              </div>
            </div>

            {/* Tag Pills row */}
            {allTags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[#1F1F1F]">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider mr-1">
                  Tags:
                </span>
                <button
                  onClick={() => setSelectedTagId(undefined)}
                  className={cn(
                    "px-2 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer",
                    selectedTagId === undefined
                      ? "bg-primary/20 text-primary border border-primary/30"
                      : "bg-[#181818] text-neutral-400 hover:text-neutral-200 border border-[#242424]"
                  )}
                >
                  All Tags
                </button>
                {allTags.map((tag) => (
                  <button
                    key={tag._id}
                    onClick={() =>
                      setSelectedTagId(selectedTagId === tag._id ? undefined : tag._id)
                    }
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-all cursor-pointer",
                      selectedTagId === tag._id
                        ? "bg-primary/20 text-primary border border-primary/30 font-semibold"
                        : "bg-[#181818] text-neutral-400 hover:text-neutral-200 border border-[#242424]"
                    )}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: tag.color || "#FF9E43" }}
                    />
                    <span>{tag.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. Notes Bento Grid */}
          {allNotes.length === 0 ? (
            <div className="p-12 rounded-2xl border border-dashed border-[#262626] bg-[#121212] text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <Lightbulb className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-neutral-200">No notes in this view</h3>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                {searchQuery
                  ? "No notes matched your search query."
                  : selectedTagId
                  ? "No notes found with the selected tag."
                  : "Drop your ideas, thoughts, and meeting summaries into this inbox."}
              </p>
              <div className="pt-2">
                <Button
                  onClick={() => setIsQuickCaptureModalOpen(true)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Capture First Idea
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allNotes.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onEdit={(n) => setEditingNote(n)}
                  onDelete={handleDeleteNote}
                  onConvertToTask={(n) => setConvertingTaskNote(n)}
                  onConvertToProject={(n) => setConvertingProjectNote(n)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Floating Zero-Chrome Quick Capture Modal */}
      <QuickCaptureModal
        isOpen={isQuickCaptureModalOpen}
        onClose={() => setIsQuickCaptureModalOpen(false)}
        allTags={allTags}
        onSubmit={handleCreateNote}
      />

      {/* Convert Note to Task Modal */}
      <NoteConvertTaskModal
        isOpen={Boolean(convertingTaskNote)}
        onClose={() => setConvertingTaskNote(null)}
        note={convertingTaskNote}
        projects={allProjects as Doc<"projects">[]}
        lists={allLists as Doc<"lists">[]}
        onConvert={handleExecuteConvertToTask}
      />

      {/* Convert Note to Project Modal */}
      <NoteConvertProjectModal
        isOpen={Boolean(convertingProjectNote)}
        onClose={() => setConvertingProjectNote(null)}
        note={convertingProjectNote}
        onConvert={handleExecuteConvertToProject}
      />

      {/* Note Edit Modal */}
      <NoteEditorModal
        isOpen={Boolean(editingNote)}
        onClose={() => setEditingNote(null)}
        note={editingNote}
        allTags={allTags}
        onSubmit={handleUpdateNote}
      />
    </div>
  );
}
