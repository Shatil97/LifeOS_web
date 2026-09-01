import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Scan and fire task reminders every minute
crons.interval(
  "fire-due-reminders",
  { minutes: 1 },
  internal.reminders.fireDueReminders
);

// Scan due spaced-repetition study reviews every hour
crons.interval(
  "check-due-reviews",
  { hours: 1 },
  internal.study.checkDueReviews
);

export default crons;
