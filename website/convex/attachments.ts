import { internalQuery, mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { getCurrentUserId } from "./lib/currentUser";

/**
 * Generate a short-lived signed upload URL for binary files (images, documents, attachments).
 */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    // Ensure user is authenticated or dev dummy exists
    await getCurrentUserId(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

/**
 * Associate an uploaded file storageId with a task.
 */
export const attachToTask = mutation({
  args: {
    taskId: v.id("tasks"),
    storageId: v.id("_storage"),
    fileName: v.string(),
    fileType: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Task not found or permission denied",
      });
    }

    return await ctx.db.insert("attachments", {
      taskId: args.taskId,
      storageId: args.storageId,
      fileName: args.fileName,
      fileType: args.fileType,
    });
  },
});

/**
 * Associate an uploaded file storageId with a note.
 */
export const attachToNote = mutation({
  args: {
    noteId: v.id("notes"),
    storageId: v.id("_storage"),
    fileName: v.string(),
    fileType: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const note = await ctx.db.get(args.noteId);
    if (!note || note.userId !== userId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Note not found or permission denied",
      });
    }

    return await ctx.db.insert("attachments", {
      noteId: args.noteId,
      storageId: args.storageId,
      fileName: args.fileName,
      fileType: args.fileType,
    });
  },
});

/**
 * Get a temporary downloadable URL for a storageId.
 * Internal because a storageId has no owner; clients use listByTask / listByNote.
 */
export const getUrl = internalQuery({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

/**
 * List attachments for a specific task.
 */
export const listByTask = query({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      return [];
    }

    const attachments = await ctx.db
      .query("attachments")
      .withIndex("by_task", (q) => q.eq("taskId", args.taskId))
      .collect();

    return await Promise.all(
      attachments.map(async (att) => ({
        ...att,
        url: await ctx.storage.getUrl(att.storageId),
      }))
    );
  },
});

/**
 * List attachments for a specific note.
 */
export const listByNote = query({
  args: {
    noteId: v.id("notes"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const note = await ctx.db.get(args.noteId);
    if (!note || note.userId !== userId) {
      return [];
    }

    const attachments = await ctx.db
      .query("attachments")
      .withIndex("by_note", (q) => q.eq("noteId", args.noteId))
      .collect();

    return await Promise.all(
      attachments.map(async (att) => ({
        ...att,
        url: await ctx.storage.getUrl(att.storageId),
      }))
    );
  },
});

/**
 * Delete an attachment record and its underlying storage file.
 */
export const removeAttachment = mutation({
  args: {
    attachmentId: v.id("attachments"),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const attachment = await ctx.db.get(args.attachmentId);
    if (!attachment) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Attachment not found",
      });
    }

    // Verify ownership via parent task or note
    if (attachment.taskId) {
      const task = await ctx.db.get(attachment.taskId);
      if (!task || task.userId !== userId) {
        throw new ConvexError({
          code: "UNAUTHORIZED",
          message: "Permission denied",
        });
      }
    } else if (attachment.noteId) {
      const note = await ctx.db.get(attachment.noteId);
      if (!note || note.userId !== userId) {
        throw new ConvexError({
          code: "UNAUTHORIZED",
          message: "Permission denied",
        });
      }
    }

    // Delete from storage
    try {
      await ctx.storage.delete(attachment.storageId);
    } catch {
      // Storage file might already be removed
    }

    // Delete metadata record
    await ctx.db.delete(args.attachmentId);
  },
});
