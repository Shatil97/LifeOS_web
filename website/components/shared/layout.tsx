"use client";

import React, { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RenderIcon } from "@/components/shared/icon-picker";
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
                ? "bg-[#252525] text-white font-semibold shadow-xs"
                : "text-neutral-400 hover:bg-neutral-800/60 hover:text-neutral-200"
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
  onDeleteFolder,
  onDeleteList,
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
  onDeleteFolder?: (folderId: string) => void;
  onDeleteList?: (listId: string) => void;
}) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  const toggleFolder = (id: string) => {
    setOpenMap((prev) => ({
      ...prev,
      [id]: prev[id] === undefined ? false : !prev[id],
    }));
  };

  const hasItems = foldersData.length > 0 || standaloneLists.length > 0;

  if (!hasItems) {
    return (
      <div className="py-4 px-2 text-center text-xs text-neutral-500 border border-dashed border-[#2D2D2D] rounded-xl space-y-2">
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
        return (
          <div key={folder.id} className="space-y-0.5">
            <div className="group flex items-center justify-between px-2 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-neutral-300 hover:bg-neutral-800/50 hover:text-white transition-all">
              <button
                onClick={() => toggleFolder(folder.id)}
                className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer text-left"
              >
                <RenderIcon icon={folder.icon || "📁"} color={folder.color} className="text-sm shrink-0" />
                <span className="truncate">{folder.name}</span>
              </button>
              <div className="flex items-center gap-1">
                {onCreateList && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCreateList(folder.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-neutral-400 hover:text-white p-0.5 cursor-pointer"
                    title="Add List to Folder"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                )}
                {onDeleteFolder && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteFolder(folder.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-rose-400 p-0.5 cursor-pointer"
                    title="Delete Folder"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
                <button onClick={() => toggleFolder(folder.id)} className="cursor-pointer text-neutral-400 hover:text-white">
                  {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="pl-3.5 space-y-0.5 border-l border-[#2D2D2D] ml-3 my-0.5">
                {folder.lists.map((list) => {
                  const isActive = activeListId === list.id;
                  return (
                    <div
                      key={list.id}
                      onClick={() => onSelectList?.(list.id)}
                      className={cn(
                        "group flex items-center justify-between px-2 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer",
                        isActive
                          ? "bg-neutral-800 text-white font-semibold shadow-xs"
                          : "text-neutral-400 hover:bg-neutral-800/60 hover:text-white"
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
                      {onDeleteList && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteList(list.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-rose-400 p-0.5 cursor-pointer"
                          title="Delete List"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* 2. Standalone Lists directly at root level */}
      {standaloneLists.map((list) => {
        const isActive = activeListId === list.id;
        return (
          <div
            key={list.id}
            onClick={() => onSelectList?.(list.id)}
            className={cn(
              "group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer",
              isActive
                ? "bg-neutral-800 text-white font-semibold shadow-xs"
                : "text-neutral-400 hover:bg-neutral-800/60 hover:text-white"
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
            {onDeleteList && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteList(list.id);
                }}
                className="opacity-0 group-hover:opacity-100 text-neutral-500 hover:text-rose-400 p-0.5 cursor-pointer"
                title="Delete List"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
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
  onDeleteFolder,
  onDeleteList,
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
  onDeleteFolder?: (folderId: string) => void;
  onDeleteList?: (listId: string) => void;
}) {
  return (
    <div className="w-60 border-r border-[#222222] bg-[#141414] p-3 space-y-5 h-full overflow-y-auto custom-scrollbar flex flex-col shrink-0 select-none">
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
                className="text-neutral-400 hover:text-white p-1 rounded hover:bg-neutral-800 transition-colors cursor-pointer"
                title="Add List"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            {onCreateFolder && (
              <button
                onClick={onCreateFolder}
                className="text-neutral-400 hover:text-white p-1 rounded hover:bg-neutral-800 transition-colors cursor-pointer"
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
          onDeleteFolder={onDeleteFolder}
          onDeleteList={onDeleteList}
        />
      </div>
    </div>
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
                    "flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    isCollapsed && "justify-center px-1.5 py-2"
                  )}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Footer Settings Link */}
        <div className="border-t border-border/60 pt-2.5 w-full shrink-0">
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
        </div>
      </aside>

      {/* Secondary Contextual Tasks Sub-Sidebar with independent scroll */}
      {isTasksScreen && <TasksSubSidebar {...tasksSubSidebarProps} />}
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
