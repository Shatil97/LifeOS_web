"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { NoteItemData } from "@/components/modules/note-components";

export type NoteFilterType =
  | "all"
  | "unconverted"
  | "converted_tasks"
  | "converted_projects";

export function useNotes() {
  const { isAuthenticated } = useConvexAuth();
  const [activeFilter, setActiveFilter] = useState<NoteFilterType>("all");
  const [selectedTagId, setSelectedTagId] = useState<Id<"tags"> | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [isQuickCaptureModalOpen, setIsQuickCaptureModalOpen] = useState(false);

  // Modals for conversion & edit
  const [convertingTaskNote, setConvertingTaskNote] =
    useState<NoteItemData | null>(null);
  const [convertingProjectNote, setConvertingProjectNote] =
    useState<NoteItemData | null>(null);
  const [editingNote, setEditingNote] = useState<NoteItemData | null>(null);

  // Convex Queries
  const allNotesRaw = useQuery(
    api.notes.list,
    isAuthenticated
      ? {
          filter: activeFilter,
          tagId: selectedTagId,
          search: searchQuery,
        }
      : "skip"
  );

  const allTags = useQuery(api.tags.list, isAuthenticated ? {} : "skip") || [];
  const allProjects = useQuery(api.projects.list, isAuthenticated ? {} : "skip") || [];
  const allLists = useQuery(api.lists.listLists, isAuthenticated ? undefined : "skip") || [];

  // Convex Mutations
  const createNoteMutation = useMutation(api.notes.create);
  const updateNoteMutation = useMutation(api.notes.update);
  const removeNoteMutation = useMutation(api.notes.remove);
  const convertToTaskMutation = useMutation(api.notes.convertToTask);
  const convertToProjectMutation = useMutation(api.notes.convertToProject);

  // Global hotkey 'N' for Zero-Chrome Quick Capture
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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

  const handleCreateNote = useCallback(
    async (text: string, tagIds: Id<"tags">[]) => {
      return await createNoteMutation({
        text,
        tagIds,
      });
    },
    [createNoteMutation]
  );

  const handleUpdateNote = useCallback(
    async (noteId: Id<"notes">, text: string, tagIds: Id<"tags">[]) => {
      await updateNoteMutation({
        noteId,
        patch: {
          text,
          tagIds,
        },
      });
    },
    [updateNoteMutation]
  );

  const handleRemoveNote = useCallback(
    async (noteId: Id<"notes">) => {
      await removeNoteMutation({ noteId });
    },
    [removeNoteMutation]
  );

  return {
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
    notes: (allNotesRaw || []) as NoteItemData[],
    allNotes: (allNotesRaw || []) as NoteItemData[],
    tags: allTags,
    allTags,
    projects: allProjects,
    allProjects,
    lists: allLists,
    allLists,
    handleCreateNote,
    handleUpdateNote,
    handleRemoveNote,
    convertToTask: convertToTaskMutation,
    convertToProject: convertToProjectMutation,
  };
}

