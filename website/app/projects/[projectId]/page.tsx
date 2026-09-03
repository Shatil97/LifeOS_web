"use client";

import React, { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id, Doc } from "@/convex/_generated/dataModel";
import { Sidebar, TopBar } from "@/components/shared/layout";
import { ConfirmDialog } from "@/components/shared/overlays";
import {
  ProjectStatusBadge,
  ProjectStatusSelector,
  ProjectCountdownBadge,
  MilestoneList,
  ProjectFormModal,
  ProjectStatus,
  ProjectItemData,
  MilestoneItemData,
} from "@/components/modules/project-components";
import { TaskDetailPanel } from "@/components/modules/task-components";
import { NLPTaskInput } from "@/components/shared/inputs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  FolderGit2,
  Calendar,
  Flag,
  ListTodo,
  CheckSquare,
  Clock,
  Edit2,
  Trash2,
  Plus,
  ArrowLeft,
  BookOpen,
  Kanban,
  List,
  Check,
  MoreHorizontal,
  ChevronRight,
  Sparkles,
  Rocket,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as Id<"projects">;

  // Active section tab inside project detail
  const [activeTab, setActiveTab] = useState<"milestones" | "tasks" | "notes">("tasks");
  const [tasksViewMode, setTasksViewMode] = useState<"list" | "kanban">("list");
  const [selectedTaskId, setSelectedTaskId] = useState<Id<"tasks"> | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [newNoteText, setNewNoteText] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Convex Queries
  const project = useQuery(api.projects.get, { projectId });
  const allProjects = useQuery(api.projects.list, {}) || [];
  const allLists = useQuery(api.lists.listLists) || [];
  const projectTasks = useQuery(api.tasks.listByProject, { projectId }) || [];
  const selectedTask = useQuery(
    api.tasks.get,
    selectedTaskId ? { taskId: selectedTaskId } : "skip"
  );

  // Convex Mutations
  const updateProject = useMutation(api.projects.update);
  const removeProject = useMutation(api.projects.remove);
  const createMilestone = useMutation(api.projects.createMilestone);
  const toggleMilestone = useMutation(api.projects.toggleMilestone);
  const removeMilestone = useMutation(api.projects.removeMilestone);

  const createTask = useMutation(api.tasks.create);
  const updateTask = useMutation(api.tasks.update);
  const removeTask = useMutation(api.tasks.remove);
  const createNote = useMutation(api.notes.create);

  // Project not found / Loading
  if (project === undefined) {
    return (
      <div className="flex h-screen bg-background text-foreground font-sans select-none">
        <Sidebar activeRoute="/projects" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-sm font-mono text-muted-foreground animate-pulse">Loading project details...</div>
        </div>
      </div>
    );
  }

  if (project === null) {
    return (
      <div className="flex h-screen bg-background text-foreground font-sans select-none">
        <Sidebar activeRoute="/projects" />
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <h2 className="text-lg font-bold text-white">Project Not Found</h2>
          <p className="text-xs text-neutral-400">This project may have been removed or does not exist.</p>
          <Link href="/projects">
            <Button variant="outline" className="text-xs gap-1.5 bg-[var(--card-elevated)] border-border">
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Projects Hub
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleStatusChange = async (newStatus: ProjectStatus) => {
    await updateProject({
      projectId,
      patch: { status: newStatus },
    });
  };

  const handleDeleteProject = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDeleteProject = async () => {
    await removeProject({ projectId });
    router.push("/projects");
  };

  const handleAddMilestone = async (title: string, dueDate?: number) => {
    await createMilestone({
      projectId,
      title,
      dueDate,
    });
  };

  const handleToggleMilestone = async (milestoneId: Id<"milestones">) => {
    await toggleMilestone({ milestoneId });
  };

  const handleDeleteMilestone = async (milestoneId: Id<"milestones">) => {
    await removeMilestone({ milestoneId });
  };

  // Quick Task Creation for this Project
  const handleQuickCreateTask = async (
    title: string,
    dateStr?: string,
    priorityStr?: string
  ) => {
    let dueDate: number | undefined;
    if (dateStr) {
      const parsed = new Date(dateStr).getTime();
      if (!isNaN(parsed)) dueDate = parsed;
    }

    const priority =
      priorityStr === "high" ||
      priorityStr === "medium" ||
      priorityStr === "low" ||
      priorityStr === "none"
        ? (priorityStr as "high" | "medium" | "low" | "none")
        : "none";

    await createTask({
      title,
      projectId,
      priority,
      dueDate,
      allDay: true,
    });
  };

  // Quick Note creation attached to project
  const handleAddProjectNote = async () => {
    if (!newNoteText.trim()) return;
    await createNote({
      text: newNoteText.trim(),
    });
    setNewNoteText("");
  };

  const formattedStartDate = project.startDate
    ? new Date(project.startDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const formattedTargetDate = project.targetDate
    ? new Date(project.targetDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden font-sans select-none">
      {/* Primary Sidebar Rail */}
      <Sidebar activeRoute="/projects" />

      {/* Main Detail Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          title={project.name}
          breadcrumbs={[
            { label: "Projects", href: "/projects" },
            { label: project.name },
          ]}
        />

        <div className="flex-1 flex overflow-hidden">
          <main className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
            {/* 1. Project Hero Banner */}
            <div className="p-6 rounded-2xl bg-card border border-border space-y-5 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <ProjectStatusBadge status={project.status} />
                    <ProjectCountdownBadge
                      daysLeft={project.daysLeft}
                      isOverdue={project.isOverdue}
                      targetDate={project.targetDate}
                      status={project.status}
                    />
                  </div>

                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {project.name}
                  </h1>

                  {project.description && (
                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed max-w-3xl">
                      {project.description}
                    </p>
                  )}
                </div>

                {/* Top Action Icons */}
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => setIsEditModalOpen(true)}
                    className="rounded-lg text-xs bg-[var(--card-elevated)] border-border text-neutral-300 hover:text-white gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={handleDeleteProject}
                    className="rounded-lg text-xs text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 p-2"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Date Info + Progress Ring Bar */}
              <div className="pt-4 border-t border-[#222222] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-neutral-400">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>
                      {formattedStartDate || "No start date"} → <strong className="text-neutral-200">{formattedTargetDate || "No target"}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-[11px] font-mono">
                    Milestones: <strong className="text-neutral-200">{project.completedMilestonesCount}/{project.milestonesCount}</strong>
                  </span>
                  <span className="text-[11px] font-mono">
                    Tasks: <strong className="text-neutral-200">{project.completedTasksCount}/{project.tasksCount}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-orange-400 rounded-full transition-all"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <span className="font-mono font-bold text-neutral-200">{project.progress}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Workspace Navigation Tabs */}
            <div className="flex items-center justify-between border-b border-[#222222] pb-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("tasks")}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                    activeTab === "tasks"
                      ? "bg-neutral-800 text-white shadow-xs"
                      : "text-neutral-400 hover:text-neutral-200 hover:bg-card"
                  )}
                >
                  <ListTodo className="w-4 h-4 text-sky-400" />
                  <span>Tasks ({projectTasks.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab("milestones")}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                    activeTab === "milestones"
                      ? "bg-neutral-800 text-white shadow-xs"
                      : "text-neutral-400 hover:text-neutral-200 hover:bg-card"
                  )}
                >
                  <Flag className="w-4 h-4 text-primary" />
                  <span>Milestones ({project.milestones?.length || 0})</span>
                </button>

                <button
                  onClick={() => setActiveTab("notes")}
                  className={cn(
                    "flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                    activeTab === "notes"
                      ? "bg-neutral-800 text-white shadow-xs"
                      : "text-neutral-400 hover:text-neutral-200 hover:bg-card"
                  )}
                >
                  <BookOpen className="w-4 h-4 text-purple-400" />
                  <span>Project Log & Notes ({project.notes?.length || 0})</span>
                </button>
              </div>

              {activeTab === "tasks" && (
                <div className="flex items-center p-0.5 bg-card rounded-lg border border-border">
                  <button
                    onClick={() => setTasksViewMode("list")}
                    className={cn(
                      "p-1.5 rounded-md transition-colors cursor-pointer",
                      tasksViewMode === "list" ? "bg-neutral-800 text-white" : "text-muted-foreground hover:text-neutral-300"
                    )}
                    title="List View"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setTasksViewMode("kanban")}
                    className={cn(
                      "p-1.5 rounded-md transition-colors cursor-pointer",
                      tasksViewMode === "kanban" ? "bg-neutral-800 text-white" : "text-muted-foreground hover:text-neutral-300"
                    )}
                    title="Kanban View"
                  >
                    <Kanban className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* 3. Section Body Content */}

            {/* A. TASKS TAB */}
            {activeTab === "tasks" && (
              <div className="space-y-4">
                {/* Inline Quick Task Creator for this Project */}
                <NLPTaskInput
                  placeholder={`Add task to "${project.name}"... (e.g., Finalize API endpoint tomorrow !high)`}
                  onSubmit={handleQuickCreateTask}
                />

                {projectTasks.length === 0 ? (
                  <div className="p-10 rounded-xl border border-dashed border-border bg-background text-center space-y-2">
                    <CheckSquare className="w-6 h-6 text-muted-foreground mx-auto" />
                    <h4 className="text-sm font-semibold text-neutral-300">No tasks linked yet</h4>
                    <p className="text-xs text-muted-foreground">
                      Use the quick-input bar above to assign tasks directly to this project.
                    </p>
                  </div>
                ) : tasksViewMode === "list" ? (
                  /* Task List View */
                  <div className="space-y-1.5">
                    {projectTasks.map((task) => {
                      const isCompleted = task.status === "completed";
                      const priorityColor =
                        task.priority === "high"
                          ? "text-rose-500 border-rose-500"
                          : task.priority === "medium"
                          ? "text-amber-500 border-amber-500"
                          : task.priority === "low"
                          ? "text-blue-500 border-blue-500"
                          : "text-muted-foreground border-[var(--border-hover)]";

                      return (
                        <div
                          key={task._id}
                          onClick={() => setSelectedTaskId(task._id)}
                          className={cn(
                            "group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer select-none",
                            selectedTaskId === task._id
                              ? "bg-[var(--card-elevated)] border-primary/50 shadow-md"
                              : "bg-card border-border hover:border-[#353535] hover:bg-card"
                          )}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                await updateTask({
                                  taskId: task._id,
                                  patch: {
                                    status: isCompleted ? "open" : "completed",
                                  },
                                });
                              }}
                              className={cn(
                                "w-4.5 h-4.5 rounded-[4px] border-2 flex items-center justify-center transition-all shrink-0 cursor-pointer",
                                isCompleted
                                  ? "bg-neutral-800 border-neutral-700 text-neutral-400"
                                  : priorityColor
                              )}
                            >
                              {isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                            </button>

                            <span
                              className={cn(
                                "text-xs sm:text-sm font-medium truncate",
                                isCompleted ? "line-through text-muted-foreground" : "text-neutral-200"
                              )}
                            >
                              {task.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 text-xs">
                            {task.dueDate && (
                              <span className="font-mono text-[11px] text-neutral-400 flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-muted-foreground" />
                                {new Date(task.dueDate).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                await removeTask({ taskId: task._id });
                              }}
                              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-rose-400 p-1 transition-opacity cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* Task Kanban View (To Do / In Progress / Done) */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Open Tasks Column */}
                    <div className="p-4 rounded-xl bg-card border border-border space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
                        <span>Open / In Progress</span>
                        <Badge variant="secondary" className="font-mono text-[10px]">
                          {projectTasks.filter((t) => t.status === "open").length}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {projectTasks
                          .filter((t) => t.status === "open")
                          .map((task) => (
                            <div
                              key={task._id}
                              onClick={() => setSelectedTaskId(task._id)}
                              className="p-3 rounded-lg bg-card border border-border hover:border-primary/50 transition-all cursor-pointer space-y-2"
                            >
                              <div className="text-xs font-medium text-neutral-200">
                                {task.title}
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                                {task.dueDate ? (
                                  <span>
                                    {new Date(task.dueDate).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                    })}
                                  </span>
                                ) : (
                                  <span />
                                )}
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    await updateTask({
                                      taskId: task._id,
                                      patch: { status: "completed" },
                                    });
                                  }}
                                  className="h-6 px-2 text-[10px] text-emerald-400 hover:bg-emerald-500/10"
                                >
                                  Mark Done
                                </Button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Completed Tasks Column */}
                    <div className="p-4 rounded-xl bg-card border border-border space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold text-neutral-300">
                        <span>Completed</span>
                        <Badge variant="secondary" className="font-mono text-[10px]">
                          {projectTasks.filter((t) => t.status === "completed").length}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {projectTasks
                          .filter((t) => t.status === "completed")
                          .map((task) => (
                            <div
                              key={task._id}
                              onClick={() => setSelectedTaskId(task._id)}
                              className="p-3 rounded-lg bg-card border border-[#222222] opacity-75 hover:opacity-100 transition-all cursor-pointer space-y-2"
                            >
                              <div className="text-xs font-medium text-neutral-400 line-through">
                                {task.title}
                              </div>
                              <div className="flex items-center justify-end">
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    await updateTask({
                                      taskId: task._id,
                                      patch: { status: "open" },
                                    });
                                  }}
                                  className="h-6 px-2 text-[10px] text-neutral-400 hover:text-white"
                                >
                                  Reopen
                                </Button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* B. MILESTONES TAB */}
            {activeTab === "milestones" && (
              <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
                <MilestoneList
                  milestones={(project.milestones || []) as MilestoneItemData[]}
                  onToggle={handleToggleMilestone}
                  onAdd={handleAddMilestone}
                  onDelete={handleDeleteMilestone}
                />
              </div>
            )}

            {/* C. NOTES & LOGS TAB */}
            {activeTab === "notes" && (
              <div className="space-y-4">
                {/* Note composer */}
                <div className="p-4 rounded-xl bg-card border border-border space-y-3">
                  <textarea
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Log progress, paste links, or draft next steps for this project..."
                    rows={3}
                    className="w-full bg-transparent text-xs sm:text-sm text-neutral-200 placeholder:text-muted-foreground outline-none resize-none leading-relaxed"
                  />
                  <div className="flex justify-end pt-2 border-t border-[#222222]">
                    <Button
                      size="xs"
                      onClick={handleAddProjectNote}
                      disabled={!newNoteText.trim()}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg text-xs"
                    >
                      Post Note
                    </Button>
                  </div>
                </div>

                {/* Notes List */}
                <div className="space-y-3">
                  {!project.notes || project.notes.length === 0 ? (
                    <div className="p-10 rounded-xl border border-dashed border-border bg-background text-center text-xs text-muted-foreground">
                      No logs or converted notes yet for this project.
                    </div>
                  ) : (
                    project.notes.map((note: Doc<"notes">) => (
                      <div
                        key={note._id}
                        className="p-4 rounded-xl bg-card border border-border space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span className="font-semibold text-neutral-300">Project Log</span>
                          <span>
                            {note._creationTime
                              ? new Date(note._creationTime).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  hour: "numeric",
                                  minute: "2-digit",
                                })
                              : "Recent"}
                          </span>
                        </div>
                        <p className="text-neutral-200 leading-relaxed whitespace-pre-wrap">
                          {note.text}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </main>

          {/* Right Task Detail Panel (when a task is clicked) */}
          {selectedTask && (
            <TaskDetailPanel
              isOpen={Boolean(selectedTaskId)}
              onClose={() => setSelectedTaskId(null)}
              title={selectedTask.title}
              notes={selectedTask.notes}
              dueDate={selectedTask.dueDate}
              priority={selectedTask.priority}
              listName={
                allLists.find((l: Doc<"lists">) => l._id === selectedTask.listId)?.name || "Inbox"
              }
              projectName={project.name}
              projectId={project._id}
              projectsList={allProjects.map((p: Doc<"projects">) => ({ id: p._id, name: p.name }))}
              onProjectChange={async (pid) => {
                await updateTask({
                  taskId: selectedTask._id,
                  patch: {
                    projectId: pid ? (pid as Id<"projects">) : null,
                  },
                });
              }}
              completed={selectedTask.status === "completed"}
              subtasks={selectedTask.subtasks?.map((st) => ({
                id: st._id,
                text: st.title,
                done: st.status === "completed",
              }))}
              onToggleComplete={async () => {
                await updateTask({
                  taskId: selectedTask._id,
                  patch: {
                    status:
                      selectedTask.status === "completed" ? "open" : "completed",
                  },
                });
              }}
              onDueDateChange={async (ts) => {
                await updateTask({
                  taskId: selectedTask._id,
                  patch: { dueDate: ts ?? null },
                });
              }}
              onPriorityChange={async (p) => {
                await updateTask({
                  taskId: selectedTask._id,
                  patch: { priority: p },
                });
              }}
              onTitleChange={async (t) => {
                await updateTask({
                  taskId: selectedTask._id,
                  patch: { title: t },
                });
              }}
              onNotesChange={async (n) => {
                await updateTask({
                  taskId: selectedTask._id,
                  patch: { notes: n },
                });
              }}
              onDeleteTask={async () => {
                await removeTask({ taskId: selectedTask._id });
                setSelectedTaskId(null);
              }}
            />
          )}
        </div>
      </div>

      {/* Edit Project Modal */}
      <ProjectFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialProject={project as ProjectItemData}
        onSubmit={async (data) => {
          await updateProject({
            projectId,
            patch: {
              name: data.name,
              description: data.description,
              status: data.status,
              startDate: data.startDate,
              targetDate: data.targetDate,
            },
          });
          setIsEditModalOpen(false);
        }}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <ConfirmDialog
            title={`Delete "${project.name}"?`}
            description="Are you sure you want to delete this project? All milestone items will be permanently deleted."
            onCancel={() => setShowDeleteConfirm(false)}
            onConfirm={confirmDeleteProject}
          />
        </div>
      )}
    </div>
  );
}
