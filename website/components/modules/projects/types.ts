import { Id } from "@/convex/_generated/dataModel";
import {
  Calendar,
  PlayCircle,
  PauseCircle,
  Rocket,
  Archive,
  Lightbulb,
} from "lucide-react";

export type ProjectStatus =
  | "idea"
  | "planning"
  | "active"
  | "paused"
  | "shipped"
  | "archived";

export interface ProjectItemData {
  _id: Id<"projects">;
  name: string;
  description?: string;
  status: ProjectStatus;
  startDate?: number;
  targetDate?: number;
  milestonesCount?: number;
  completedMilestonesCount?: number;
  tasksCount?: number;
  completedTasksCount?: number;
  progress?: number;
  daysLeft?: number | null;
  isOverdue?: boolean;
  _creationTime?: number;
}

export interface MilestoneItemData {
  _id: Id<"milestones">;
  projectId: Id<"projects">;
  title: string;
  dueDate?: number;
  done: boolean;
  order: number;
}

export const PROJECT_STATUS_CONFIG: Record<
  ProjectStatus,
  {
    label: string;
    bg: string;
    text: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  idea: {
    label: "Idea",
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "border-purple-500/25",
    icon: Lightbulb,
  },
  planning: {
    label: "Planning",
    bg: "bg-sky-500/10",
    text: "text-sky-400",
    border: "border-sky-500/25",
    icon: Calendar,
  },
  active: {
    label: "Active",
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/25",
    icon: PlayCircle,
  },
  paused: {
    label: "Paused",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/25",
    icon: PauseCircle,
  },
  shipped: {
    label: "Shipped",
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/25",
    icon: Rocket,
  },
  archived: {
    label: "Archived",
    bg: "bg-neutral-500/10",
    text: "text-neutral-400",
    border: "border-neutral-500/25",
    icon: Archive,
  },
};
