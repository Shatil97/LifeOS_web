"use client";

import React, { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export function SidebarSmartLists() {
  const smartLists = [
    { label: "Today", count: 5, icon: CalendarDays, href: "/tasks/today" },
    { label: "Tomorrow", count: 2, icon: Calendar, href: "/tasks/tomorrow" },
    { label: "Next 7 Days", count: 8, icon: Clock, href: "/tasks/next7days" },
    { label: "Overdue", count: 3, icon: AlertCircle, href: "/tasks/overdue" },
    { label: "Inbox", count: 12, icon: Inbox, href: "/tasks" },
  ];

  return (
    <div className="space-y-0.5">
      {smartLists.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all group"
        >
          <div className="flex items-center gap-2.5">
            <item.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
            <span>{item.label}</span>
          </div>
          <Badge variant="secondary" className="px-1.5 py-0 text-xs font-mono group-hover:bg-primary/20 group-hover:text-primary rounded-md">
            {item.count}
          </Badge>
        </Link>
      ))}
    </div>
  );
}

export function SidebarListTree() {
  const [folders, setFolders] = useState([
    {
      id: "f1",
      name: "Academics & CSE327",
      icon: "📚",
      open: true,
      lists: [
        { id: "l1", name: "Architecture Lab Report", color: "#FF9E43", icon: "💻" },
        { id: "l2", name: "Software Design Patterns", color: "#3B82F6", icon: "📐" },
      ],
    },
    {
      id: "f2",
      name: "Personal & Life OS",
      icon: "🌿",
      open: true,
      lists: [
        { id: "l3", name: "Fitness & Water Intake", color: "#10B981", icon: "💧" },
        { id: "l4", name: "Content Creation Queue", color: "#8B5CF6", icon: "🎬" },
      ],
    },
  ]);

  const toggleFolder = (id: string) => {
    setFolders((prev) =>
      prev.map((f) => (f.id === id ? { ...f, open: !f.open } : f))
    );
  };

  return (
    <div className="space-y-1">
      {folders.map((folder) => (
        <div key={folder.id} className="space-y-0.5">
          <button
            onClick={() => toggleFolder(folder.id)}
            className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm leading-none shrink-0">{folder.icon}</span>
              <span className="truncate">{folder.name}</span>
            </div>
            {folder.open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>

          {folder.open && (
            <div className="pl-3.5 space-y-0.5 border-l border-border/50 ml-3 my-0.5">
              {folder.lists.map((list) => (
                <div
                  key={list.id}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs sm:text-sm font-medium text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-all cursor-pointer"
                >
                  <span className="text-xs leading-none shrink-0">{list.icon}</span>
                  <span className="truncate">{list.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function TasksSubSidebar() {
  return (
    <div className="w-56 border-r border-border bg-card/30 p-3 space-y-4 h-full overflow-y-auto custom-scrollbar flex flex-col shrink-0 select-none">
      <div className="space-y-1.5">
        <div className="px-2 py-1 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
          SMART LISTS
        </div>
        <SidebarSmartLists />
      </div>

      <div className="space-y-1.5 pt-2 border-t border-border/40">
        <SidebarSection title="FOLDERS & LISTS">
          <SidebarListTree />
        </SidebarSection>
      </div>
    </div>
  );
}

export function Sidebar({
  activeRoute = "/today",
  collapsible = true,
  showTasksSubSidebar = false,
  className,
}: {
  activeRoute?: string;
  collapsible?: boolean;
  showTasksSubSidebar?: boolean;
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

  const isTasksScreen = activeRoute === "/tasks" || showTasksSubSidebar;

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
      {isTasksScreen && <TasksSubSidebar />}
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
