"use client";

import React, { useState } from "react";
import Link from "next/link";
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
            {item.count !== undefined && item.count > 0 && (
              <Badge
                variant="secondary"
                className={cn(
                  "px-2 py-0 text-xs font-mono rounded-md border-none",
                  isActive
                    ? "bg-[#333333] text-white font-bold"
                    : "bg-neutral-800/80 text-neutral-400 group-hover:text-neutral-200"
                )}
              >
                {item.count}
              </Badge>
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
    lists: { id: string; name: string; color?: string; icon?: string }[];
  }[];
  standaloneLists?: { id: string; name: string; color?: string; icon?: string }[];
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
    lists: { id: string; name: string; color?: string; icon?: string }[];
  }[];
  standaloneLists?: { id: string; name: string; color?: string; icon?: string }[];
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
  return (
    <div className="w-60 border-r border-[#222222] bg-card p-3 space-y-5 h-full overflow-y-auto custom-scrollbar flex flex-col shrink-0 select-none">
      {/* Smart Lists at the top */}
      <div className="space-y-1">
        <SidebarSmartLists
          counts={smartCounts}
          activeFilter={activeFilter}
          onSelectFilter={onSelectFilter}
        />
      </div>

      {/* LISTS Section */}
      <div className="space-y-2 pt-2 border-t border-[#222222]">
        <div className="flex items-center justify-between px-1">
          <div className="text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
            LISTS
          </div>
          <div className="flex items-center gap-1">
            {onCreateList && (
              <button
                onClick={() => onCreateList()}
                className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
                title="Add List"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            {onCreateFolder && (
              <button
                onClick={onCreateFolder}
                className="text-neutral-400 hover:text-white p-1 rounded hover:bg-[var(--card-elevated)] transition-colors cursor-pointer"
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

export function Sidebar({
  activeRoute = "/today",
  collapsible = true,
  showTasksSubSidebar = false,
  tasksSubSidebarProps,
  className,
}: {
  activeRoute?: string;
  collapsible?: boolean;
  showTasksSubSidebar?: boolean;
  tasksSubSidebarProps?: React.ComponentProps<typeof TasksSubSidebar>;
  className?: string;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const mainNav = [
    { label: "Home", icon: Home, href: "/today" },
    { label: "Tasks", icon: CheckSquare, href: "/tasks" },
    { label: "Calendar", icon: Calendar, href: "/calendar" },
    { label: "Habits", icon: Flame, href: "/habits" },
    { label: "Focus", icon: Clock, href: "/focus" },
    { label: "Projects", icon: Briefcase, href: "/projects" },
    { label: "Notes", icon: BookOpen, href: "/notes" },
    { label: "Study", icon: GraduationCap, href: "/study" },
    { label: "Content", icon: Share2, href: "/content" },
  ];

  const isTasksScreen =
    showTasksSubSidebar !== undefined ? showTasksSubSidebar : activeRoute === "/tasks";

  const isProduction =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL === "1" ||
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ||
    process.env.NEXT_PUBLIC_LIFEOS_MODE === "production" ||
    process.env.LIFEOS_MODE === "production";

  return (
    <div className={cn("flex h-full shrink-0 overflow-hidden", className)}>
      {/* Primary Sidebar Rail */}
      <aside
        className={cn(
          "border-r border-border bg-card/40 flex flex-col justify-between shrink-0 h-full transition-all duration-200 select-none",
          isCollapsed ? "w-16 p-2.5 items-center" : "w-56 p-3.5"
        )}
      >
        <div className="space-y-4 overflow-y-auto pr-0.5 w-full flex-1 custom-scrollbar">
          {/* Branding with Hover Collapse/Expand Trigger */}
          <div className="relative group/branding flex items-center justify-between gap-2 px-1 py-1 min-h-[36px]">
            {isCollapsed ? (
              <button
                onClick={() => setIsCollapsed(false)}
                title="Expand Sidebar"
                className="w-8 h-8 rounded-lg bg-primary text-primary-foreground font-black text-xs flex items-center justify-center shadow-xs cursor-pointer mx-auto transition-transform hover:scale-105 relative overflow-hidden group/btn"
              >
                <span className="group-hover/btn:hidden">L</span>
                <PanelLeftOpen className="w-4 h-4 hidden group-hover/btn:block text-primary-foreground" />
              </button>
            ) : (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground font-black text-xs flex items-center justify-center shadow-xs shrink-0">
                    L
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xs sm:text-sm font-bold tracking-tight text-foreground truncate">Life OS</h2>
                    <p className="text-[10px] text-muted-foreground font-mono truncate">v2.1 Pitch Dark</p>
                  </div>
                </div>

                {collapsible && (
                  <button
                    onClick={() => setIsCollapsed(true)}
                    title="Collapse Sidebar"
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                  >
                    <PanelLeftClose className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}
          </div>

          {/* Main Navigation Links with comfortable spacing */}
          <div className="space-y-1.5 pt-1">
            {mainNav.map((item) => {
              const isActive = activeRoute === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  title={isCollapsed ? item.label : undefined}
                  className={cn(
                    "group relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all interactive",
                    isActive
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    isCollapsed && "justify-center px-1.5 py-2"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 rounded-r-full bg-primary-foreground/80" />
                  )}
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Footer Settings & Auth Link */}
        <div className="border-t border-border/60 pt-2.5 space-y-1 w-full shrink-0">
          <Link
            href="/settings"
            title={isCollapsed ? "Settings" : undefined}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all",
              isCollapsed && "justify-center px-1.5"
            )}
          >
            <Settings className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Settings</span>}
          </Link>
          {isProduction ? (
            <SignOutButton isCollapsed={isCollapsed} />
          ) : (
            <Link
              href="/sign-in"
              title={isCollapsed ? "Sign In / Auth" : undefined}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground/70 hover:bg-muted hover:text-foreground transition-all",
                isCollapsed && "justify-center px-1.5"
              )}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!isCollapsed && <span>Sign In / Auth</span>}
            </Link>
          )}
        </div>
      </aside>

      {/* Secondary Contextual Tasks Sub-Sidebar (hidden on tablet/mobile <1024px to prevent squishing) */}
      {isTasksScreen && (
        <div className="hidden lg:flex h-full shrink-0">
          <TasksSubSidebar {...tasksSubSidebarProps} />
        </div>
      )}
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
