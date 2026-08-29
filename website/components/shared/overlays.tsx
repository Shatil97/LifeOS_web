"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  X,
  Search,
  Command,
  AlertCircle,
  CheckCircle,
  Info,
  ShieldAlert,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* 4.8 & 5. Web Overlay & Command Palette Components                           */
/* -------------------------------------------------------------------------- */

export function KeyboardShortcutHint({ shortcut = "⌘K" }: { shortcut?: string }) {
  return (
    <kbd className="inline-flex items-center gap-0.5 bg-muted px-1.5 py-0.5 rounded text-[10px] font-mono text-muted-foreground border border-border">
      {shortcut}
    </kbd>
  );
}

export function Toast({
  title = "Task completed successfully",
  variant = "success",
  onClose,
}: {
  title?: string;
  variant?: "success" | "error" | "info";
  onClose?: () => void;
}) {
  const icons = {
    success: <CheckCircle className="w-4 h-4 text-emerald-500" />,
    error: <ShieldAlert className="w-4 h-4 text-destructive" />,
    info: <Info className="w-4 h-4 text-primary" />,
  };
  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-card border border-border shadow-xl max-w-sm w-full">
      <div className="flex items-center gap-2.5">
        {icons[variant]}
        <span className="text-xs font-semibold text-foreground">{title}</span>
      </div>
      <button onClick={onClose} className="hover:text-foreground text-muted-foreground cursor-pointer p-0.5">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function CommandPalette({ isOpen = false, onClose }: { isOpen?: boolean; onClose?: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20 p-4 animate-in fade-in">
      <div className="w-full max-w-xl rounded-lg bg-card border border-border shadow-2xl overflow-hidden space-y-2">
        <div className="flex items-center px-4 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground mr-2" />
          <input
            autoFocus
            placeholder="Type a command or search tasks, notes, projects..."
            className="w-full h-11 bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground"
          />
          <KeyboardShortcutHint shortcut="ESC" />
        </div>

        <div className="p-2 space-y-1 max-h-72 overflow-y-auto custom-scrollbar">
          <div className="text-[10px] font-semibold text-muted-foreground uppercase px-3 py-1">Quick Navigation</div>
          {[
            { title: "Go to Home View", shortcut: "G H" },
            { title: "Create New Task", shortcut: "C T" },
            { title: "Open Study Due Reviews", shortcut: "G S" },
            { title: "Open Focus Pomodoro Timer", shortcut: "G F" },
          ].map((cmd) => (
            <div
              key={cmd.title}
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium text-foreground hover:bg-muted/80 cursor-pointer transition-colors"
            >
              <span>{cmd.title}</span>
              <KeyboardShortcutHint shortcut={cmd.shortcut} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Modal({
  isOpen = false,
  title = "Modal Title",
  children,
  onClose,
}: {
  isOpen?: boolean;
  title?: string;
  children?: React.ReactNode;
  onClose?: () => void;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-5 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 rounded-lg bg-card border-border">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground cursor-pointer p-0.5">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div>{children}</div>
      </Card>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Dedicated Dialog Box & Confirm Dialog Components                           */
/* -------------------------------------------------------------------------- */

export function DialogBox({
  title = "Add New Habit",
  description = "Set up a daily or recurring routine you want to track consistently.",
  children,
  onCancel,
  onConfirm,
  confirmLabel = "Create Habit",
}: {
  title?: string;
  description?: string;
  children?: React.ReactNode;
  onCancel?: () => void;
  onConfirm?: () => void;
  confirmLabel?: string;
}) {
  return (
    <Card className="w-full max-w-md p-5 space-y-4 rounded-lg bg-card border border-border shadow-xl">
      <div className="space-y-1 border-b border-border pb-2.5">
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>

      <div className="space-y-3">
        {children || (
          <>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Habit Name</label>
              <Input placeholder="e.g. Read 20 mins before bed..." className="h-8 text-xs rounded-md" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Frequency</label>
              <div className="flex gap-2">
                <Button size="xs" variant="default" className="rounded-md">Daily</Button>
                <Button size="xs" variant="outline" className="rounded-md">Weekdays</Button>
                <Button size="xs" variant="outline" className="rounded-md">3x / Week</Button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        <Button variant="outline" size="xs" onClick={onCancel} className="rounded-md">
          Cancel
        </Button>
        <Button size="xs" onClick={onConfirm} className="rounded-md">
          {confirmLabel}
        </Button>
      </div>
    </Card>
  );
}

export function ConfirmDialog({
  title = "Delete Task?",
  description = "Are you sure you want to permanently delete this task? This action cannot be undone.",
  onCancel,
  onConfirm,
}: {
  title?: string;
  description?: string;
  onCancel?: () => void;
  onConfirm?: () => void;
}) {
  return (
    <Card className="w-full max-w-md p-4 space-y-3.5 rounded-lg bg-card border border-border shadow-xl">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-md bg-destructive/15 text-destructive flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
        <div className="space-y-0.5">
          <h4 className="text-sm font-bold text-foreground">{title}</h4>
          <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        <Button variant="outline" size="xs" onClick={onCancel} className="rounded-md">
          Cancel
        </Button>
        <Button variant="destructive" size="xs" onClick={onConfirm} className="rounded-md">
          Delete Task
        </Button>
      </div>
    </Card>
  );
}
