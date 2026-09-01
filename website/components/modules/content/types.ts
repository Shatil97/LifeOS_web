import { Id } from "@/convex/_generated/dataModel";

export type ContentStatus = "idea" | "drafting" | "scheduled" | "posted";

export interface SocialAccountItem {
  _id: Id<"socialAccounts">;
  _creationTime: number;
  userId: Id<"users">;
  platform: string;
  handle: string;
  purpose?: string;
  totalItems?: number;
  ideasCount?: number;
  draftsCount?: number;
  scheduledCount?: number;
  postedCount?: number;
}

export interface ContentItemData {
  _id: Id<"contentItems">;
  _creationTime: number;
  userId: Id<"users">;
  accountId: Id<"socialAccounts">;
  title: string;
  status: ContentStatus;
  scheduledAt?: number;
  body?: string;
  account?: {
    _id: Id<"socialAccounts">;
    platform: string;
    handle: string;
    purpose?: string;
  } | null;
}

export interface ContentStatsData {
  totalItems: number;
  ideas: number;
  drafting: number;
  scheduled: number;
  posted: number;
  scheduledThisWeek: number;
  totalAccounts: number;
}

export interface PlatformConfig {
  id: string;
  name: string;
  charLimit: number;
  color: string;
  bgLight: string;
  borderColor: string;
  icon: string;
}

export const PLATFORMS: Record<string, PlatformConfig> = {
  twitter: {
    id: "twitter",
    name: "X / Twitter",
    charLimit: 280,
    color: "#1DA1F2",
    bgLight: "rgba(29, 161, 242, 0.12)",
    borderColor: "rgba(29, 161, 242, 0.3)",
    icon: "twitter",
  },
  x: {
    id: "x",
    name: "X (Twitter)",
    charLimit: 280,
    color: "#E5E5E5",
    bgLight: "rgba(255, 255, 255, 0.08)",
    borderColor: "rgba(255, 255, 255, 0.2)",
    icon: "twitter",
  },
  linkedin: {
    id: "linkedin",
    name: "LinkedIn",
    charLimit: 3000,
    color: "#0A66C2",
    bgLight: "rgba(10, 102, 194, 0.12)",
    borderColor: "rgba(10, 102, 194, 0.3)",
    icon: "linkedin",
  },
  youtube: {
    id: "youtube",
    name: "YouTube",
    charLimit: 5000,
    color: "#FF0000",
    bgLight: "rgba(255, 0, 0, 0.12)",
    borderColor: "rgba(255, 0, 0, 0.3)",
    icon: "youtube",
  },
  instagram: {
    id: "instagram",
    name: "Instagram",
    charLimit: 2200,
    color: "#E1306C",
    bgLight: "rgba(225, 48, 108, 0.12)",
    borderColor: "rgba(225, 48, 108, 0.3)",
    icon: "instagram",
  },
  github: {
    id: "github",
    name: "GitHub",
    charLimit: 65536,
    color: "#F0F6FC",
    bgLight: "rgba(240, 246, 252, 0.08)",
    borderColor: "rgba(240, 246, 252, 0.2)",
    icon: "github",
  },
  threads: {
    id: "threads",
    name: "Threads",
    charLimit: 500,
    color: "#FFFFFF",
    bgLight: "rgba(255, 255, 255, 0.08)",
    borderColor: "rgba(255, 255, 255, 0.2)",
    icon: "threads",
  },
  tiktok: {
    id: "tiktok",
    name: "TikTok",
    charLimit: 2200,
    color: "#EE1D52",
    bgLight: "rgba(238, 29, 82, 0.12)",
    borderColor: "rgba(238, 29, 82, 0.3)",
    icon: "tiktok",
  },
  substack: {
    id: "substack",
    name: "Substack / Newsletter",
    charLimit: 100000,
    color: "#FF6719",
    bgLight: "rgba(255, 103, 25, 0.12)",
    borderColor: "rgba(255, 103, 25, 0.3)",
    icon: "substack",
  },
};

export const STATUS_DETAILS: Record<
  ContentStatus,
  {
    label: string;
    description: string;
    color: string;
    bgLight: string;
    borderColor: string;
  }
> = {
  idea: {
    label: "Idea / Backlog",
    description: "Concepts and topic brainstorming",
    color: "#EAB308",
    bgLight: "rgba(234, 179, 8, 0.12)",
    borderColor: "rgba(234, 179, 8, 0.25)",
  },
  drafting: {
    label: "Drafting",
    description: "Currently being written or edited",
    color: "#3B82F6",
    bgLight: "rgba(59, 130, 246, 0.12)",
    borderColor: "rgba(59, 130, 246, 0.25)",
  },
  scheduled: {
    label: "Scheduled",
    description: "Queued for specific publication date",
    color: "#A855F7",
    bgLight: "rgba(168, 85, 247, 0.12)",
    borderColor: "rgba(168, 85, 247, 0.25)",
  },
  posted: {
    label: "Published",
    description: "Live on social media platforms",
    color: "#10B981",
    bgLight: "rgba(16, 185, 129, 0.12)",
    borderColor: "rgba(16, 185, 129, 0.25)",
  },
};
