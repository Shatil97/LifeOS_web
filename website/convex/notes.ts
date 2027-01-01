import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { assertOwned, getCurrentUserId } from "./lib/currentUser";
import { Doc, Id } from "./_generated/dataModel";

export const priorityValidator = v.union(
  v.literal("none"),
  v.literal("low"),
  v.literal("medium"),
  v.literal("high")
);

// --------------------------------------------------------------------------
// Queries
// --------------------------------------------------------------------------

export const list = query({
  args: {
    tagId: v.optional(v.id("tags")),
    search: v.optional(v.string()),
    filter: v.optional(
      v.union(
        v.literal("all"),
        v.literal("unconverted"),
        v.literal("converted_tasks"),
        v.literal("converted_projects")
      )
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);

    const notes = await ctx.db
      .query("notes")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    // Fetch all user tags once for efficient mapping
    const userTags = await ctx.db
      .query("tags")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const tagMap = new Map<string, Doc<"tags">>(
      userTags.map((tag) => [tag._id.toString(), tag])
    );

    // Enrich each note with tag records and converted entity previews
    const enrichedNotes = await Promise.all(
      notes.map(async (note) => {
        const resolvedTags = note.tagIds
          .map((id) => tagMap.get(id.toString()))
          .filter((t): t is Doc<"tags"> => t !== undefined);

        let convertedTask: { _id: Id<"tasks">; title: string; status: string } | null = null;
        if (note.convertedToTaskId) {
          const task = await ctx.db.get(note.convertedToTaskId);
          if (task) {
            convertedTask = {
              _id: task._id,
              title: task.title,
              status: task.status,
            };
          }
        }

        let convertedProject: { _id: Id<"projects">; name: string; status: string } | null = null;
        if (note.convertedToProjectId) {
          const project = await ctx.db.get(note.convertedToProjectId);
          if (project) {
            convertedProject = {
              _id: project._id,
              name: project.name,
              status: project.status,
            };
          }
        }

        return {
          ...note,
          tags: resolvedTags,
          convertedTask,
          convertedProject,
        };
      })
    );

    let filtered = enrichedNotes;

    // Filter by tag
    if (args.tagId) {
      filtered = filtered.filter((n) => n.tagIds.includes(args.tagId!));
    }

    // Filter by conversion type
    if (args.filter === "unconverted") {
      filtered = filtered.filter((n) => !n.convertedToTaskId && !n.convertedToProjectId);
    } else if (args.filter === "converted_tasks") {
      filtered = filtered.filter((n) => Boolean(n.convertedToTaskId));
    } else if (args.filter === "converted_projects") {
      filtered = filtered.filter((n) => Boolean(n.convertedToProjectId));
    }

    // Filter by search text
    if (args.search && args.search.trim()) {
      const term = args.search.toLowerCase().trim();
      filtered = filtered.filter((n) =>
        n.text.toLowerCase().includes(term) ||
        n.tags.some((t) => t.name.toLowerCase().includes(term))
      );
    }

    return filtered;
  },
});

