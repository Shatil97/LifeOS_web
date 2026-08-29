import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "fire-due-reminders",
  { minutes: 1 },
  internal.reminders.fireDueReminders
);

export default crons;
