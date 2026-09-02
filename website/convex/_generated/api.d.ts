/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as attachments from "../attachments.js";
import type * as auth from "../auth.js";
import type * as calendar from "../calendar.js";
import type * as categories from "../categories.js";
import type * as content from "../content.js";
import type * as crons from "../crons.js";
import type * as focus from "../focus.js";
import type * as folders from "../folders.js";
import type * as habits from "../habits.js";
import type * as http from "../http.js";
import type * as init from "../init.js";
import type * as lib_currentUser from "../lib/currentUser.js";
import type * as lists from "../lists.js";
import type * as notes from "../notes.js";
import type * as projects from "../projects.js";
import type * as reminders from "../reminders.js";
import type * as seed from "../seed.js";
import type * as study from "../study.js";
import type * as tags from "../tags.js";
import type * as tasks from "../tasks.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  attachments: typeof attachments;
  auth: typeof auth;
  calendar: typeof calendar;
  categories: typeof categories;
  content: typeof content;
  crons: typeof crons;
  focus: typeof focus;
  folders: typeof folders;
  habits: typeof habits;
  http: typeof http;
  init: typeof init;
  "lib/currentUser": typeof lib_currentUser;
  lists: typeof lists;
  notes: typeof notes;
  projects: typeof projects;
  reminders: typeof reminders;
  seed: typeof seed;
  study: typeof study;
  tags: typeof tags;
  tasks: typeof tasks;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
