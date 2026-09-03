"use client";

import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export function useProjects(projectId?: Id<"projects">) {
  const { isAuthenticated } = useConvexAuth();
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<
    string | "all"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Convex Queries
  const allProjectsRaw = useQuery(api.projects.list, isAuthenticated ? {} : "skip") || [];
  const singleProjectData = useQuery(
    api.projects.get,
    projectId ? { projectId } : "skip"
  );
  const projectTasksRaw = useQuery(
    api.tasks.listByProject,
    projectId ? { projectId } : "skip"
  );

  // Convex Mutations
  const createProjectMutation = useMutation(api.projects.create);
  const updateProjectMutation = useMutation(api.projects.update);
  const removeProjectMutation = useMutation(api.projects.remove);
  const createMilestoneMutation = useMutation(api.projects.createMilestone);
  const updateMilestoneMutation = useMutation(api.projects.updateMilestone);
  const toggleMilestoneMutation = useMutation(api.projects.toggleMilestone);
  const removeMilestoneMutation = useMutation(api.projects.removeMilestone);

  // Filtered projects
  const displayedProjects = useMemo(() => {
    let items = allProjectsRaw;
    if (selectedStatusFilter !== "all") {
      items = items.filter((p) => p.status === selectedStatusFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }
    return items;
  }, [allProjectsRaw, selectedStatusFilter, searchQuery]);

  return {
    selectedStatusFilter,
    setSelectedStatusFilter,
    searchQuery,
    setSearchQuery,
    projects: displayedProjects,
    allProjects: allProjectsRaw,
    singleProject: singleProjectData,
    milestones: singleProjectData?.milestones || [],
    projectTasks: projectTasksRaw || [],
    createProject: createProjectMutation,
    updateProject: updateProjectMutation,
    removeProject: removeProjectMutation,
    createMilestone: createMilestoneMutation,
    updateMilestone: updateMilestoneMutation,
    toggleMilestone: toggleMilestoneMutation,
    removeMilestone: removeMilestoneMutation,
  };
}