export const get = query({
  args: {
    noteId: v.id("notes"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const note = await ctx.db.get(args.noteId);

    if (!note || note.userId !== userId) {
      return null;
    }

    const resolvedTags = await Promise.all(
      note.tagIds.map((id) => ctx.db.get(id))
    );
    const tags = resolvedTags.filter((t): t is Doc<"tags"> => t !== null && t.userId === userId);

    let convertedTask: Doc<"tasks"> | null = null;
    if (note.convertedToTaskId) {
      convertedTask = await ctx.db.get(note.convertedToTaskId);
    }

    let convertedProject: Doc<"projects"> | null = null;
    if (note.convertedToProjectId) {
      convertedProject = await ctx.db.get(note.convertedToProjectId);
    }

    return {
      ...note,
      tags,
      convertedTask,
      convertedProject,
    };
  },
});

// --------------------------------------------------------------------------
// Mutations
// --------------------------------------------------------------------------

export const create = mutation({
  args: {
    text: v.string(),
    tagIds: v.optional(v.array(v.id("tags"))),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const text = args.text.trim();
    if (!text) {
      throw new Error("Note content cannot be empty");
    }

    const noteId = await ctx.db.insert("notes", {
      userId,
      text,
      tagIds: args.tagIds ?? [],
    });

    return noteId;
  },
});

export const update = mutation({
  args: {
    noteId: v.id("notes"),
    patch: v.object({
      text: v.optional(v.string()),
      tagIds: v.optional(v.array(v.id("tags"))),
    }),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const note = await ctx.db.get(args.noteId);

    if (!note || note.userId !== userId) {
      throw new Error("Note not found or unauthorized");
    }

    const updates: Partial<Doc<"notes">> = {};
    if (args.patch.text !== undefined) updates.text = args.patch.text.trim();
    if (args.patch.tagIds !== undefined) updates.tagIds = args.patch.tagIds;

    await ctx.db.patch(args.noteId, updates);
    return args.noteId;
  },
});

export const remove = mutation({
  args: {
    noteId: v.id("notes"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const note = await ctx.db.get(args.noteId);

    if (!note || note.userId !== userId) {
      throw new Error("Note not found or unauthorized");
    }

    await ctx.db.delete(args.noteId);
  },
});

// --------------------------------------------------------------------------
// Conversion Pipelines
// --------------------------------------------------------------------------

export const convertToTask = mutation({
  args: {
    noteId: v.id("notes"),
    listId: v.optional(v.id("lists")),
    projectId: v.optional(v.id("projects")),
    priority: v.optional(priorityValidator),
    dueDate: v.optional(v.number()),
    dueTime: v.optional(v.string()),
    customTitle: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const note = await ctx.db.get(args.noteId);

    if (!note || note.userId !== userId) {
      throw new Error("Note not found or unauthorized");
    }

    await assertOwned(ctx, userId, [args.listId, args.projectId]);

    // Split text into first line (title) and remaining lines (description/notes)
    const lines = note.text.trim().split("\n");
    const autoTitle = lines[0]?.trim() || "Untitled Task";
    const title = args.customTitle?.trim() || autoTitle;
    const bodyNotes = lines.length > 1 ? lines.slice(1).join("\n").trim() : undefined;

    // Calculate order
    const userTasks = await ctx.db
      .query("tasks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const order = userTasks.length;

    // Create the task linked to this note's tagIds
    const taskId = await ctx.db.insert("tasks", {
      userId,
      title,
      notes: bodyNotes,
      listId: args.listId,
      projectId: args.projectId,
      priority: args.priority ?? "none",
      status: "open",
      dueDate: args.dueDate,
      dueTime: args.dueTime,
      allDay: !args.dueTime,
      tagIds: note.tagIds,
      order,
    });

    // Mark note as converted to task
    await ctx.db.patch(args.noteId, {
      convertedToTaskId: taskId,
    });

    return {
      taskId,
      noteId: args.noteId,
      title,
    };
  },
});

export const convertToProject = mutation({
  args: {
    noteId: v.id("notes"),
    status: v.optional(
      v.union(
        v.literal("idea"),
        v.literal("planning"),
        v.literal("active"),
        v.literal("paused"),
        v.literal("shipped"),
        v.literal("archived")
      )
    ),
    targetDate: v.optional(v.number()),
    startDate: v.optional(v.number()),
    customName: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const note = await ctx.db.get(args.noteId);

    if (!note || note.userId !== userId) {
      throw new Error("Note not found or unauthorized");
    }

    // Split text into name and description
    const lines = note.text.trim().split("\n");
    const autoName = lines[0]?.trim() || "Untitled Project";
    const name = args.customName?.trim() || autoName;
    const description = lines.length > 1 ? lines.slice(1).join("\n").trim() : undefined;

    const projectId = await ctx.db.insert("projects", {
      userId,
      name,
      description,
      status: args.status ?? "planning",
      startDate: args.startDate ?? Date.now(),
      targetDate: args.targetDate,
    });

    // Mark note as converted to project
    await ctx.db.patch(args.noteId, {
      convertedToProjectId: projectId,
    });

    return {
      projectId,
      noteId: args.noteId,
      name,
    };
  },
});
