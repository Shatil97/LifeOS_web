"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FolderGit2, X } from "lucide-react";
import { ProjectItemData, ProjectStatus } from "./types";
import { ProjectStatusSelector } from "./ProjectStatusBadge";

export function ProjectFormModal({
  isOpen,
  onClose,
  initialProject,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialProject?: ProjectItemData | null;
  onSubmit: (data: {
    name: string;
    description?: string;
    status: ProjectStatus;
    startDate?: number;
    targetDate?: number;
    milestones?: { title: string; dueDate?: number }[];
  }) => void;
}) {
  const [name, setName] = useState(initialProject?.name || "");
  const [description, setDescription] = useState(initialProject?.description || "");
  const [status, setStatus] = useState<ProjectStatus>(initialProject?.status || "planning");
  const [startDateStr, setStartDateStr] = useState(
    initialProject?.startDate ? new Date(initialProject.startDate).toISOString().split("T")[0] : ""
  );
  const [targetDateStr, setTargetDateStr] = useState(
    initialProject?.targetDate ? new Date(initialProject.targetDate).toISOString().split("T")[0] : ""
  );

  useEffect(() => {
    if (isOpen) {
      setName(initialProject?.name || "");
      setDescription(initialProject?.description || "");
      setStatus(initialProject?.status || "planning");
      setStartDateStr(
        initialProject?.startDate ? new Date(initialProject.startDate).toISOString().split("T")[0] : ""
      );
      setTargetDateStr(
        initialProject?.targetDate ? new Date(initialProject.targetDate).toISOString().split("T")[0] : ""
      );
    }
  }, [isOpen, initialProject]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      status,
      startDate: startDateStr ? new Date(startDateStr).getTime() : undefined,
      targetDate: targetDateStr ? new Date(targetDateStr).getTime() : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs select-none animate-in fade-in">
      <div className="w-full max-w-lg rounded-2xl bg-[#161616] border border-[#2A2A2A] shadow-2xl p-6 space-y-5 animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[#252525] pb-3">
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-primary" />
            <h2 className="text-base font-bold text-neutral-100">
              {initialProject ? "Edit Project" : "Create New Project"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-200 hover:bg-[#222222] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Project Name *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. LifeOS Mobile App, Thesis Research, Website Redesign"
              className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-sm"
              required
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key objectives, scope, or high-level outline..."
              rows={3}
              className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg p-2.5 text-xs sm:text-sm text-neutral-200 placeholder:text-neutral-500 outline-none resize-none focus:border-primary/60 transition-colors"
            />
          </div>

          <ProjectStatusSelector value={status} onChange={setStatus} />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Start Date</label>
              <Input
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-300">Target Launch / Due Date</label>
              <Input
                type="date"
                value={targetDateStr}
                onChange={(e) => setTargetDateStr(e.target.value)}
                className="bg-[#121212] border-[#2A2A2A] text-neutral-200 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#252525]">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-lg text-xs bg-transparent border-[#2A2A2A] text-neutral-300 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-lg text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-4"
            >
              {initialProject ? "Save Changes" : "Create Project"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
