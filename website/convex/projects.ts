import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";
import { Doc, Id } from "./_generated/dataModel";

export const projectStatusValidator = v.union(
  v.literal("idea"),
  v.literal("planning"),
  v.literal("active"),
  v.literal("paused"),
  v.literal("shipped"),
  v.literal("archived")
);

// --------------------------------------------------------------------------
// Queries
// --------------------------------------------------------------------------

export const list = query({
  args: {
    status: v.optional(projectStatusValidator),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    let projects: Doc<"projects">[];
    if (args.status) {
      projects = await ctx.db
        .query("projects")
        .withIndex("by_status", (q) =>
          q.eq("userId", userId).eq("status", args.status!)
        )
        .collect();
    } else {
      projects = await ctx.db
        .query("projects")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
    }

    // Enrich each project with milestones & task progress counts
    const enrichedProjects = await Promise.all(
      projects.map(async (project) => {
        const milestones = await ctx.db
          .query("milestones")
          .withIndex("by_project", (q) => q.eq("projectId", project._id))
          .collect();

        const tasks = await ctx.db
          .query("tasks")
          .withIndex("by_project", (q) => q.eq("projectId", project._id))
          .collect();

        const totalMilestones = milestones.length;
        const completedMilestones = milestones.filter((m) => m.done).length;

        const totalTasks = tasks.length;
        const completedTasks = tasks.filter((t) => t.status === "completed").length;

        // Progress computation: weighted average of milestones and tasks if both exist
        let progress = 0;
        if (totalMilestones > 0 && totalTasks > 0) {
          const milestoneProgress = (completedMilestones / totalMilestones) * 100;
          const taskProgress = (completedTasks / totalTasks) * 100;
          progress = Math.round((milestoneProgress * 0.4) + (taskProgress * 0.6));
        } else if (totalMilestones > 0) {
          progress = Math.round((completedMilestones / totalMilestones) * 100);
        } else if (totalTasks > 0) {
          progress = Math.round((completedTasks / totalTasks) * 100);
        }

        // Days remaining / countdown calculation
        let daysLeft: number | null = null;
        let isOverdue = false;
        if (project.targetDate) {
          const now = Date.now();
          const diffMs = project.targetDate - now;
          daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
          if (daysLeft < 0 && project.status !== "shipped" && project.status !== "archived") {
            isOverdue = true;
          }
        }

        return {
          ...project,
          milestonesCount: totalMilestones,
          completedMilestonesCount: completedMilestones,
          tasksCount: totalTasks,
          completedTasksCount: completedTasks,
          progress,
          daysLeft,
          isOverdue,
        };
      })
    );

    return enrichedProjects;
  },
});

export const get = query({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const project = await ctx.db.get(args.projectId);

    if (!project || project.userId !== userId) {
      return null;
    }

    // Retrieve milestones sorted by order
    const milestones = await ctx.db
      .query("milestones")
      .withIndex("by_project", (q) => q.eq("projectId", project._id))
      .collect();
    milestones.sort((a, b) => a.order - b.order);

    // Retrieve linked tasks
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_project", (q) => q.eq("projectId", project._id))
      .collect();

    // Retrieve any notes converted to or referencing this project
    const notes = await ctx.db
      .query("notes")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("convertedToProjectId"), project._id))
      .collect();

    const totalMilestones = milestones.length;
    const completedMilestones = milestones.filter((m) => m.done).length;

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "completed").length;

    let progress = 0;
    if (totalMilestones > 0 && totalTasks > 0) {
      const milestoneProgress = (completedMilestones / totalMilestones) * 100;
      const taskProgress = (completedTasks / totalTasks) * 100;
      progress = Math.round((milestoneProgress * 0.4) + (taskProgress * 0.6));
    } else if (totalMilestones > 0) {
      progress = Math.round((completedMilestones / totalMilestones) * 100);
    } else if (totalTasks > 0) {
      progress = Math.round((completedTasks / totalTasks) * 100);
    }

    let daysLeft: number | null = null;
    let isOverdue = false;
    if (project.targetDate) {
      const now = Date.now();
      const diffMs = project.targetDate - now;
      daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (daysLeft < 0 && project.status !== "shipped" && project.status !== "archived") {
        isOverdue = true;
      }
    }

    return {
      ...project,
      milestones,
      tasks,
      notes,
      milestonesCount: totalMilestones,
      completedMilestonesCount: completedMilestones,
      tasksCount: totalTasks,
      completedTasksCount: completedTasks,
      progress,
      daysLeft,
      isOverdue,
    };
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getCurrentUserId(ctx);
    const allProjects = await ctx.db
      .query("projects")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const activeCount = allProjects.filter((p) => p.status === "active").length;
    const planningCount = allProjects.filter((p) => p.status === "planning").length;
    const ideaCount = allProjects.filter((p) => p.status === "idea").length;
    const pausedCount = allProjects.filter((p) => p.status === "paused").length;
    const shippedCount = allProjects.filter((p) => p.status === "shipped").length;
    const archivedCount = allProjects.filter((p) => p.status === "archived").length;

    return {
      total: allProjects.length,
      active: activeCount,
      planning: planningCount,
      idea: ideaCount,
      paused: pausedCount,
      shipped: shippedCount,
      archived: archivedCount,
    };
  },
});

