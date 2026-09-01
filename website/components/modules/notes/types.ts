import { Id, Doc } from "@/convex/_generated/dataModel";

export interface NoteItemData {
  _id: Id<"notes">;
  text: string;
  tagIds: Id<"tags">[];
  tags: Doc<"tags">[];
  convertedToTaskId?: Id<"tasks">;
  convertedToProjectId?: Id<"projects">;
  convertedTask?: { _id: Id<"tasks">; title: string; status: string } | null;
  convertedProject?: { _id: Id<"projects">; name: string; status: string } | null;
  _creationTime?: number;
}
