import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  // ---------- AUTH ----------
  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    isDummy: v.optional(v.boolean()), // true for the dev-mode seeded user
    categoriesInitialized: v.optional(v.boolean()),
    emailVerificationTime: v.optional(v.number()),
    image: v.optional(v.string()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
  }).index("by_email", ["email"]),

  // ---------- LISTS / FOLDERS ----------
  folders: defineTable({
    userId: v.id("users"),
    name: v.string(),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    order: v.number(),
  }).index("by_user", ["userId"]),

  lists: defineTable({
    userId: v.id("users"),
    folderId: v.optional(v.id("folders")),
    name: v.string(),
    icon: v.optional(v.string()),
    color: v.optional(v.string()),
    order: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_folder", ["folderId"]),

  // ---------- TASKS ----------
  tasks: defineTable({
    userId: v.id("users"),
    listId: v.optional(v.id("lists")),
    projectId: v.optional(v.id("projects")),
    parentTaskId: v.optional(v.id("tasks")), // for subtasks
    title: v.string(),
    notes: v.optional(v.string()),
    priority: v.union(
      v.literal("none"),
      v.literal("low"),
      v.literal("medium"),
      v.literal("high")
    ),
    status: v.union(v.literal("open"), v.literal("completed")),
    startDate: v.optional(v.number()),
    dueDate: v.optional(v.number()),
    dueTime: v.optional(v.string()), // "HH:mm"
    allDay: v.boolean(),
    durationEstimateMin: v.optional(v.number()),
    recurrenceRule: v.optional(v.string()), // RFC5545-style RRULE string
    tagIds: v.array(v.id("tags")),
    order: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_list", ["listId"])
    .index("by_project", ["projectId"])
    .index("by_parent", ["parentTaskId"])
    .index("by_user_due", ["userId", "dueDate"]),

  checklistItems: defineTable({
    taskId: v.id("tasks"),
    text: v.string(),
    done: v.boolean(),
    order: v.number(),
  }).index("by_task", ["taskId"]),

  reminders: defineTable({
    taskId: v.id("tasks"),
    triggerAt: v.number(), // epoch ms
    fired: v.boolean(),
  })
    .index("by_task", ["taskId"])
    .index("by_trigger", ["triggerAt", "fired"]),

  tags: defineTable({
    userId: v.id("users"),
    name: v.string(),
    color: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  attachments: defineTable({
    taskId: v.optional(v.id("tasks")),
    noteId: v.optional(v.id("notes")),
    storageId: v.id("_storage"),
    fileName: v.string(),
    fileType: v.string(),
  })
    .index("by_task", ["taskId"])
    .index("by_note", ["noteId"]),

  savedFilters: defineTable({
    userId: v.id("users"),
    name: v.string(),
    definition: v.string(), // serialized filter JSON
  }).index("by_user", ["userId"]),

  // ---------- HABITS ----------
  habits: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    frequencyType: v.union(
      v.literal("daily"),
      v.literal("weekly_days"),
      v.literal("times_per_week")
    ),
    weekdays: v.optional(v.array(v.number())), // 0-6 (0=Sun, 1=Mon, ..., 6=Sat)
    timesPerWeek: v.optional(v.number()),
    color: v.optional(v.string()),
    icon: v.optional(v.string()),
    timeOfDay: v.optional(
      v.union(
        v.literal("anytime"),
        v.literal("morning"),
        v.literal("afternoon"),
        v.literal("evening")
      )
    ),
    targetCount: v.optional(v.number()),
    targetUnit: v.optional(v.string()),
    order: v.optional(v.number()),
    archived: v.boolean(),
  }).index("by_user", ["userId"]),

  habitCheckins: defineTable({
    habitId: v.id("habits"),
    date: v.string(), // "YYYY-MM-DD"
    done: v.boolean(),
    value: v.optional(v.number()),
    note: v.optional(v.string()),
  })
    .index("by_habit", ["habitId"])
    .index("by_habit_date", ["habitId", "date"]),

  // ---------- POMODORO / FOCUS ----------
  focusSessions: defineTable({
    userId: v.id("users"),
    taskId: v.optional(v.id("tasks")),
    startedAt: v.number(),
    endedAt: v.optional(v.number()),
    durationSec: v.optional(v.number()),
    targetDurationSec: v.optional(v.number()),
    type: v.union(
      v.literal("work"),
      v.literal("break"),
      v.literal("short_break"),
      v.literal("long_break")
    ),
    status: v.optional(
      v.union(
        v.literal("completed"),
        v.literal("abandoned"),
        v.literal("running"),
        v.literal("paused")
      )
    ),
    notes: v.optional(v.string()),
    ambientSound: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_task", ["taskId"]),

  // ---------- PROJECTS ----------
  projects: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("idea"),
      v.literal("planning"),
      v.literal("active"),
      v.literal("paused"),
      v.literal("shipped"),
      v.literal("archived")
    ),
    startDate: v.optional(v.number()),
    targetDate: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["userId", "status"]),

  milestones: defineTable({
    projectId: v.id("projects"),
    title: v.string(),
    dueDate: v.optional(v.number()),
    done: v.boolean(),
    order: v.number(),
  }).index("by_project", ["projectId"]),

  // ---------- NOTES / IDEAS ----------
  notes: defineTable({
    userId: v.id("users"),
    text: v.string(),
    tagIds: v.array(v.id("tags")),
    convertedToTaskId: v.optional(v.id("tasks")),
    convertedToProjectId: v.optional(v.id("projects")),
  }).index("by_user", ["userId"]),

  // ---------- STUDY MANAGEMENT ----------
  trimesters: defineTable({
    userId: v.id("users"),
    name: v.string(),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    archived: v.boolean(),
  }).index("by_user", ["userId"]),

  courses: defineTable({
    trimesterId: v.id("trimesters"),
    userId: v.id("users"),
    code: v.string(),
    name: v.string(),
    credit: v.number(),
  })
    .index("by_trimester", ["trimesterId"])
    .index("by_user", ["userId"]),

  exams: defineTable({
    courseId: v.id("courses"),
    type: v.union(v.literal("mid"), v.literal("final"), v.literal("ct")),
    label: v.optional(v.string()), // e.g. "CT-1", "CT-2" when type = ct
    date: v.optional(v.number()),
  }).index("by_course", ["courseId"]),

  topics: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    studied: v.boolean(),
    studiedAt: v.optional(v.number()),
  }).index("by_course", ["courseId"]),

  // many-to-many: which exam(s) a topic belongs to
  examTopics: defineTable({
    examId: v.id("exams"),
    topicId: v.id("topics"),
  })
    .index("by_exam", ["examId"])
    .index("by_topic", ["topicId"]),

  reviewSchedules: defineTable({
    topicId: v.id("topics"),
    intervalDays: v.number(), // 1, 3, 7, 14, 30
    dueAt: v.number(),
    done: v.boolean(),
    doneAt: v.optional(v.number()),
  })
    .index("by_topic", ["topicId"])
    .index("by_due", ["dueAt", "done"]),

  // ---------- CONTENT MANAGEMENT ----------
  socialAccounts: defineTable({
    userId: v.id("users"),
    platform: v.string(),
    handle: v.string(),
    purpose: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  contentItems: defineTable({
    userId: v.id("users"),
    accountId: v.id("socialAccounts"),
    title: v.string(),
    status: v.union(
      v.literal("idea"),
      v.literal("drafting"),
      v.literal("scheduled"),
      v.literal("posted")
    ),
    scheduledAt: v.optional(v.number()),
    body: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_account", ["accountId"])
    .index("by_status", ["userId", "status"]),

  // ---------- CALENDAR EVENTS ----------
  calendarEvents: defineTable({
    userId: v.id("users"),
    title: v.string(),
    description: v.optional(v.string()),
    location: v.optional(v.string()),
    startDate: v.number(), // epoch ms
    endDate: v.optional(v.number()), // epoch ms
    startTime: v.optional(v.string()), // "HH:mm"
    endTime: v.optional(v.string()), // "HH:mm"
    allDay: v.boolean(),
    colorTheme: v.optional(v.string()),
    tag: v.optional(v.string()),
    attachment: v.optional(v.string()),
    bulletPoints: v.optional(v.array(v.string())),
    icon: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "startDate"]),

  // ---------- CALENDAR CATEGORIES ----------
  calendarCategories: defineTable({
    userId: v.id("users"),
    name: v.string(),
    color: v.string(),
    icon: v.optional(v.string()),
    isDefault: v.optional(v.boolean()),
  })
    .index("by_user", ["userId"]),
});
