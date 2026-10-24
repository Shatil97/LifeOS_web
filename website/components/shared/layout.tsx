"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RenderIcon } from "@/components/shared/icon-picker";
import { FloatingTimer } from "@/components/shared/FloatingTimer";
import { useAuthActions } from "@convex-dev/auth/react";
import {
  CheckSquare,
  Calendar,
  Flame,
  Clock,
  Briefcase,
  BookOpen,
  GraduationCap,
  Share2,
  Settings,
  ChevronRight,
  ChevronDown,
  Plus,
  Search,
  Command,
  SlidersHorizontal,
  Folder,
  FolderOpen,
  List,
  AlertCircle,
  Inbox,
  CalendarDays,
  Sparkles,
  PanelLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Home,
  Trash2,
  ListTodo,
  LogOut,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/* 4.1 Layout & Shell Components                                              */
/* -------------------------------------------------------------------------- */

export function SectionHeader({
  title,
  count,
  actionLabel,
  onAction,
  className,
}: {
  title: string;
  count?: number;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4 py-2 border-b border-border/60", className)}>
      <div className="flex items-center gap-2">
        <h3 className="text-sm sm:text-base font-bold tracking-tight text-foreground">{title}</h3>
        {count !== undefined && (
          <Badge variant="secondary" className="px-2 py-0.5 text-xs font-mono rounded-md">
            {count}
          </Badge>
        )}
      </div>
      {actionLabel && (
        <Button variant="ghost" size="xs" onClick={onAction} className="gap-1 text-xs text-muted-foreground hover:text-primary rounded-md">
          <Plus className="w-3.5 h-3.5" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function AppBreadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground font-medium">
      {items.map((item, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && <ChevronRight className="w-4 h-4 text-muted-foreground/50 shrink-0" />}
          {item.href ? (
            <Link href={item.href} className="hover:text-foreground transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground font-semibold">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function TopBar({
  title,
  breadcrumbs,
  onCommandPalette,
}: {
  title: string;
  breadcrumbs?: { label: string; href?: string }[];
  onCommandPalette?: () => void;
}) {
  return (
    <header className="h-14 border-b border-border bg-card/60 backdrop-blur-md px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
      <div className="flex items-center gap-4">
        {breadcrumbs ? (
          <AppBreadcrumb items={breadcrumbs} />
        ) : (
          <h1 className="text-base font-bold tracking-tight text-foreground">{title}</h1>
        )}
      </div>

      <div className="flex items-center gap-3">
        <FloatingTimer />
        <Button
          variant="outline"
          size="sm"
          onClick={onCommandPalette}
          className="gap-2 text-xs text-muted-foreground bg-background/50 hover:bg-muted font-sans rounded-lg"
        >
          <Search className="w-3.5 h-3.5 text-muted-foreground" />
          <span>Quick Search...</span>
          <kbd className="bg-muted px-1.5 py-0.5 rounded text-[10px] text-muted-foreground border border-border">
            ⌘K
          </kbd>
        </Button>
      </div>
    </header>
  );
}

export function SidebarSection({
  title,
  children,
  defaultExpanded = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  return (
    <div className="space-y-1">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-2.5 py-1 text-xs font-bold tracking-wider text-muted-foreground uppercase hover:text-foreground transition-colors cursor-pointer"
      >
        <span>{title}</span>
        {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>
      {expanded && <div className="space-y-0.5">{children}</div>}
    </div>
  );
}

export function SidebarSmartLists({
  counts,
  activeFilter,
  onSelectFilter,
}: {
  counts?: {
    all?: number;
    today?: number;
    tomorrow?: number;
    next7days?: number;
    inbox?: number;
  };
  activeFilter?: string;
  onSelectFilter?: (filter: string) => void;
}) {
  const smartLists = [
    { id: "all", label: "All", count: counts?.all, icon: ListTodo, href: "/tasks" },
    { id: "today", label: "Today", count: counts?.today, icon: CalendarDays, href: "/tasks/today" },
    { id: "tomorrow", label: "Tomorrow", count: counts?.tomorrow, icon: Calendar, href: "/tasks/tomorrow" },
    { id: "next7days", label: "Next 7 Days", count: counts?.next7days, icon: Clock, href: "/tasks/next7days" },
    { id: "inbox", label: "Inbox", count: counts?.inbox, icon: Inbox, href: "/tasks" },
  ];

  return (
    <div className="space-y-1">
      {smartLists.map((item) => {
        const isActive = Boolean(activeFilter) && activeFilter === item.id;
        const content = (
          <div
            className={cn(
              "flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all group cursor-pointer",
              isActive
                ? "bg-secondary text-white font-semibold shadow-xs"
                : "text-neutral-400 hover:bg-[var(--card-elevated)]/60 hover:text-neutral-200"
            )}
          >
            <div className="flex items-center gap-2.5">
              <item.icon
                className={cn(
                  "w-4 h-4 transition-colors shrink-0",
                  isActive ? "text-white" : "text-neutral-400 group-hover:text-neutral-200"
                )}
              />
              <span>{item.label}</span>
            </div>
            {item.count !== undefined && (
              <span
                className={cn(
                  "text-xs font-mono",
                  isActive ? "text-white font-bold" : "text-neutral-500"
                )}
              >
                {item.count}
              </span>
            )}
          </div>
        );

        if (onSelectFilter) {
          return (
            <div key={item.id} onClick={() => onSelectFilter(item.id)}>
              {content}
            </div>
          );
        }

        return (
          <Link key={item.id} href={item.href}>
            {content}
          </Link>
        );
      })}
    </div>
  );
}

export function SidebarListTree({
  foldersData = [],
  standaloneLists = [],
  activeListId,
  onSelectList,
  onCreateFolder,
  onCreateList,
  onEditFolder,
  onEditList,
  onDeleteFolder,
  onDeleteList,
  onGroupLists,
}: {
  foldersData?: {
    id: string;
    name: string;
    icon?: string;
    color?: string;
    open?: boolean;
    lists: { id: string; name: string; color?: string; icon?: string; count?: number }[];
  }[];
  standaloneLists?: { id: string; name: string; color?: string; icon?: string; count?: number }[];
  activeListId?: string;
  onSelectList?: (listId: string) => void;
  onCreateFolder?: () => void;
  onCreateList?: (folderId?: string) => void;
  onEditFolder?: (folder: { id: string; name: string; icon?: string; color?: string }) => void;
  onEditList?: (list: { id: string; name: string; icon?: string; color?: string }) => void;
  onDeleteFolder?: (folderId: string) => void;
  onDeleteList?: (listId: string) => void;
  onGroupLists?: (draggedListId: string, targetListId: string) => void;
}) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [draggedListId, setDraggedListId] = useState<string | null>(null);

  const toggleFolder = (id: string) => {
    setOpenMap((prev) => ({
      ...prev,
      [id]: prev[id] === undefined ? false : !prev[id],
    }));
  };

  const hasItems = foldersData.length > 0 || standaloneLists.length > 0;

  if (!hasItems) {
    return (
      <div className="py-4 px-2 text-center text-xs text-muted-foreground border border-dashed border-border rounded-xl space-y-2">
        <p className="text-[11px]">No lists or folders yet</p>
        <div className="flex items-center justify-center gap-2">
          {onCreateList && (
            <button
              type="button"
              onClick={() => onCreateList()}
              className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
            >
              + List
            </button>
          )}
          {onCreateFolder && (
            <button
              type="button"
              onClick={onCreateFolder}
              className="text-[11px] font-semibold text-neutral-400 hover:text-white cursor-pointer"
            >
              + Folder
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* 1. Folders with nested child lists */}
      {foldersData.map((folder) => {
        const isOpen = openMap[folder.id] ?? (folder.open ?? true);
        const isMenuOpen = activeMenuId === `folder-${folder.id}`;

        return (
          <div key={folder.id} className="space-y-0.5">
            <div className="group relative flex items-center justify-between px-2 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-neutral-300 hover:bg-[var(--card-elevated)]/50 hover:text-white transition-all">
              <button
                onClick={() => toggleFolder(folder.id)}
                className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer text-left"
              >
                {folder.icon && folder.icon !== "📁" ? (
                  <RenderIcon icon={folder.icon} color={folder.color} className="text-sm shrink-0" />
                ) : (
                  <Folder className="w-3.5 h-3.5 shrink-0 text-muted-foreground" style={{ color: folder.color }} />
                )}
                <span className="truncate">{folder.name}</span>
              </button>

              <div className="flex items-center gap-1">
                {/* 3-Dot Menu Trigger for Folder */}
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenuId(isMenuOpen ? null : `folder-${folder.id}`);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-white p-1 rounded hover:bg-[var(--card-elevated)] cursor-pointer"
                    title="Folder Options"
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                  </button>

                  {/* Context Menu Matching Screenshot 1 */}
                  {isMenuOpen && (
                    <div
                      className="absolute right-0 top-full mt-1 w-32 rounded-xl bg-[var(--card-elevated)] border border-border p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {onCreateList && (
                        <button
                          onClick={() => {
                            onCreateList(folder.id);
                            setActiveMenuId(null);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white"
                        >
                          Add List
                        </button>
                      )}
                      {onEditFolder && (
                        <button
                          onClick={() => {
                            onEditFolder(folder);
                            setActiveMenuId(null);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        onClick={() => setActiveMenuId(null)}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white"
                      >
                        Pin
                      </button>
                      {onDeleteFolder && (
                        <button
                          onClick={() => {
                            onDeleteFolder(folder.id);
                            setActiveMenuId(null);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                        >
                          Ungroup
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <button onClick={() => toggleFolder(folder.id)} className="cursor-pointer text-neutral-400 hover:text-white">
                  {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="pl-3.5 space-y-0.5 border-l border-border ml-3 my-0.5">
                {folder.lists.map((list) => {
                  const isActive = activeListId === list.id;
                  const isListMenuOpen = activeMenuId === `list-${list.id}`;

                  return (
                    <div
                      key={list.id}
                      onClick={() => onSelectList?.(list.id)}
                      className={cn(
                        "group relative flex items-center justify-between px-2 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer",
                        isActive
                          ? "bg-neutral-800 text-white font-semibold shadow-xs"
                          : "text-neutral-400 hover:bg-[var(--card-elevated)]/60 hover:text-white"
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1 truncate">
                        {list.icon ? (
                          <RenderIcon icon={list.icon} color={list.color} className="text-xs shrink-0" />
                        ) : (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: list.color ?? "#FF9E43" }}
                          />
                        )}
                        <span className="truncate">{list.name}</span>
                      </div>

                      {list.count !== undefined && (
                        <span
                          className={cn(
                            "text-xs font-mono ml-auto mr-1.5 shrink-0",
                            isActive ? "text-white font-bold" : "text-neutral-500"
                          )}
                        >
                          {list.count}
                        </span>
                      )}

                      {/* 3-Dot Menu for List */}
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(isListMenuOpen ? null : `list-${list.id}`);
                          }}
                          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-white p-1 rounded hover:bg-[var(--card-elevated)] cursor-pointer"
                          title="List Options"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                        </button>

                        {isListMenuOpen && (
                          <div
                            className="absolute right-0 top-full mt-1 w-28 rounded-xl bg-[var(--card-elevated)] border border-border p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {onEditList && (
                              <button
                                onClick={() => {
                                  onEditList(list);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white"
                              >
                                Edit
                              </button>
                            )}
                            <button
                              onClick={() => setActiveMenuId(null)}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white"
                            >
                              Pin
                            </button>
                            {onDeleteList && (
                              <button
                                onClick={() => {
                                  onDeleteList(list.id);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* 2. Standalone Lists directly at root level with Drag to Group */}
      {standaloneLists.map((list) => {
        const isActive = activeListId === list.id;
        const isListMenuOpen = activeMenuId === `standalone-list-${list.id}`;

        return (
          <div
            key={list.id}
            draggable
            onDragStart={() => setDraggedListId(list.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (draggedListId && draggedListId !== list.id) {
                onGroupLists?.(draggedListId, list.id);
                setDraggedListId(null);
              }
            }}
            onClick={() => onSelectList?.(list.id)}
            className={cn(
              "group relative flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer",
              isActive
                ? "bg-neutral-800 text-white font-semibold shadow-xs"
                : "text-neutral-400 hover:bg-[var(--card-elevated)]/60 hover:text-white",
              draggedListId && draggedListId !== list.id && "border-2 border-dashed border-primary/50"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1 truncate">
              {list.icon ? (
                <RenderIcon icon={list.icon} color={list.color} className="text-sm shrink-0" />
              ) : (
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: list.color ?? "#3B82F6" }}
                />
              )}
              <span className="truncate">{list.name}</span>
            </div>

            {list.count !== undefined && (
              <span
                className={cn(
                  "text-xs font-mono ml-auto mr-1.5 shrink-0",
                  isActive ? "text-white font-bold" : "text-neutral-500"
                )}
              >
                {list.count}
              </span>
            )}

            {/* 3-Dot Menu */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(isListMenuOpen ? null : `standalone-list-${list.id}`);
                }}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-white p-1 rounded hover:bg-[var(--card-elevated)] cursor-pointer"
                title="List Options"
              >
                <SlidersHorizontal className="w-3 h-3" />
              </button>

              {isListMenuOpen && (
                <div
                  className="absolute right-0 top-full mt-1 w-28 rounded-xl bg-[var(--card-elevated)] border border-border p-1 shadow-2xl z-50 text-xs text-neutral-200 select-none animate-in fade-in zoom-in-95"
                  onClick={(e) => e.stopPropagation()}
                >
                  {onEditList && (
                    <button
                      onClick={() => {
                        onEditList(list);
                        setActiveMenuId(null);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white"
                    >
                      Edit
                    </button>
                  )}
                  <button
                    onClick={() => setActiveMenuId(null)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--card-elevated)] cursor-pointer text-neutral-300 hover:text-white"
                  >
                    Pin
                  </button>
                  {onDeleteList && (
                    <button
                      onClick={() => {
                        onDeleteList(list.id);
                        setActiveMenuId(null);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Custom LifeOS Sidebar Icons matching the UI Design                         */
/* -------------------------------------------------------------------------- */

export function LifeOSLogo({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <path d="M7.5 12h2l1.2-2.5 1.6 5 1.2-2.5h3" />
    </svg>
  );
}

export function TasksIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="3.5" width="18" height="17" rx="4" />
      <path d="M7 8h1M11 8h6" />
      <path d="M7 12h1M11 12h6" />
      <path d="M7 16h1M11 16h6" />
    </svg>
  );
}

export function Calendar8Icon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="4" width="18" height="17" rx="3.5" />
      <path d="M16 2v3M8 2v3" />
      <circle cx="12" cy="10.8" r="1.9" />
      <circle cx="12" cy="15.2" r="2.1" />
    </svg>
  );
}

export function HabitsIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M20.5 12a8.5 8.5 0 0 0-8.5-8.5 8.5 8.5 0 0 0-6 2.5L3.5 8.5" />
      <path d="M3.5 4v4.5H8" />
      <path d="M3.5 12a8.5 8.5 0 0 0 8.5 8.5 8.5 8.5 0 0 0 6-2.5l2.5-2.5" />
      <path d="M20.5 20v-4.5H16" />
    </svg>
  );
}

export function NotesIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 4h10.5a2.5 2.5 0 0 1 2.5 2.5v10" />
      <rect x="4" y="7" width="13" height="13.5" rx="3" />
      <path d="M7.5 11.5h6M7.5 15h4" />
    </svg>
  );
}

export function ContentIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="4" width="18" height="16" rx="4" />
      <path d="M3 9h18" />
      <path d="M7.5 4l1.5 5M15 4l1.5 5" />
      <polygon points="11 12.2 15 14.5 11 16.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TasksSubSidebar({
  smartCounts,
  activeFilter,
  onSelectFilter,
  foldersData,
  standaloneLists,
  activeListId,
  onSelectList,
  onCreateFolder,
  onCreateList,
  onEditFolder,
  onEditList,
  onDeleteFolder,
  onDeleteList,
  onGroupLists,
  className,
}: {
  smartCounts?: {
    all?: number;
    today?: number;
    tomorrow?: number;
    next7days?: number;
    inbox?: number;
  };
  activeFilter?: string;
  onSelectFilter?: (filter: string) => void;
  foldersData?: {
    id: string;
    name: string;
    icon?: string;
    color?: string;
    open?: boolean;
    lists: { id: string; name: string; color?: string; icon?: string; count?: number }[];
  }[];
  standaloneLists?: { id: string; name: string; color?: string; icon?: string; count?: number }[];
  activeListId?: string;
  onSelectList?: (listId: string) => void;
  onCreateFolder?: () => void;
  onCreateList?: (folderId?: string) => void;
  onEditFolder?: (folder: { id: string; name: string; icon?: string; color?: string }) => void;
  onEditList?: (list: { id: string; name: string; icon?: string; color?: string }) => void;
  onDeleteFolder?: (folderId: string) => void;
  onDeleteList?: (listId: string) => void;
  onGroupLists?: (draggedListId: string, targetListId: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("w-60 border-none bg-transparent p-3 space-y-5 h-full overflow-y-auto custom-scrollbar flex flex-col shrink-0 select-none", className)}>
      {/* Smart Lists at the top */}
      <div className="space-y-1">
        <SidebarSmartLists
          counts={smartCounts}
          activeFilter={activeFilter}
          onSelectFilter={onSelectFilter}
        />
      </div>

      {/* LISTS Section */}
      <div className="space-y-2 pt-2 border-none">
        <div className="flex items-center justify-between px-1">
          <div className="text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
            LISTS
          </div>
          <div className="flex items-center gap-1">
            {onCreateList && (
              <button
                onClick={() => onCreateList()}
                className="text-neutral-400 hover:text-white p-1 rounded hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Add List"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            {onCreateFolder && (
              <button
                onClick={onCreateFolder}
                className="text-neutral-400 hover:text-white p-1 rounded hover:bg-white/[0.06] transition-colors cursor-pointer"
                title="Add Folder"
              >
                <Folder className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
        <SidebarListTree
          foldersData={foldersData}
          standaloneLists={standaloneLists}
          activeListId={activeListId}
          onSelectList={onSelectList}
          onCreateFolder={onCreateFolder}
          onCreateList={onCreateList}
          onEditFolder={onEditFolder}
          onEditList={onEditList}
          onDeleteFolder={onDeleteFolder}
          onDeleteList={onDeleteList}
          onGroupLists={onGroupLists}
        />
      </div>

      {/* Bottom Filters and Tags links matching the image */}
      <div className="mt-auto pt-4 space-y-1 text-xs text-neutral-400 font-medium px-2.5 pb-1">
        <button
          type="button"
          onClick={() => onSelectFilter?.("filters")}
          className="w-full text-left py-1 hover:text-white transition-colors cursor-pointer"
        >
          Filters
        </button>
        <button
          type="button"
          onClick={() => onSelectFilter?.("tags")}
          className="w-full text-left py-1 hover:text-white transition-colors cursor-pointer"
        >
          Tags
        </button>
      </div>
    </div>
  );
}

function SignOutButton({ isCollapsed }: { isCollapsed: boolean }) {
  const { signOut } = useAuthActions();
  return (
    <button
      onClick={() => signOut()}
      title={isCollapsed ? "Sign Out" : undefined}
      className={cn(
        "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all cursor-pointer",
        isCollapsed && "justify-center px-1.5"
      )}
    >
      <LogOut className="w-4 h-4 shrink-0" />
      {!isCollapsed && <span>Sign Out</span>}
    </button>
  );
}

const SIDEBAR_COLLAPSED_KEY = "lifeos_sidebar_collapsed";

let cachedSidebarCollapsed = false;
if (typeof window !== "undefined") {
  try {
    cachedSidebarCollapsed = localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true";
  } catch {
    // fallback
  }
}

export function Sidebar({
  activeRoute,
  collapsible = true,
  showTasksSubSidebar = false,
  tasksSubSidebarProps,
  className,
  isCollapsed: propIsCollapsed,
  onToggleCollapse,
}: {
  activeRoute?: string;
  collapsible?: boolean;
  showTasksSubSidebar?: boolean;
  tasksSubSidebarProps?: React.ComponentProps<typeof TasksSubSidebar>;
  className?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: (collapsed: boolean) => void;
}) {
  const [internalCollapsed, setIsCollapsedState] = useState(cachedSidebarCollapsed);
  const isControlled = propIsCollapsed !== undefined;
  const isCollapsed = isControlled ? propIsCollapsed : internalCollapsed;
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const pathname = usePathname();
  const currentPath = activeRoute || pathname || "/today";

  useEffect(() => {
    try {
      const stored = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      if (stored !== null) {
        const val = stored === "true";
        cachedSidebarCollapsed = val;
        setIsCollapsedState(val);
      }
    } catch {}
  }, []);

  const toggleCollapsed = (nextVal: boolean) => {
    cachedSidebarCollapsed = nextVal;
    setIsCollapsedState(nextVal);
    onToggleCollapse?.(nextVal);
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(nextVal));
    } catch {}
  };

  const isHomeActive = currentPath === "/today" || currentPath === "/";
  const isTasksActive = currentPath.startsWith("/tasks");
  const isCalendarActive = currentPath.startsWith("/calendar");
  const isFocusActive = currentPath.startsWith("/focus");
  const isHabitsActive = currentPath.startsWith("/habits");
  const isNotesActive = currentPath.startsWith("/notes");
  const isAcademicActive = currentPath.startsWith("/study") || currentPath.startsWith("/academic");
  const isWorkActive = currentPath.startsWith("/projects") || currentPath.startsWith("/work");
  const isContentActive = currentPath.startsWith("/content");
  const isSettingActive = currentPath.startsWith("/settings");

  const topNavItems = [
    { label: "Home", href: "/today", icon: Home, isActive: isHomeActive },
    { label: "Tasks", href: "/tasks", icon: TasksIcon, isActive: isTasksActive },
    { label: "Calendar", href: "/calendar", icon: Calendar8Icon, isActive: isCalendarActive },
    { label: "Focus", href: "/focus", icon: Clock, isActive: isFocusActive },
    { label: "Habits", href: "/habits", icon: HabitsIcon, isActive: isHabitsActive },
    { label: "Notes", href: "/notes", icon: NotesIcon, isActive: isNotesActive },
  ];

  const domainNavItems = [
    { label: "Academic", href: "/study", icon: BookOpen, isActive: isAcademicActive },
    { label: "Work", href: "/projects", icon: Folder, isActive: isWorkActive },
    { label: "Content", href: "/content", icon: ContentIcon, isActive: isContentActive },
  ];

  const isTasksScreen =
    showTasksSubSidebar !== undefined ? showTasksSubSidebar : currentPath.startsWith("/tasks");

  return (
    <div className={cn("flex h-full shrink-0 select-none", className)}>
      {/* Primary Sidenav Rail: No borders or stroke */}
      <aside
        className={cn(
          "bg-black border-none flex flex-col justify-between shrink-0 h-full transition-all duration-200 select-none",
          isCollapsed ? "w-[68px] py-4 px-2.5 items-center" : "w-[216px] py-4 px-3"
        )}
      >
        <div className="flex flex-col w-full flex-1">
          {/* Header */}
          {isCollapsed ? (
            <div
              onMouseEnter={() => setIsHeaderHovered(true)}
              onMouseLeave={() => setIsHeaderHovered(false)}
              onClick={() => toggleCollapsed(false)}
              className="flex items-center justify-center pt-0.5 pb-4 w-full cursor-pointer"
              title="Expand sidebar"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCollapsed(false);
                }}
                title="Expand sidebar"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-white hover:bg-white/[0.08] transition-all active:scale-95 cursor-pointer"
              >
                {isHeaderHovered ? (
                  <PanelLeftOpen className="w-5 h-5 text-white transition-transform" />
                ) : (
                  <LifeOSLogo className="w-6 h-6 text-white" />
                )}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-1.5 pt-0.5 pb-4 min-h-[36px] w-full">
              <div className="flex items-center gap-2.5">
                <LifeOSLogo className="w-6 h-6 text-white shrink-0" />
                <span className="text-base sm:text-[17px] font-semibold text-white tracking-tight">
                  LifeOS
                </span>
              </div>

              {collapsible && (
                <button
                  onClick={() => toggleCollapsed(true)}
                  title="Collapse sidebar"
                  className="p-1 rounded-md text-[#909296] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <PanelLeft className="w-4.5 h-4.5" />
                </button>
              )}
            </div>
          )}

          {/* Top Navigation Links */}
          <div className="space-y-1.5 pt-1">
            {topNavItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  "group transition-colors",
                  isCollapsed
                    ? cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center mx-auto",
                        item.isActive
                          ? "bg-[#222327] text-white"
                          : "text-[#909296] hover:text-white hover:bg-white/[0.04]"
                      )
                    : cn(
                        "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium",
                        item.isActive
                          ? "bg-[#222327] text-white"
                          : "text-[#909296] hover:text-white hover:bg-white/[0.04]"
                      )
                )}
              >
                <item.icon
                  className={cn(
                    "w-5 h-5 shrink-0 transition-colors",
                    item.isActive ? "text-white" : "text-[#909296] group-hover:text-white"
                  )}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            ))}
          </div>

          {/* Divider (only in expanded mode) */}
          {!isCollapsed && (
            <div className="my-3.5 border-t border-white/[0.08] mx-1" />
          )}

          {/* Domain Navigation Links (Academic, Work, Content) */}
          <div className="space-y-1.5">
            {domainNavItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  "group transition-colors",
                  isCollapsed
                    ? cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center mx-auto",
                        item.isActive
                          ? "bg-[#222327] text-white"
                          : "text-[#909296] hover:text-white hover:bg-white/[0.04]"
                      )
                    : cn(
                        "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium",
                        item.isActive
                          ? "bg-[#222327] text-white"
                          : "text-[#909296] hover:text-white hover:bg-white/[0.04]"
                      )
                )}
              >
                <item.icon
                  className={cn(
                    "w-5 h-5 shrink-0 transition-colors",
                    item.isActive ? "text-white" : "text-[#909296] group-hover:text-white"
                  )}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            ))}
          </div>
        </div>

        {/* Footer Navigation (Setting) */}
        <div className="pt-2 w-full">
          <Link
            href="/settings"
            title={isCollapsed ? "Setting" : undefined}
            className={cn(
              "group transition-colors",
              isCollapsed
                ? cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center mx-auto",
                    isSettingActive
                      ? "bg-[#222327] text-white"
                      : "text-[#909296] hover:text-white hover:bg-white/[0.04]"
                  )
                : cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium",
                    isSettingActive
                      ? "bg-[#222327] text-white"
                      : "text-[#909296] hover:text-white hover:bg-white/[0.04]"
                  )
            )}
          >
            <Settings
              className={cn(
                "w-5 h-5 shrink-0 transition-colors",
                isSettingActive ? "text-white" : "text-[#909296] group-hover:text-white"
              )}
            />
            {!isCollapsed && <span className="truncate">Setting</span>}
          </Link>
        </div>
      </aside>

      {/* Secondary Contextual Tasks Sub-Sidebar with smooth collapse/expand transition */}
      <div
        className={cn(
          "hidden lg:flex h-full shrink-0 overflow-hidden transition-all duration-300 ease-in-out",
          isTasksScreen
            ? "w-60 opacity-100"
            : "w-0 opacity-0 pointer-events-none"
        )}
      >
        <div className="w-60 h-full shrink-0">
          <TasksSubSidebar {...tasksSubSidebarProps} />
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar activeRoute="/tasks" showTasksSubSidebar={true} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title="Tasks View" />
        <main className="p-6 sm:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
