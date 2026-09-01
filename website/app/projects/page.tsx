"use client";

import React, { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Sidebar, TopBar } from "@/components/shared/layout";
import { ConfirmDialog } from "@/components/shared/overlays";
import {
  ProjectCard,
  ProjectFormModal,
  ProjectStatus,
  ProjectItemData,
  PROJECT_STATUS_CONFIG,
  ProjectStatusBadge,
} from "@/components/modules/project-components";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Briefcase,
  Search,
  Plus,
  Grid,
  List,
  Sparkles,
  Rocket,
  Lightbulb,
  FolderGit2,
  Calendar,
  CheckCircle2,
  Filter,
  ArrowUpDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function ProjectsPage() {
  const [activeStatusTab, setActiveStatusTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItemData | null>(null);

  // Convex Queries
  const allProjects = useQuery(api.projects.list, {}) || [];
  const stats = useQuery(api.projects.getStats, {}) || {
    total: 0,
    active: 0,
    planning: 0,
    idea: 0,
    paused: 0,
    shipped: 0,
    archived: 0,
  };

  // Convex Mutations
  const createProject = useMutation(api.projects.create);
  const updateProject = useMutation(api.projects.update);
  const removeProject = useMutation(api.projects.remove);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    let list = allProjects as ProjectItemData[];

    if (activeStatusTab !== "all") {
      list = list.filter((p) => p.status === activeStatusTab);
    }

    if (searchQuery.trim()) {
      const term = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          (p.description && p.description.toLowerCase().includes(term))
      );
    }

    return list;
  }, [allProjects, activeStatusTab, searchQuery]);

  const handleSaveProject = async (data: {
    name: string;
    description?: string;
    status: ProjectStatus;
    startDate?: number;
    targetDate?: number;
  }) => {
    if (editingProject) {
      await updateProject({
        projectId: editingProject._id,
        patch: {
          name: data.name,
          description: data.description,
          status: data.status,
          startDate: data.startDate,
          targetDate: data.targetDate,
        },
      });
      setEditingProject(null);
    } else {
      await createProject({
        name: data.name,
        description: data.description,
        status: data.status,
        startDate: data.startDate,
        targetDate: data.targetDate,
      });
    }
  };

  const [deletingProjectId, setDeletingProjectId] = useState<Id<"projects"> | null>(null);

  const handleDeleteProject = (projectId: Id<"projects">) => {
    setDeletingProjectId(projectId);
  };

  const confirmDeleteProject = async () => {
    if (deletingProjectId) {
      await removeProject({ projectId: deletingProjectId });
      setDeletingProjectId(null);
    }
  };

  const statusTabs = [
    { id: "all", label: "All Projects", count: stats.total },
    { id: "active", label: "Active", count: stats.active },
    { id: "planning", label: "Planning", count: stats.planning },
    { id: "idea", label: "Ideas", count: stats.idea },
    { id: "paused", label: "Paused", count: stats.paused },
    { id: "shipped", label: "Shipped", count: stats.shipped },
    { id: "archived", label: "Archived", count: stats.archived },
  ];

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans select-none">
      {/* Primary Navigation Rail */}
      <Sidebar activeRoute="/projects" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar title="Projects Workspace" />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. Header & Summary Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
                <Briefcase className="w-6 h-6 text-primary" />
                Projects & Initiatives
              </h1>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                Manage high-level project lifecycles, milestones, deliverables, and roadmaps.
              </p>
            </div>

            <Button
              onClick={() => {
                setEditingProject(null);
                setIsCreateModalOpen(true);
              }}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl gap-2 shadow-lg shadow-primary/20 shrink-0 cursor-pointer text-xs sm:text-sm"
            >
              <Plus className="w-4 h-4" /> New Project
            </Button>
          </div>

          {/* 2. Top Stats Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-xl bg-card border border-border space-y-1">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Active Projects</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="text-2xl font-black text-white font-mono">{stats.active}</div>
            </div>

            <div className="p-4 rounded-xl bg-card border border-border space-y-1">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>In Planning</span>
                <span className="w-2 h-2 rounded-full bg-sky-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">{stats.planning}</div>
            </div>

            <div className="p-4 rounded-xl bg-card border border-border space-y-1">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Ideas & Concepts</span>
                <span className="w-2 h-2 rounded-full bg-purple-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">{stats.idea}</div>
            </div>

            <div className="p-4 rounded-xl bg-card border border-border space-y-1">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>Shipped / Completed</span>
                <Rocket className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">{stats.shipped}</div>
            </div>
          </div>

          {/* 3. Filter Controls: Tabs + Search + View Mode */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar pb-1 sm:pb-0">
              {statusTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveStatusTab(tab.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                    activeStatusTab === tab.id
                      ? "bg-neutral-800 text-white shadow-xs"
                      : "text-neutral-400 hover:text-neutral-200 hover:bg-[var(--card-elevated)]"
                  )}
                >
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span
                      className={cn(
                        "px-1.5 py-0.2 rounded-full text-[10px] font-mono",
                        activeStatusTab === tab.id
                          ? "bg-neutral-700 text-neutral-200"
                          : "bg-neutral-800 text-muted-foreground"
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Search & Grid/List toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative w-full sm:w-48">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  className="pl-8 h-8 text-xs bg-card border-border text-neutral-200 rounded-lg placeholder:text-muted-foreground"
                />
              </div>

              <div className="flex items-center p-0.5 bg-card rounded-lg border border-border">
                <button
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "p-1.5 rounded-md transition-colors cursor-pointer",
                    viewMode === "grid" ? "bg-neutral-800 text-white" : "text-muted-foreground hover:text-neutral-300"
                  )}
                  title="Grid View"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "p-1.5 rounded-md transition-colors cursor-pointer",
                    viewMode === "list" ? "bg-neutral-800 text-white" : "text-muted-foreground hover:text-neutral-300"
                  )}
                  title="List View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 4. Projects Display: Grid or List */}
          {filteredProjects.length === 0 ? (
            <div className="p-12 rounded-2xl border border-dashed border-border bg-background text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <FolderGit2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-neutral-200">No projects found</h3>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                {searchQuery
                  ? "No projects match your search query."
                  : activeStatusTab !== "all"
                  ? `No projects currently in the "${activeStatusTab}" status.`
                  : "Get started by creating your first project, or convert an idea from your Notes inbox."}
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <Button
                  onClick={() => {
                    setEditingProject(null);
                    setIsCreateModalOpen(true);
                  }}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Project
                </Button>
                <Link href="/notes">
                  <Button
                    variant="outline"
                    className="bg-transparent border-border text-neutral-300 hover:text-white rounded-xl text-xs"
                  >
                    View Notes & Ideas
                  </Button>
                </Link>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onEdit={(p) => {
                    setEditingProject(p);
                    setIsCreateModalOpen(true);
                  }}
                  onDelete={handleDeleteProject}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredProjects.map((project) => (
                <Link
                  key={project._id}
                  href={`/projects/${project._id}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-card border border-border hover:border-[var(--border-hover)] transition-all gap-4"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <ProjectStatusBadge status={project.status} />
                      <h3 className="text-sm font-bold text-neutral-100 group-hover:text-primary transition-colors truncate">
                        {project.name}
                      </h3>
                    </div>
                    {project.description && (
                      <p className="text-xs text-neutral-400 line-clamp-1">
                        {project.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    <div className="flex items-center gap-4 text-xs text-neutral-400">
                      <span>
                        Milestones: <strong className="text-neutral-200">{project.completedMilestonesCount}/{project.milestonesCount}</strong>
                      </span>
                      <span>
                        Tasks: <strong className="text-neutral-200">{project.completedTasksCount}/{project.tasksCount}</strong>
                      </span>
                    </div>

                    <div className="w-28 space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-neutral-400">
                        <span>Progress</span>
                        <span className="text-neutral-200 font-bold">{project.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Project Create / Edit Modal */}
      <ProjectFormModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingProject(null);
        }}
        initialProject={editingProject}
        onSubmit={handleSaveProject}
      />

      {/* Delete Confirmation Modal */}
      {deletingProjectId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <ConfirmDialog
            title="Delete Project?"
            description="Are you sure you want to delete this project? Milestone items will be deleted, and linked tasks will be unassigned."
            onCancel={() => setDeletingProjectId(null)}
            onConfirm={confirmDeleteProject}
          />
        </div>
      )}
    </div>
  );
}