// --------------------------------------------------------------------------
// Project Mutations
// --------------------------------------------------------------------------

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    status: v.optional(projectStatusValidator),
    startDate: v.optional(v.number()),
    targetDate: v.optional(v.number()),
    milestones: v.optional(
      v.array(
        v.object({
          title: v.string(),
          dueDate: v.optional(v.number()),
        })
      )
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const projectId = await ctx.db.insert("projects", {
      userId,
      name: args.name.trim(),
      description: args.description?.trim(),
      status: args.status ?? "planning",
      startDate: args.startDate,
      targetDate: args.targetDate,
    });

    // Optionally insert initial milestones
    if (args.milestones && args.milestones.length > 0) {
      for (let i = 0; i < args.milestones.length; i++) {
        const m = args.milestones[i];
        if (m.title.trim()) {
          await ctx.db.insert("milestones", {
            projectId,
            title: m.title.trim(),
            dueDate: m.dueDate,
            done: false,
            order: i,
          });
        }
      }
    }

    return projectId;
  },
});

export const update = mutation({
  args: {
    projectId: v.id("projects"),
    patch: v.object({
      name: v.optional(v.string()),
      description: v.optional(v.union(v.string(), v.null())),
      status: v.optional(projectStatusValidator),
      startDate: v.optional(v.union(v.number(), v.null())),
      targetDate: v.optional(v.union(v.number(), v.null())),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const project = await ctx.db.get(args.projectId);

    if (!project || project.userId !== userId) {
      throw new Error("Project not found or unauthorized");
    }

    const updates: Partial<Doc<"projects">> = {};
    if (args.patch.name !== undefined) updates.name = args.patch.name.trim();
    if (args.patch.description !== undefined)
      updates.description = args.patch.description === null ? undefined : args.patch.description.trim();
    if (args.patch.status !== undefined) updates.status = args.patch.status;
    if (args.patch.startDate !== undefined)
      updates.startDate = args.patch.startDate === null ? undefined : args.patch.startDate;
    if (args.patch.targetDate !== undefined)
      updates.targetDate = args.patch.targetDate === null ? undefined : args.patch.targetDate;

    await ctx.db.patch(args.projectId, updates);
    return args.projectId;
  },
});

export const remove = mutation({
  args: {
    projectId: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const project = await ctx.db.get(args.projectId);

    if (!project || project.userId !== userId) {
      throw new Error("Project not found or unauthorized");
    }

    // 1. Delete all milestones under this project
    const milestones = await ctx.db
      .query("milestones")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    for (const milestone of milestones) {
      await ctx.db.delete(milestone._id);
    }

    // 2. Unlink tasks from this project (keep the tasks, just remove projectId)
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();
    for (const task of tasks) {
      await ctx.db.patch(task._id, { projectId: undefined });
    }

    // 3. Delete the project
    await ctx.db.delete(args.projectId);
  },
});

// --------------------------------------------------------------------------
// Milestone Mutations
// --------------------------------------------------------------------------

export const createMilestone = mutation({
  args: {
    projectId: v.id("projects"),
    title: v.string(),
    dueDate: v.optional(v.number()),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const project = await ctx.db.get(args.projectId);

    if (!project || project.userId !== userId) {
      throw new Error("Project not found or unauthorized");
    }

    const existingMilestones = await ctx.db
      .query("milestones")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    const order = args.order !== undefined ? args.order : existingMilestones.length;

    const milestoneId = await ctx.db.insert("milestones", {
      projectId: args.projectId,
      title: args.title.trim(),
      dueDate: args.dueDate,
      done: false,
      order,
    });

    return milestoneId;
  },
});

export const updateMilestone = mutation({
  args: {
    milestoneId: v.id("milestones"),
    patch: v.object({
      title: v.optional(v.string()),
      dueDate: v.optional(v.union(v.number(), v.null())),
      done: v.optional(v.boolean()),
      order: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const milestone = await ctx.db.get(args.milestoneId);
    if (!milestone) {
      throw new Error("Milestone not found");
    }

    const project = await ctx.db.get(milestone.projectId);
    if (!project || project.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const updates: Partial<Doc<"milestones">> = {};
    if (args.patch.title !== undefined) updates.title = args.patch.title.trim();
    if (args.patch.dueDate !== undefined)
      updates.dueDate = args.patch.dueDate === null ? undefined : args.patch.dueDate;
    if (args.patch.done !== undefined) updates.done = args.patch.done;
    if (args.patch.order !== undefined) updates.order = args.patch.order;

    await ctx.db.patch(args.milestoneId, updates);
    return args.milestoneId;
  },
});

export const toggleMilestone = mutation({
  args: {
    milestoneId: v.id("milestones"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const milestone = await ctx.db.get(args.milestoneId);
    if (!milestone) {
      throw new Error("Milestone not found");
    }

    const project = await ctx.db.get(milestone.projectId);
    if (!project || project.userId !== userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.patch(args.milestoneId, {
      done: !milestone.done,
    });

    return !milestone.done;
  },
});

export const removeMilestone = mutation({
  args: {
    milestoneId: v.id("milestones"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const milestone = await ctx.db.get(args.milestoneId);
    if (!milestone) {
      throw new Error("Milestone not found");
    }

    const project = await ctx.db.get(milestone.projectId);
    if (!project || project.userId !== userId) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.milestoneId);
  },
});
