"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CheckSquare,
  FolderGit2,
  Trash2,
  Link as LinkIcon,
  Tag as TagIcon,
  Sparkles,
  ExternalLink,
} from "lucide-react";

export function ConversionBadge({
  type = "task",
  targetTitle = "Prepare CSE327 report",
}: {
  type?: "task" | "project";
  targetTitle?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
      {type === "task" ? <CheckSquare className="w-3 h-3" /> : <FolderGit2 className="w-3 h-3" />}
      <span>Converted to {type === "task" ? "Task" : "Project"}</span>
      <ExternalLink className="w-3 h-3 opacity-70" />
    </div>
  );
}

export function LinkedProjectChip({
  projectName = "Life OS Web Landing",
}: {
  projectName?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-card border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all cursor-pointer">
      <LinkIcon className="w-3 h-3 text-primary" />
      <span>{projectName}</span>
    </div>
  );
}

export function NoteActionBar({
  onConvertToTask,
  onConvertToProject,
  onDelete,
}: {
  onConvertToTask?: () => void;
  onConvertToProject?: () => void;
  onDelete?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-border">
      <Button variant="outline" size="xs" onClick={onConvertToTask} className="gap-1.5 rounded-md">
        <CheckSquare className="w-3.5 h-3.5 text-primary" /> Convert to Task
      </Button>
      <Button variant="outline" size="xs" onClick={onConvertToProject} className="gap-1.5 rounded-md">
        <FolderGit2 className="w-3.5 h-3.5 text-primary" /> Convert to Project
      </Button>
      <Button variant="ghost" size="xs" onClick={onDelete} className="text-muted-foreground hover:text-rose-400 gap-1.5 ml-auto rounded-md">
        <Trash2 className="w-3.5 h-3.5" /> Delete
      </Button>
    </div>
  );
}

export function NoteEditor({
  initialTitle = "Ambient Glow for Web Hero Section",
  initialContent = "Use Tailwind radial gradient background with #FF9E43 light orange hue at 12% opacity to give subtle illumination behind the desktop mockup.",
}: {
  initialTitle?: string;
  initialContent?: string;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);

  return (
    <Card className="p-4 space-y-3.5 rounded-lg">
      <div className="flex items-center justify-between">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title..."
          className="border-none bg-transparent shadow-none text-base font-bold px-0 focus-visible:ring-0"
        />
        <LinkedProjectChip />
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        placeholder="Type note or markdown..."
        className="w-full bg-muted/30 p-2.5 rounded-md border border-border/60 text-xs sm:text-sm text-foreground outline-none resize-none font-sans leading-relaxed"
      />

      <div className="flex items-center gap-1.5">
        <span className="text-xs font-sans text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
          ui
        </span>
        <span className="text-xs font-sans text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
          design
        </span>
      </div>

      <NoteActionBar />
    </Card>
  );
}
