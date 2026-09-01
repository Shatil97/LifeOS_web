import { Id } from "@/convex/_generated/dataModel";

export type ExamType = "mid" | "final" | "ct";

export interface TrimesterItemData {
  _id: Id<"trimesters">;
  name: string;
  startDate?: number;
  endDate?: number;
  archived: boolean;
  courseCount?: number;
  totalCredits?: number;
  _creationTime?: number;
}

export interface ExamItemData {
  _id: Id<"exams">;
  courseId: Id<"courses">;
  type: ExamType;
  label?: string;
  date?: number;
  totalTopics?: number;
  studiedTopics?: number;
  progress?: number;
  topicIds?: Id<"topics">[];
}

export interface ReviewScheduleItemData {
  _id: Id<"reviewSchedules">;
  topicId: Id<"topics">;
  intervalDays: number;
  dueAt: number;
  done: boolean;
  doneAt?: number;
  topicTitle?: string;
  topicStudiedAt?: number;
  courseId?: Id<"courses">;
  courseCode?: string;
  courseName?: string;
  isOverdue?: boolean;
  isDueToday?: boolean;
  isUpcoming7Days?: boolean;
  isCompleted?: boolean;
}

export interface TopicItemData {
  _id: Id<"topics">;
  courseId: Id<"courses">;
  title: string;
  studied: boolean;
  studiedAt?: number;
  linkedExamIds?: Id<"exams">[];
  linkedExams?: ExamItemData[];
  reviewSchedules?: ReviewScheduleItemData[];
}

export interface CourseItemData {
  _id: Id<"courses">;
  trimesterId: Id<"trimesters">;
  code: string;
  name: string;
  credit: number;
  totalTopics?: number;
  studiedTopics?: number;
  syllabusProgress?: number;
  exams?: ExamItemData[];
  midProgress?: number | null;
  finalProgress?: number | null;
  ctProgress?: number | null;
  nextExam?: ExamItemData | null;
  _creationTime?: number;
}

export const EXAM_TYPE_CONFIG: Record<
  ExamType,
  { label: string; bg: string; text: string; border: string }
> = {
  mid: {
    label: "Midterm Exam",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/30",
  },
  final: {
    label: "Final Exam",
    bg: "bg-rose-500/10",
    text: "text-rose-400",
    border: "border-rose-500/30",
  },
  ct: {
    label: "Class Test",
    bg: "bg-sky-500/10",
    text: "text-sky-400",
    border: "border-sky-500/30",
  },
};
